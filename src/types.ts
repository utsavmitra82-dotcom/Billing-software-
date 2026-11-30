export type Customer = {
  id: string;
  name: string;
  email: string;
  phone: string;
  state: string;
  gstin: string;
};

export type Product = {
  id: string;
  name: string;
  sku: string;
  category: string;
  price: number;
  gst: number;
  stock: number;
};

export type InvoiceItem = {
  productId: string;
  name: string;
  quantity: number;
  price: number;
  gst: number;
};

export type Invoice = {
  id: string;
  customerId: string;
  customer: string;
  date: string;
  dueDate: string;
  status: "Paid" | "Pending" | "Overdue";
  items: InvoiceItem[];
  total: number;
  tax: number;
  cgst?: number;
  sgst?: number;
  igst?: number;
  sellerState?: string;
  sellerName?: string;
};

export type ShopProfile = {
  shopName: string;
  ownerName: string;
};

export type Page = "Overview" | "Invoices" | "Customers" | "Medicines" | "Reports";
