# Repository Guidelines

## Project Structure & Module Organization

`server.js` starts Express, serves `public/`, mounts API routers, and serves printable invoices. `config.js` holds shop, GST, inventory, and coupon settings; `data/db.json` is the JSON store. The browser UI is in `public/index.html`, `public/js/`, and `public/css/`. There is no existing test directory in the repository.

### Routes

- `routes/customers.js` — customer listing and Khata settlement endpoint.
- `routes/orders.js` — order listing, detail, placement, and cancellation endpoints.
- `routes/products.js` — product and active-coupon endpoints.
- `routes/reports.js` — dashboard, GST reconciliation, pricing preview, and admin export endpoints.

### Library Modules

- `lib/coupons.js` — coupon normalization, validation, and discount calculation.
- `lib/dates.js` — current date, normalized date keys, and fiscal year.
- `lib/inventory.js` — product lookup, sellable stock, stock checks, reservation, and summaries.
- `lib/invoice.js` — invoice figures and printable HTML rendering.
- `lib/ledger.js` — customer balances, Khata charges, reversals, and settlements.
- `lib/orders.js` — order creation, lookup, cancellation, and filtering.
- `lib/pricing.js` — subtotal, coupon discount, and checkout totals.
- `lib/reports.js` — dashboard summary and invoice-to-ledger GST reconciliation.
- `lib/store.js` — synchronous JSON read, write, and audit log operations.
- `lib/tax.js` — HSN GST rate lookup and CGST/SGST split.

## Build, Test, and Development Commands

- `node server.js` — start the app; it listens on port 3000 unless `PORT` is set.
- `node --test` — run tests with Node’s built-in test runner. `package.json` currently has no test suite; its `npm test` script is a placeholder that exits with an error.

## Coding Style & Testing Guidelines

Use CommonJS modules, two-space indentation, single-quoted strings, semicolons, and the existing function/export style. Before changing behavior, write characterization tests. Tests must use in-memory data and must never read or write `data/db.json`.

## Change Scope and Workflow

Add no dependencies. Change only the module(s) named by the ticket, and make the smallest fix that works. Current ticket: the invoice total and GST breakdown do not match what the customer was billed. Allowed implementation files: `lib/invoice.js`; use `lib/tax.js` only if truly needed. The checkout calculations live in `lib/pricing.js`, outside this ticket’s allowed files.

## Commit and Pull Request Notes

Recent Git commits use short, lowercase descriptive subjects (for example, `invoice page for accountant`); no enforced commit format is evident from the inspected history. Include a concise change summary and test command/results with a pull request.
