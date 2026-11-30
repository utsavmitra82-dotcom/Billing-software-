# MediBill Pharmacy Billing

A browser-based billing and medicine inventory prototype for an Indian medical shop.

## Run locally

```sh
npm.cmd install
npm.cmd run dev
```

Open the local URL printed by Vite. Run `npm.cmd run build` to type-check and create a production build in `dist/`.

## Included in this prototype

- Dashboard with invoice, collection, and low-stock summaries
- Editable medical shop and owner names
- Customer records with state and GSTIN fields
- Medicine names, selling prices, GST rates, and stock quantities
- Invoice creation with intra-state CGST/SGST or inter-state IGST calculations
- Automatic PDF download when creating an invoice, with a PDF download action for saved invoices
- Payment status tracking and a basic GST summary report
- Browser-local persistence using `localStorage`

The sample medicine list and customer record are demo data; update prices, stock, and GST rates for your shop. Records stay in the current browser and are not backed up or shared between devices.

## Code modules

- `src/App.tsx` coordinates navigation, application state, and actions
- `src/types.ts` contains shared TypeScript models
- `src/data.ts` contains sample records and initial settings
- `src/lib/` contains formatting, browser storage, and PDF generation helpers
- `src/components/Shared.tsx` contains reusable interface elements
- `src/components/Pages.tsx` and `src/components/Modals.tsx` contain the page and dialog components

## Before using for real billing

This is an early prototype, not GST filing, pharmacy-management, or accounting software. Set up the seller's legal name, GSTIN, address, invoice numbering, and other required invoice details before issuing invoices. Medicine tax treatment can vary by product classification; verify rates and invoice compliance with a qualified tax professional. This prototype does not track batch numbers, expiry dates, prescriptions, or clinical records. Do not enter sensitive customer data into this prototype.
