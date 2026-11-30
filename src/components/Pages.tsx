import { ArrowDownLeft, ArrowDownRight, ArrowUpRight, BadgeIndianRupee, CalendarDays, ChevronDown, ChevronLeft, ChevronRight, Download, FileChartColumn, FileText, Filter, MoreHorizontal, Package, Pill, Plus, ShoppingBag, Wallet, UsersRound, } from "lucide-react";
import { today } from "../data";
import { money } from "../lib/format";
import type { Customer, Invoice, Product } from "../types";
import { InvoiceTable, StatCard } from "./Shared";
export function Overview({ invoices, products, ownerName, onCreate, onViewInvoices }: {
    invoices: Invoice[];
    products: Product[];
    ownerName: string;
    onCreate: () => void;
    onViewInvoices: () => void;
}) {
    const paid = invoices.filter((invoice) => invoice.status === "Paid").reduce((sum, invoice) => sum + invoice.total, 0);
    const outstanding = invoices.filter((invoice) => invoice.status !== "Paid").reduce((sum, invoice) => sum + invoice.total, 0);
    const lowStock = products.filter((product) => product.stock < 10);
    return <>
    <div className="welcome-row"><div><div className="eyebrow"><span className="live-dot"/> MONDAY, {new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", year: "numeric" }).format(today).toUpperCase()}</div><h1>Good morning, {ownerName} <span className="wave">✦</span></h1><p>Here’s what’s happening at your medical shop today.</p></div><button className="primary-button" onClick={onCreate}><Plus size={17}/> Create invoice</button></div>
    <div className="stats-grid">
      <StatCard label="Total collected" value={money(paid)} delta="+12.8%" hint="vs. last month" icon={<Wallet size={19}/>} tone="green"/>
      <StatCard label="Outstanding" value={money(outstanding)} delta={`${invoices.filter((invoice) => invoice.status !== "Paid").length} invoices`} hint="awaiting payment" icon={<ShoppingBag size={19}/>} tone="orange"/>
      <StatCard label="Invoices issued" value={String(invoices.length).padStart(2, "0")} delta="+8 this month" hint="keep it going" icon={<FileText size={19}/>} tone="blue"/>
      <StatCard label="Medicines in stock" value={String(products.reduce((sum, item) => sum + item.stock, 0))} delta={lowStock.length ? `${lowStock.length} low stock` : "All stocked"} hint="across all medicines" icon={<Package size={19}/>} tone="purple"/>
    </div>
    <div className="overview-grid">
      <section className="panel revenue-panel">
        <div className="panel-heading"><div><h2>Revenue overview</h2><p>Your earnings at a glance</p></div><button className="select-button" onClick={() => { }}><CalendarDays size={15}/> Last 7 days <ChevronDown size={14}/></button></div>
        <div className="revenue-summary"><strong>{money(paid + 43200)}</strong><span className="positive"><ArrowUpRight size={15}/> 8.2%</span><small>compared to last week</small></div>
        <div className="chart-area"><div className="chart-y-labels"><span>₹30k</span><span>₹20k</span><span>₹10k</span><span>₹0</span></div><div className="chart"><div className="chart-grid"><i /><i /><i /><i /></div><svg viewBox="0 0 640 174" preserveAspectRatio="none" aria-label="Revenue trend chart"><defs><linearGradient id="chartFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#5f66e8" stopOpacity=".17"/><stop offset="100%" stopColor="#5f66e8" stopOpacity="0"/></linearGradient></defs><path className="chart-fill" d="M0,132 C30,120 37,112 68,118 S114,86 137,97 S185,108 206,76 S250,89 274,70 S318,79 342,62 S389,84 411,58 S453,73 480,48 S523,58 547,37 S590,56 640,15 L640,174 L0,174 Z"/><path className="chart-line" d="M0,132 C30,120 37,112 68,118 S114,86 137,97 S185,108 206,76 S250,89 274,70 S318,79 342,62 S389,84 411,58 S453,73 480,48 S523,58 547,37 S590,56 640,15"/></svg><div className="chart-x-labels"><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span></div></div></div>
        <div className="chart-legend"><span><i className="legend-dot current"/> This week</span><span><i className="legend-dot previous"/> Last week</span></div>
      </section>
      <section className="panel collection-panel">
        <div className="panel-heading"><div><h2>Collection status</h2><p>Invoice payment breakdown</p></div><button className="dots-button" aria-label="More options"><MoreHorizontal size={19}/></button></div>
        <div className="donut-wrap"><div className="donut"><div><strong>{invoices.length}</strong><span>invoices</span></div></div></div>
        <div className="collection-legend"><div><span className="legend-name"><i className="paid-dot"/>Paid</span><strong>{invoices.filter((i) => i.status === "Paid").length}</strong><span className="legend-percent">{Math.round(invoices.filter((i) => i.status === "Paid").length / Math.max(invoices.length, 1) * 100)}%</span></div><div><span className="legend-name"><i className="pending-dot"/>Pending</span><strong>{invoices.filter((i) => i.status !== "Paid").length}</strong><span className="legend-percent">{Math.round(invoices.filter((i) => i.status !== "Paid").length / Math.max(invoices.length, 1) * 100)}%</span></div></div>
      </section>
    </div>
    <section className="panel recent-panel"><div className="panel-heading"><div><h2>Recent invoices</h2><p>Keep track of your latest transactions</p></div><button className="text-button" onClick={onViewInvoices}>View all invoices <ArrowUpRight size={15}/></button></div><InvoiceTable invoices={invoices.slice(0, 5)} compact/></section>
    {lowStock.length > 0 && <div className="stock-alert"><div className="stock-alert-icon"><ShoppingBag size={18}/></div><div><strong>Running low on stock</strong><span>{lowStock.map((item) => item.name).join(", ")} {lowStock.length === 1 ? "is" : "are"} below 10 units.</span></div><ArrowDownRight size={17}/></div>}
  </>;
}
export function InvoicesPage({ invoices, allCount, onCreate, onDownloadPdf, onTogglePaid }: {
    invoices: Invoice[];
    allCount: number;
    onCreate: () => void;
    onDownloadPdf: (invoice: Invoice) => void;
    onTogglePaid: (id: string) => void;
}) {
    return <><div className="page-heading"><div><div className="eyebrow">YOUR BUSINESS</div><h1>Invoices</h1><p>Create, track, and manage your GST invoices.</p></div><button className="primary-button" onClick={onCreate}><Plus size={17}/> Create invoice</button></div><div className="list-toolbar"><div className="list-count"><strong>All invoices</strong><span>{allCount}</span></div><div className="toolbar-actions"><button className="secondary-button"><Filter size={15}/> Filter</button><button className="secondary-button" onClick={() => window.print()}><Download size={15}/> Export</button></div></div><section className="panel table-panel"><InvoiceTable invoices={invoices} onDownloadPdf={onDownloadPdf} onTogglePaid={onTogglePaid}/></section></>;
}
export function CustomersPage({ customers, onCreate }: { customers: Customer[]; onCreate: () => void }) {
    return <><div className="page-heading"><div><div className="eyebrow">YOUR NETWORK</div><h1>Customers</h1><p>Manage your customer details and GST information.</p></div><button className="primary-button" onClick={onCreate}><Plus size={17}/> Add customer</button></div><div className="list-toolbar"><div className="list-count"><strong>All customers</strong><span>{customers.length}</span></div><button className="secondary-button"><Filter size={15}/> Filter</button></div><section className="panel table-panel"><div className="table-scroll"><table className="data-table"><thead><tr><th>CUSTOMER</th><th>PHONE</th><th>GSTIN</th><th>STATE</th><th>EMAIL</th></tr></thead><tbody>{customers.map((customer, index) => <tr key={customer.id}><td><div className="customer-cell"><div className={`customer-avatar avatar-${index % 5}`}>{customer.name.slice(0, 1)}</div><strong>{customer.name}</strong></div></td><td>{customer.phone}</td><td>{customer.gstin || "—"}</td><td>{customer.state}</td><td>{customer.email}</td></tr>)}</tbody></table>{customers.length === 0 && <div className="empty-state"><UsersRound size={26}/><strong>No customers found</strong><span>Add a customer to get started.</span></div>}<div className="table-footer"><span>Showing <strong>{customers.length}</strong> customers</span><div><button disabled><ChevronLeft size={15}/></button><button className="current-page">1</button><button disabled><ChevronRight size={15}/></button></div></div></div></section></>;
}
export function MedicinesPage({ medicines, onCreate }: { medicines: Product[]; onCreate: () => void }) {
    return <><div className="page-heading"><div><div className="eyebrow">PHARMACY INVENTORY</div><h1>Medicines</h1><p>Add medicines with their selling price, GST rate, and stock.</p></div><button className="primary-button" onClick={onCreate}><Plus size={17}/> Add medicine</button></div><div className="list-toolbar"><div className="list-count"><strong>All medicines</strong><span>{medicines.length}</span></div><button className="secondary-button"><Filter size={15}/> Filter</button></div><section className="panel table-panel"><div className="table-scroll"><table className="data-table"><thead><tr><th>MEDICINE</th><th>MEDICINE CODE</th><th>FORM / CATEGORY</th><th>SELLING PRICE</th><th>GST</th><th>STOCK</th></tr></thead><tbody>{medicines.map((medicine) => <tr key={medicine.id}><td><div className="product-cell"><div className="product-avatar"><Pill size={16}/></div><strong>{medicine.name}</strong></div></td><td>{medicine.sku || "—"}</td><td>{medicine.category}</td><td className="amount-cell">{money(medicine.price)}</td><td><span className="tax-chip">{medicine.gst}%</span></td><td><span className={`stock-count ${medicine.stock < 10 ? "low" : ""}`}>{medicine.stock} units</span></td></tr>)}</tbody></table>{medicines.length === 0 && <div className="empty-state"><Pill size={26}/><strong>No medicines found</strong><span>Add a medicine to get started.</span></div>}<div className="table-footer"><span>Showing <strong>{medicines.length}</strong> medicines</span><div><button disabled><ChevronLeft size={15}/></button><button className="current-page">1</button><button disabled><ChevronRight size={15}/></button></div></div></div></section></>;
}
export function ReportsPage({ invoices }: { invoices: Invoice[] }) {
    const subtotal = invoices.reduce((sum, invoice) => sum + invoice.total - invoice.tax, 0);
    const gst = invoices.reduce((sum, invoice) => sum + invoice.tax, 0);
    const cgst = invoices.reduce((sum, invoice) => sum + (invoice.cgst ?? 0), 0);
    const sgst = invoices.reduce((sum, invoice) => sum + (invoice.sgst ?? 0), 0);
    const igst = invoices.reduce((sum, invoice) => sum + (invoice.igst ?? 0), 0);
    const collected = invoices.filter((invoice) => invoice.status === "Paid").reduce((sum, invoice) => sum + invoice.total, 0);
    return <><div className="page-heading"><div><div className="eyebrow">BUSINESS INSIGHTS</div><h1>Reports</h1><p>A clear snapshot of sales and tax activity.</p></div><button className="secondary-button" onClick={() => window.print()}><Download size={15}/> Export report</button></div><div className="stats-grid report-stats"><StatCard label="Gross sales" value={money(subtotal + gst)} delta={`${invoices.length} invoices`} hint="in this period" icon={<BadgeIndianRupee size={19}/>} tone="blue"/><StatCard label="Tax collected" value={money(gst)} delta="GST" hint="included in invoices" icon={<FileChartColumn size={19}/>} tone="purple"/><StatCard label="Payments received" value={money(collected)} delta="Collected" hint="from paid invoices" icon={<ArrowDownLeft size={19}/>} tone="green"/><StatCard label="Average invoice" value={money(invoices.length ? Math.round((subtotal + gst) / invoices.length) : 0)} delta="Per invoice" hint="average value" icon={<ShoppingBag size={19}/>} tone="orange"/></div><section className="panel report-panel"><div className="panel-heading"><div><h2>GST summary</h2><p>Based on recorded invoices</p></div><span className="gst-period">Current records</span></div><div className="gst-summary"><div><span>Taxable value</span><strong>{money(subtotal)}</strong></div><div><span>CGST</span><strong>{money(cgst)}</strong></div><div><span>SGST</span><strong>{money(sgst)}</strong></div><div><span>IGST</span><strong>{money(igst)}</strong></div><div><span>Total GST</span><strong>{money(gst)}</strong></div></div><p className="report-note">Use this summary as a bookkeeping aid. Confirm GST classifications and filing amounts with your tax professional.</p></section></>;
}
