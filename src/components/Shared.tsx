import { ChevronLeft, ChevronRight, Download, FileText, Plus, X } from "lucide-react";
import type { FormEvent, ReactNode } from "react";
import { money, shortDate } from "../lib/format";
import type { Invoice } from "../types";
export function NavItem({ icon, label, active, count, onClick }: {
    icon: ReactNode;
    label: string;
    active: boolean;
    count?: number;
    onClick: () => void;
}) {
    return <button className={`nav-item ${active ? "active" : ""}`} onClick={onClick}>{icon}<span>{label}</span>{count !== undefined && <small>{count}</small>}</button>;
}
export function StatCard({ label, value, delta, hint, icon, tone }: {
    label: string;
    value: string;
    delta: string;
    hint: string;
    icon: ReactNode;
    tone: string;
}) {
    return <div className="stat-card"><div className="stat-top"><span>{label}</span><div className={`stat-icon ${tone}`}>{icon}</div></div><strong className="stat-value">{value}</strong><div className="stat-foot"><span className={tone === "orange" ? "neutral-chip" : "growth-chip"}>{delta}</span><span>{hint}</span></div></div>;
}
export function InvoiceTable({ invoices, compact = false, onDownloadPdf, onTogglePaid }: {
    invoices: Invoice[];
    compact?: boolean;
    onDownloadPdf?: (invoice: Invoice) => void;
    onTogglePaid?: (id: string) => void;
}) {
    return <div className="table-scroll"><table className="data-table"><thead><tr><th>INVOICE</th><th>CUSTOMER</th><th>DATE</th><th>AMOUNT</th><th>STATUS</th>{!compact && <th>ACTIONS</th>}</tr></thead><tbody>{invoices.map((invoice) => <tr key={invoice.id}><td><div className="invoice-id"><span className="file-icon"><FileText size={16}/></span><strong>{invoice.id}</strong></div></td><td><span className="customer-name">{invoice.customer}</span></td><td>{shortDate(invoice.date)}</td><td className="amount-cell">{money(invoice.total)}</td><td><StatusBadge status={invoice.status}/></td>{!compact && <td><div className="row-actions"><button className="row-action pdf-action" aria-label={`Download PDF for ${invoice.id}`} onClick={() => onDownloadPdf?.(invoice)}><Download size={12}/> PDF</button><button className="row-action" onClick={() => onTogglePaid?.(invoice.id)}>{invoice.status === "Paid" ? "Mark pending" : "Mark paid"}</button></div></td>}</tr>)}</tbody></table>{invoices.length === 0 && <div className="empty-state"><FileText size={26}/><strong>No invoices found</strong><span>Try a different search or create your first invoice.</span></div>}<div className="table-footer"><span>Showing <strong>{invoices.length}</strong> of <strong>{invoices.length}</strong> invoices</span><div><button disabled><ChevronLeft size={15}/></button><button className="current-page">1</button><button disabled><ChevronRight size={15}/></button></div></div></div>;
}
function StatusBadge({ status }: { status: Invoice["status"] }) {
    return <span className={`status-badge ${status.toLowerCase()}`}><i />{status}</span>;
}
export function ModalFrame({ title, subtitle, onClose, children, onSubmit, submitLabel }: {
    title: string;
    subtitle: string;
    onClose: () => void;
    children: ReactNode;
    onSubmit: (event: FormEvent<HTMLFormElement>) => void;
    submitLabel: string;
}) {
    return <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget)
        onClose(); }}><form className="modal-card" onSubmit={onSubmit}><div className="modal-header"><div><h2>{title}</h2><p>{subtitle}</p></div><button type="button" className="icon-button" onClick={onClose} aria-label="Close dialog"><X size={19}/></button></div><div className="modal-body">{children}</div><div className="modal-footer"><button type="button" className="secondary-button" onClick={onClose}>Cancel</button><button type="submit" className="primary-button"><Plus size={16}/>{submitLabel}</button></div></form></div>;
}
