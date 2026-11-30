import { initialBusinessState, initialCustomerState, initialCustomers, initialProducts, legacyRetailProducts } from "../data";
import type { Customer, Product } from "../types";

export const readStored = <T,>(key: string, fallback: T): T => {
    try {
        const stored = localStorage.getItem(key);
        return stored ? JSON.parse(stored) : fallback;
    }
    catch {
        return fallback;
    }
};
export const readBusinessState = (): string => {
    const saved = readStored<string>("ledgerly-business-state", initialBusinessState);
    return saved === "Maharashtra" ? initialBusinessState : saved;
};
export const readCustomers = (): Customer[] => {
    const saved = readStored<Customer[]>("ledgerly-customers", initialCustomers);
    return saved.map((customer) => {
        const isOldWalkInCustomer = customer.id === "c1" &&
            customer.name === "Walk-in customer" &&
            customer.email === "" &&
            customer.phone === "" &&
            customer.state === "Maharashtra" &&
            customer.gstin === "";
        return isOldWalkInCustomer ? { ...customer, state: initialCustomerState } : customer;
    });
};
export const readProducts = (): Product[] => {
    const saved = readStored<Product[]>("ledgerly-products", initialProducts);
    return saved.map((product) => {
        const oldDemoProduct = legacyRetailProducts.find((old) => old.id === product.id && old.name === product.name && old.sku === product.sku &&
            old.category === product.category && old.price === product.price && old.gst === product.gst);
        if (!oldDemoProduct)
            return product;
        return initialProducts.find((medicine) => medicine.id === oldDemoProduct.id) ?? product;
    });
};
