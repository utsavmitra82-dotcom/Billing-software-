import { useState } from "react";
import { Plus, X } from "lucide-react";
import { dateOffset, indianStates, initialCustomerState } from "../data";
import { money, roundMoney } from "../lib/format";
import type { Customer, InvoiceItem, Product, ShopProfile } from "../types";
import { ModalFrame } from "./Shared";
export function InvoiceModal({ customers, products, businessState, onBusinessStateChange, onClose, onCreate }: {
    customers: Customer[];
    products: Product[];
    businessState: string;
    onBusinessStateChange: (state: string) => void;
    onClose: () => void;
    onCreate: (customerId: string, items: InvoiceItem[], dueDate: string, businessState: string) => void;
}) {
    const [customerId, setCustomerId] = useState(customers[0]?.id ?? "");
    const [productId, setProductId] = useState(products[0]?.id ?? "");
    const [quantity, setQuantity] = useState("1");
    const [items, setItems] = useState<InvoiceItem[]>([]);
    const [dueDate, setDueDate] = useState(dateOffset(14));
    const [error, setError] = useState("");
    const selectedProduct = products.find((product) => product.id === productId);
    const selectedCustomer = customers.find((customer) => customer.id === customerId);
    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const tax = roundMoney(items.reduce((sum, item) => sum + item.price * item.quantity * item.gst / 100, 0));
    const interstate = selectedCustomer !== undefined && selectedCustomer.state !== businessState;
    const cgst = interstate ? 0 : roundMoney(tax / 2);
    const sgst = interstate ? 0 : roundMoney(tax - cgst);
    return <ModalFrame title="Create invoice" subtitle="Add medicines to create a GST invoice." onClose={onClose} submitLabel="Create invoice" onSubmit={(event) => {
            event.preventDefault();
            if (!customerId) {
                setError("Add a customer before creating an invoice.");
                return;
            }
            if (items.length === 0) {
                setError("Add at least one medicine to this invoice.");
                return;
            }
            onCreate(customerId, items, dueDate, businessState);
        }}>
    <label className="field-label">Your GST state<select required value={businessState} onChange={(event) => onBusinessStateChange(event.target.value)}>{indianStates.map((state) => <option key={state}>{state}</option>)}</select><span className="field-help">Used to determine intra-state or inter-state GST.</span></label>
    <label className="field-label">Customer<select required value={customerId} onChange={(event) => setCustomerId(event.target.value)}>{customers.map((customer) => <option key={customer.id} value={customer.id}>{customer.name} · {customer.state}</option>)}</select>{customers.length === 0 && <span className="field-help">Add a customer before creating an invoice.</span>}</label>
    <div className="form-grid item-adder"><label className="field-label">Medicine<select value={productId} onChange={(event) => setProductId(event.target.value)}>{products.map((product) => <option key={product.id} value={product.id}>{product.name} · {money(product.price)} · {product.stock} in stock</option>)}</select></label><label className="field-label">Qty<input type="number" min="1" step="1" value={quantity} onChange={(event) => setQuantity(event.target.value)}/></label><button type="button" className="secondary-button add-item-button" onClick={() => {
            if (!selectedProduct) {
                setError("Add a medicine before creating an invoice.");
                return;
            }
            const requestedQuantity = Number(quantity);
            if (!Number.isSafeInteger(requestedQuantity) || requestedQuantity < 1) {
                setError("Enter a whole quantity of at least 1.");
                return;
            }
            const alreadyAdded = items.filter((item) => item.productId === productId).reduce((sum, item) => sum + item.quantity, 0);
            if (requestedQuantity + alreadyAdded > selectedProduct.stock) {
                setError(`Only ${selectedProduct.stock - alreadyAdded} ${selectedProduct.name} available.`);
                return;
            }
            setItems([...items, { productId, name: selectedProduct.name, quantity: requestedQuantity, price: selectedProduct.price, gst: selectedProduct.gst }]);
            setQuantity("1");
            setError("");
        }}><Plus size={15}/> Add medicine</button></div>
    <div className="invoice-item-list">{items.length === 0 ? <div className="item-placeholder">Your invoice items will appear here.</div> : items.map((item, index) => <div className="invoice-item-row" key={`${item.productId}-${index}`}><div><strong>{item.name}</strong><span>{item.quantity} × {money(item.price)} · GST {item.gst}%</span></div><strong>{money(item.quantity * item.price)}</strong><button type="button" aria-label={`Remove ${item.name}`} onClick={() => setItems(items.filter((_, itemIndex) => itemIndex !== index))}><X size={15}/></button></div>)}</div>
    <label className="field-label due-date-field">Due date<input type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} required/></label>
    <div className="invoice-totals"><div><span>Taxable amount</span><strong>{money(subtotal)}</strong></div>{interstate ? <div><span>IGST</span><strong>{money(tax)}</strong></div> : <><div><span>CGST</span><strong>{money(cgst)}</strong></div><div><span>SGST</span><strong>{money(sgst)}</strong></div></>}<div className="grand-total"><span>Total payable</span><strong>{money(roundMoney(subtotal + tax))}</strong></div></div>
    {customers.length === 0 && <p className="form-error">Create a customer first to issue an invoice.</p>}{error && <p className="form-error">{error}</p>}
  </ModalFrame>;
}
export function CustomerModal({ onClose, onCreate }: {
    onClose: () => void;
    onCreate: (customer: Omit<Customer, "id">) => void;
}) {
    return <ModalFrame title="Add customer" subtitle="Save customer and GST details." onClose={onClose} submitLabel="Save customer" onSubmit={(event) => {
            event.preventDefault();
            const data = new FormData(event.currentTarget);
            onCreate({
                name: String(data.get("name")).trim(),
                email: String(data.get("email")).trim(),
                phone: String(data.get("phone")).trim(),
                state: String(data.get("state")),
                gstin: String(data.get("gstin")).trim().toUpperCase(),
            });
        }}>
    <label className="field-label">Customer / clinic name<input name="name" required placeholder="e.g. Walk-in customer"/></label>
    <div className="form-grid"><label className="field-label">Email<input name="email" type="email" placeholder="name@example.in"/></label><label className="field-label">Phone<input name="phone" type="tel" placeholder="+91"/></label></div>
    <div className="form-grid"><label className="field-label">State<select name="state" defaultValue={initialCustomerState}>{indianStates.map((state) => <option key={state}>{state}</option>)}</select></label><label className="field-label">GSTIN <span className="optional">(optional)</span><input name="gstin" maxLength={15} pattern="[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]" title="Enter a valid 15-character GSTIN." placeholder="15-character GSTIN"/></label></div>
  </ModalFrame>;
}
export function MedicineModal({ onClose, onCreate }: {
    onClose: () => void;
    onCreate: (medicine: Omit<Product, "id">) => void;
}) {
    return <ModalFrame title="Add medicine" subtitle="Enter a medicine name, selling price, tax rate, and stock." onClose={onClose} submitLabel="Save medicine" onSubmit={(event) => {
            event.preventDefault();
            const data = new FormData(event.currentTarget);
            onCreate({
                name: String(data.get("name")).trim(),
                sku: String(data.get("sku")).trim().toUpperCase(),
                category: String(data.get("category")).trim(),
                price: Number(data.get("price")),
                gst: Number(data.get("gst")),
                stock: Number(data.get("stock")),
            });
        }}>
    <label className="field-label">Medicine name<input name="name" required placeholder="e.g. Paracetamol 500 mg"/></label>
    <div className="form-grid"><label className="field-label">Medicine code <span className="optional">(optional)</span><input name="sku" placeholder="e.g. MED-001"/></label><label className="field-label">Form / category<input name="category" required placeholder="e.g. Tablets, syrup"/></label></div>
    <div className="form-grid"><label className="field-label">Selling price (₹)<input name="price" type="number" min="0.01" step="0.01" required placeholder="0.00"/></label><label className="field-label">GST rate<select name="gst" defaultValue="5"><option value="0">0%</option><option value="5">5%</option><option value="12">12%</option><option value="18">18%</option><option value="28">28%</option></select></label></div>
    <label className="field-label">Stock quantity<input name="stock" type="number" min="0" required placeholder="Number of units / packs"/></label>
  </ModalFrame>;
}
export function ShopSettingsModal({ profile, onClose, onSave }: {
    profile: ShopProfile;
    onClose: () => void;
    onSave: (profile: ShopProfile) => void;
}) {
    return <ModalFrame title="Shop settings" subtitle="Set the pharmacy and owner names shown in the app and invoice PDFs." onClose={onClose} submitLabel="Save details" onSubmit={(event) => {
            event.preventDefault();
            const data = new FormData(event.currentTarget);
            onSave({
                shopName: String(data.get("shopName")).trim(),
                ownerName: String(data.get("ownerName")).trim(),
            });
        }}>
    <label className="field-label">Medical shop name<input name="shopName" required defaultValue={profile.shopName} placeholder="e.g. City Care Pharmacy"/></label>
    <label className="field-label">Shop owner name<input name="ownerName" required defaultValue={profile.ownerName} placeholder="e.g. Your name"/></label>
  </ModalFrame>;
}
