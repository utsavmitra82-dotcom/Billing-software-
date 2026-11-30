import type { Customer, Invoice, Product, ShopProfile } from "./types";

export const indianStates = [
    "Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar",
    "Chandigarh", "Chhattisgarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Goa",
    "Gujarat", "Haryana", "Himachal Pradesh", "Jammu and Kashmir", "Jharkhand", "Karnataka",
    "Kerala", "Ladakh", "Lakshadweep", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya",
    "Mizoram", "Nagaland", "Odisha", "Puducherry", "Punjab", "Rajasthan", "Sikkim",
    "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal",
];
export const initialBusinessState = "West Bengal";
export const initialCustomerState = "West Bengal";
export const initialShopProfile: ShopProfile = {
    shopName: "My Medical Shop",
    ownerName: "Shop Owner",
};
export const initialCustomers: Customer[] = [
    { id: "c1", name: "Walk-in customer", email: "", phone: "", state: initialCustomerState, gstin: "" },
];
export const initialProducts: Product[] = [
    { id: "p1", name: "Paracetamol 500 mg", sku: "MED-001", category: "Tablets", price: 25, gst: 5, stock: 48 },
    { id: "p2", name: "Cetirizine 10 mg", sku: "MED-002", category: "Tablets", price: 18, gst: 5, stock: 32 },
    { id: "p3", name: "ORS sachet", sku: "MED-003", category: "Rehydration", price: 22, gst: 5, stock: 36 },
    { id: "p4", name: "Cough syrup 100 ml", sku: "MED-004", category: "Syrup", price: 95, gst: 12, stock: 14 },
    { id: "p5", name: "Antacid tablets", sku: "MED-005", category: "Tablets", price: 45, gst: 5, stock: 5 },
];
export const legacyRetailProducts: Product[] = [
    { id: "p1", name: "Cotton kurta", sku: "APP-001", category: "Apparel", price: 1299, gst: 5, stock: 0 },
    { id: "p2", name: "Linen tote bag", sku: "ACC-014", category: "Accessories", price: 549, gst: 12, stock: 0 },
    { id: "p3", name: "Ceramic mug set", sku: "HOM-028", category: "Home", price: 899, gst: 18, stock: 0 },
    { id: "p4", name: "Organic cotton scarf", sku: "APP-019", category: "Apparel", price: 749, gst: 5, stock: 0 },
    { id: "p5", name: "Bamboo storage basket", sku: "HOM-042", category: "Home", price: 1599, gst: 18, stock: 0 },
];
export const today = new Date();
export const dateOffset = (days: number) => {
    const date = new Date(today);
    date.setDate(date.getDate() + days);
    return date.toISOString().slice(0, 10);
};
export const initialInvoices: Invoice[] = [];
