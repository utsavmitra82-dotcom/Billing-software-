import { initialBusinessState } from "../data";
import { pdfAmount, shortDate } from "./format";
import type { Customer, Invoice } from "../types";
export async function createInvoicePdf(invoice: Invoice, customer: Customer | undefined, shopName: string): Promise<Blob> {
    const [{ jsPDF }, { default: autoTable }] = await Promise.all([
        import("jspdf"),
        import("jspdf-autotable"),
    ]);
    const sellerState = invoice.sellerState || initialBusinessState;
    const customerState = customer?.state || "Not provided";
    const interstate = customerState !== "Not provided" && customerState !== sellerState;
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const left = 14;
    const right = pageWidth - 14;
    doc.setFillColor(94, 100, 223);
    doc.rect(0, 0, pageWidth, 5, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.setTextColor(43, 45, 64);
    doc.text(doc.splitTextToSize(invoice.sellerName || shopName, 88), left, 19);
    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(117, 119, 137);
    doc.text(`Seller state: ${sellerState}`, left, 25);
    doc.text("Seller GSTIN: NOT CONFIGURED", left, 31);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(17);
    doc.setTextColor(94, 100, 223);
    doc.text("TAX INVOICE", right, 19, { align: "right" });
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(133, 135, 151);
    doc.text("DEMO DOCUMENT - VERIFY DETAILS BEFORE USE", right, 25, { align: "right" });
    doc.setDrawColor(229, 230, 238);
    doc.line(left, 37, right, 37);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(54, 56, 76);
    doc.text("BILL TO", left, 45);
    doc.text("INVOICE DETAILS", 112, 45);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(83, 85, 104);
    doc.text(doc.splitTextToSize(customer?.name || invoice.customer, 82), left, 52);
    let customerY = 58;
    if (customer?.gstin) {
        doc.text(`GSTIN: ${customer.gstin}`, left, customerY);
        customerY += 5;
    }
    if (customer?.state) {
        doc.text(`State: ${customer.state}`, left, customerY);
        customerY += 5;
    }
    if (customer?.phone) {
        doc.text(`Phone: ${customer.phone}`, left, customerY);
        customerY += 5;
    }
    if (customer?.email)
        doc.text(`Email: ${customer.email}`, left, customerY);
    doc.text(`Invoice no: ${invoice.id}`, 112, 52);
    doc.text(`Invoice date: ${shortDate(invoice.date)}`, 112, 58);
    doc.text(`Due date: ${shortDate(invoice.dueDate)}`, 112, 64);
    doc.text(`Payment status: ${invoice.status}`, 112, 70);
    doc.text(`Place of supply: ${customerState}`, 112, 76);
    const tableStartY = 86;
    const itemRows = invoice.items.length > 0
        ? invoice.items.map((item, index) => {
            const taxable = item.price * item.quantity;
            const itemTax = taxable * item.gst / 100;
            return [
                String(index + 1),
                item.name,
                String(item.quantity),
                pdfAmount(item.price),
                `${item.gst}%`,
                pdfAmount(taxable),
                pdfAmount(itemTax),
                pdfAmount(taxable + itemTax),
            ];
        })
        : [[
                "-", "Sample invoice - item details unavailable", "-", "-", "-",
                pdfAmount(invoice.total - invoice.tax), pdfAmount(invoice.tax), pdfAmount(invoice.total),
            ]];
    let tableEndY = tableStartY;
    autoTable(doc, {
        startY: tableStartY,
        margin: { left, right: 14, bottom: 20 },
        head: [["#", "Description", "Qty", "Unit price", "GST", "Taxable", "Tax", "Total"]],
        body: itemRows,
        theme: "grid",
        styles: { font: "helvetica", fontSize: 7, cellPadding: 2, textColor: [71, 73, 92], lineColor: [232, 233, 239], lineWidth: 0.15 },
        headStyles: { fillColor: [94, 100, 223], textColor: [255, 255, 255], fontStyle: "bold" },
        columnStyles: {
            0: { cellWidth: 8, halign: "center" },
            1: { cellWidth: 49 },
            2: { cellWidth: 10, halign: "right" },
            3: { cellWidth: 23, halign: "right" },
            4: { cellWidth: 11, halign: "right" },
            5: { cellWidth: 24, halign: "right" },
            6: { cellWidth: 21, halign: "right" },
            7: { cellWidth: 26, halign: "right" },
        },
        didDrawPage: (data) => {
            if (data.cursor)
                tableEndY = data.cursor.y;
        },
    });
    let totalsY = tableEndY + 10;
    if (totalsY + 45 > pageHeight - 18) {
        doc.addPage();
        totalsY = 24;
    }
    const totalLabelX = right - 58;
    const totalValueX = right;
    const taxLines = interstate
        ? [["IGST", invoice.igst ?? invoice.tax]]
        : [["CGST", invoice.cgst ?? invoice.tax / 2], ["SGST", invoice.sgst ?? invoice.tax / 2]];
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(105, 107, 124);
    doc.text("Taxable amount", totalLabelX, totalsY);
    doc.text(pdfAmount(invoice.total - invoice.tax), totalValueX, totalsY, { align: "right" });
    totalsY += 6;
    for (const [label, amount] of taxLines) {
        doc.text(String(label), totalLabelX, totalsY);
        doc.text(pdfAmount(Number(amount)), totalValueX, totalsY, { align: "right" });
        totalsY += 6;
    }
    doc.setDrawColor(222, 223, 233);
    doc.line(totalLabelX, totalsY - 2, right, totalsY - 2);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(43, 45, 64);
    doc.text("Total payable", totalLabelX, totalsY + 4);
    doc.text(pdfAmount(invoice.total), totalValueX, totalsY + 4, { align: "right" });
    const pageCount = doc.getNumberOfPages();
    for (let page = 1; page <= pageCount; page += 1) {
        doc.setPage(page);
        doc.setDrawColor(232, 233, 239);
        doc.line(left, pageHeight - 13, right, pageHeight - 13);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(7);
        doc.setTextColor(140, 142, 157);
        doc.text("Seller GSTIN and registered address are not configured. This is a demo document.", left, pageHeight - 8);
        doc.text(`Page ${page} of ${pageCount}`, right, pageHeight - 8, { align: "right" });
    }
    return doc.output("blob");
}
