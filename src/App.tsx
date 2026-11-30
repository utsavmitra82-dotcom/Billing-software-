import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, BadgeIndianRupee, Bell, Check, ChevronDown, ChevronRight, CircleHelp, Download, FileChartColumn, FileText, LayoutDashboard, MoreHorizontal, Pill, Search, Settings2, Sparkles, UsersRound, X, } from "lucide-react";
import { CustomerModal, InvoiceModal, MedicineModal, ShopSettingsModal } from "./components/Modals";
import { CustomersPage, InvoicesPage, MedicinesPage, Overview, ReportsPage, } from "./components/Pages";
import { NavItem } from "./components/Shared";
import { dateOffset, initialInvoices, initialShopProfile, today, } from "./data";
import { createInvoicePdf } from "./lib/invoicePdf";
import { roundMoney } from "./lib/format";
import { readBusinessState, readCustomers, readProducts, readStored } from "./lib/storage";
import type { Customer, Invoice, InvoiceItem, Page, Product, ShopProfile } from "./types";
function App() {
    const [page, setPage] = useState<Page>("Overview");
    const [customers, setCustomers] = useState(readCustomers);
    const [products, setProducts] = useState(readProducts);
    const [invoices, setInvoices] = useState(() => readStored<Invoice[]>("ledgerly-invoices", initialInvoices));
    const [businessState, setBusinessState] = useState(readBusinessState);
    const [shopProfile, setShopProfile] = useState(() => readStored<ShopProfile>("ledgerly-shop-profile", initialShopProfile));
    const [query, setQuery] = useState("");
    const [showNewInvoice, setShowNewInvoice] = useState(false);
    const [showNewCustomer, setShowNewCustomer] = useState(false);
    const [showNewProduct, setShowNewProduct] = useState(false);
    const [showSettings, setShowSettings] = useState(false);
    const [toast, setToast] = useState("");
    const [pdfDownload, setPdfDownload] = useState<{ filename: string; url: string } | null>(null);
    useEffect(() => {
        if (!pdfDownload)
            return;
        return () => URL.revokeObjectURL(pdfDownload.url);
    }, [pdfDownload]);
    const persist = <T,>(key: string, value: T, setter: (next: T) => void) => {
        setter(value);
        localStorage.setItem(key, JSON.stringify(value));
    };
    const notify = (message: string) => {
        setPdfDownload(null);
        setToast(message);
        window.setTimeout(() => setToast(""), 2800);
    };
    const handleDownloadPdf = (invoice: Invoice) => {
        void createInvoicePdf(invoice, customers.find((customer) => customer.id === invoice.customerId), shopProfile.shopName)
            .then((blob) => {
            setToast("");
            setPdfDownload({
                filename: `${invoice.id}.pdf`,
                url: URL.createObjectURL(blob),
            });
        })
            .catch((error) => {
            console.error("Could not generate invoice PDF", error);
            notify("Could not generate the invoice PDF. Please try again.");
        });
    };
    const filteredInvoices = useMemo(() => invoices.filter((invoice) => `${invoice.id} ${invoice.customer}`.toLowerCase().includes(query.toLowerCase())), [invoices, query]);
    const filteredCustomers = useMemo(() => customers.filter((customer) => `${customer.name} ${customer.email} ${customer.phone}`.toLowerCase().includes(query.toLowerCase())), [customers, query]);
    const filteredProducts = useMemo(() => products.filter((product) => `${product.name} ${product.sku} ${product.category}`.toLowerCase().includes(query.toLowerCase())), [products, query]);
    const ownerInitials = shopProfile.ownerName.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0].toUpperCase()).join("") || "SO";
    const createInvoice = (customerId: string, items: InvoiceItem[], dueDate: string, sellerState: string) => {
        const customer = customers.find((entry) => entry.id === customerId);
        if (!customer || items.length === 0)
            return;
        const quantityByProduct = new Map<string, number>();
        for (const item of items) {
            quantityByProduct.set(item.productId, (quantityByProduct.get(item.productId) ?? 0) + item.quantity);
        }
        const unavailable = products.find((product) => (quantityByProduct.get(product.id) ?? 0) > product.stock);
        if (unavailable) {
            notify(`Not enough stock for ${unavailable.name}`);
            return;
        }
        const subtotal = roundMoney(items.reduce((sum, item) => sum + item.price * item.quantity, 0));
        const tax = roundMoney(items.reduce((sum, item) => sum + item.price * item.quantity * item.gst / 100, 0));
        const interstate = customer.state !== sellerState;
        const cgst = interstate ? 0 : roundMoney(tax / 2);
        const sgst = interstate ? 0 : roundMoney(tax - cgst);
        const invoicePrefix = `INV-${today.getFullYear()}-`;
        const nextInvoiceNumber = invoices.reduce((largest, current) => {
            if (!current.id.startsWith(invoicePrefix))
                return largest;
            const number = Number(current.id.slice(invoicePrefix.length));
            return Number.isInteger(number) ? Math.max(largest, number) : largest;
        }, 0) + 1;
        const invoice: Invoice = {
            id: `${invoicePrefix}${String(nextInvoiceNumber).padStart(3, "0")}`,
            customerId,
            customer: customer.name,
            date: dateOffset(0),
            dueDate,
            status: "Pending",
            items,
            total: roundMoney(subtotal + tax),
            tax,
            cgst,
            sgst,
            igst: interstate ? tax : 0,
            sellerState,
            sellerName: shopProfile.shopName,
        };
        persist("ledgerly-invoices", [invoice, ...invoices], setInvoices);
        persist("ledgerly-products", products.map((product) => ({
            ...product,
            stock: product.stock - (quantityByProduct.get(product.id) ?? 0),
        })), setProducts);
        setShowNewInvoice(false);
        setPage("Invoices");
        handleDownloadPdf(invoice);
    };
    const addCustomer = (customer: Omit<Customer, "id">) => {
        persist("ledgerly-customers", [{ ...customer, id: `c${Date.now()}` }, ...customers], setCustomers);
        setShowNewCustomer(false);
        notify("Customer added");
    };
    const addProduct = (product: Omit<Product, "id">) => {
        persist("ledgerly-products", [{ ...product, id: `p${Date.now()}` }, ...products], setProducts);
        setShowNewProduct(false);
        notify("Medicine added");
    };
    const saveShopProfile = (profile: ShopProfile) => {
        persist("ledgerly-shop-profile", profile, setShopProfile);
        setShowSettings(false);
        notify("Shop details saved");
    };
    return (<div className="app-shell">
      <aside className="sidebar">
        <div className="brand"><div className="brand-mark"><BadgeIndianRupee size={21}/></div><span>medibill<span className="brand-dot">.</span></span></div>
        <div className="workspace-switch"><div className="store-avatar">{shopProfile.shopName.slice(0, 1).toUpperCase()}</div><div className="workspace-name"><strong>{shopProfile.shopName}</strong><span>Medical shop</span></div><ChevronDown size={16}/></div>
        <div className="nav-label">WORKSPACE</div>
        <nav className="nav-list">
          <NavItem icon={<LayoutDashboard size={18}/>} label="Overview" active={page === "Overview"} onClick={() => setPage("Overview")}/>
          <NavItem icon={<FileText size={18}/>} label="Invoices" active={page === "Invoices"} count={invoices.length} onClick={() => setPage("Invoices")}/>
          <NavItem icon={<UsersRound size={18}/>} label="Customers" active={page === "Customers"} onClick={() => setPage("Customers")}/>
          <NavItem icon={<Pill size={18}/>} label="Medicines" active={page === "Medicines"} onClick={() => setPage("Medicines")}/>
          <NavItem icon={<FileChartColumn size={18}/>} label="Reports" active={page === "Reports"} onClick={() => setPage("Reports")}/>
        </nav>
        <div className="sidebar-bottom">
          <div className="plan-card"><div className="plan-icon"><Sparkles size={16}/></div><strong>Make billing a breeze</strong><p>Your invoices are saved securely in this browser.</p><button onClick={() => notify("You're all set with MediBill")}>Learn about MediBill <ArrowUpRight size={14}/></button></div>
          <NavItem icon={<Settings2 size={18}/>} label="Shop settings" active={showSettings} onClick={() => setShowSettings(true)}/>
          <div className="profile"><div className="profile-avatar">{ownerInitials}</div><div className="profile-name"><strong>{shopProfile.ownerName}</strong><span>Shop owner</span></div><MoreHorizontal size={18}/></div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumb"><span>Workspace</span><ChevronRight size={15}/><strong>{page}</strong></div>
          <div className="topbar-actions"><div className="search-wrap"><Search size={16}/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search anything..."/><kbd>⌘ K</kbd></div><button className="icon-button notification-button" aria-label="Notifications" onClick={() => notify("You're all caught up")}><Bell size={18}/><i /></button><div className="topbar-divider"/><button className="help-button" onClick={() => notify("Help center coming soon")}><CircleHelp size={17}/> Help</button></div>
        </header>

        <div className="page-content">
          {page === "Overview" && <Overview invoices={invoices} products={products} ownerName={shopProfile.ownerName} onCreate={() => setShowNewInvoice(true)} onViewInvoices={() => setPage("Invoices")}/>}
          {page === "Invoices" && <InvoicesPage invoices={filteredInvoices} allCount={invoices.length} onCreate={() => setShowNewInvoice(true)} onDownloadPdf={handleDownloadPdf} onTogglePaid={(id) => {
                const next = invoices.map((invoice) => invoice.id === id ? { ...invoice, status: invoice.status === "Paid" ? "Pending" as const : "Paid" as const } : invoice);
                persist("ledgerly-invoices", next, setInvoices);
                notify("Invoice payment status updated");
            }}/>}
          {page === "Customers" && <CustomersPage customers={filteredCustomers} onCreate={() => setShowNewCustomer(true)}/>}
          {page === "Medicines" && <MedicinesPage medicines={filteredProducts} onCreate={() => setShowNewProduct(true)}/>}
          {page === "Reports" && <ReportsPage invoices={invoices}/>}
        </div>
      </main>

      {showNewInvoice && <InvoiceModal customers={customers} products={products} businessState={businessState} onBusinessStateChange={(state) => persist("ledgerly-business-state", state, setBusinessState)} onClose={() => setShowNewInvoice(false)} onCreate={createInvoice}/>}
      {showNewCustomer && <CustomerModal onClose={() => setShowNewCustomer(false)} onCreate={addCustomer}/>}
      {showNewProduct && <MedicineModal onClose={() => setShowNewProduct(false)} onCreate={addProduct}/>}
      {showSettings && <ShopSettingsModal profile={shopProfile} onClose={() => setShowSettings(false)} onSave={saveShopProfile}/>}
      {toast && !pdfDownload && <div className="toast"><Check size={17}/>{toast}</div>}
      {pdfDownload && <div className="toast pdf-toast"><Check size={17}/><span>{pdfDownload.filename} is ready.</span><a className="pdf-download-link" href={pdfDownload.url} download={pdfDownload.filename}><Download size={14}/> Download PDF</a><a className="pdf-preview-link" href={pdfDownload.url} target="_blank" rel="noopener noreferrer">Preview</a><button className="pdf-download-close" aria-label="Dismiss PDF download" onClick={() => setPdfDownload(null)}><X size={15}/></button></div>}
    </div>);
}
export default App;
