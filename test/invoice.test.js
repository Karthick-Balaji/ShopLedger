'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

function figures(order) {
  return {
    invoice: invoice.computeInvoiceFigures(order),
    checkout: pricing.computeTotals(order.items, order.coupon)
  };
}

function invoiceSummary(figures) {
  return {
    subtotal: figures.subtotal,
    discount: figures.discount,
    tax: figures.tax,
    cgst: figures.cgst,
    sgst: figures.sgst,
    total: figures.total,
    rates: figures.rows.map((row) => row.gstPercent)
  };
}

test('CURRENT BEHAVIOUR: #1001 mixed 5% and 12% items without a coupon', () => {
  const order = {
    id: 1001,
    coupon: '',
    items: [
      { name: 'Rice', sku: 'GRN-001', hsn: '1006', gstRate: 5, price: 640, qty: 1 },
      { name: 'Ghee', sku: 'DAI-001', hsn: '0405', gstRate: 12, price: 300, qty: 1 }
    ]
  };
  const result = figures(order);

  assert.deepStrictEqual(invoiceSummary(result.invoice), {
    subtotal: 940, discount: 0, tax: 68, cgst: 34, sgst: 34, total: 1008, rates: [5, 12]
  });
  assert.deepStrictEqual(
    { subtotal: result.checkout.subtotal, discount: result.checkout.discount, tax: result.checkout.tax, total: result.checkout.total },
    { subtotal: 940, discount: 0, tax: 68, total: 1008 }
  );
});

test('#1002 SAVE10 invoice matches checkout after pre-tax discount', () => {
  const order = {
    id: 1002,
    coupon: 'SAVE10',
    items: [{ name: 'Tea', sku: 'BEV-001', hsn: '0902', gstRate: 18, price: 600, qty: 1 }]
  };
  const result = figures(order);

  assert.deepStrictEqual(invoiceSummary(result.invoice), {
    subtotal: 600, discount: 60, tax: 97.2, cgst: 48.6, sgst: 48.6, total: 637.2, rates: [18]
  });
  assert.deepStrictEqual(
    { discount: result.checkout.discount, tax: result.checkout.tax, total: result.checkout.total },
    { discount: 60, tax: 97.2, total: 637.2 }
  );
});

test('#1004 SAVE10 applies the ₹150 cap before tax on a ₹2,240 subtotal', () => {
  const order = {
    id: 1004,
    coupon: 'SAVE10',
    items: [
      { name: 'Rice', sku: 'GRN-001', hsn: '1006', gstRate: 5, price: 640, qty: 2 },
      { name: 'Ghee', sku: 'DAI-001', hsn: '0405', gstRate: 12, price: 480, qty: 2 }
    ]
  };
  const result = figures(order);

  assert.deepStrictEqual(invoiceSummary(result.invoice), {
    subtotal: 2240, discount: 150, tax: 167.2, cgst: 83.6, sgst: 83.6, total: 2257.2, rates: [5, 12]
  });
  assert.deepStrictEqual(
    { discount: result.checkout.discount, tax: result.checkout.tax, total: result.checkout.total },
    { discount: 150, tax: 167.2, total: 2257.2 }
  );
});

test('CURRENT BEHAVIOUR: #1008 all 18% items without a coupon', () => {
  const order = {
    id: 1008,
    coupon: '',
    items: [
      { name: 'Tea', sku: 'BEV-001', hsn: '0902', gstRate: 18, price: 200, qty: 1 },
      { name: 'Coffee', sku: 'BEV-002', hsn: '0901', gstRate: 18, price: 100, qty: 1 }
    ]
  };
  const result = figures(order);

  assert.deepStrictEqual(invoiceSummary(result.invoice), {
    subtotal: 300, discount: 0, tax: 54, cgst: 27, sgst: 27, total: 354, rates: [18, 18]
  });
  assert.deepStrictEqual(
    { subtotal: result.checkout.subtotal, discount: result.checkout.discount, tax: result.checkout.tax, total: result.checkout.total },
    { subtotal: 300, discount: 0, tax: 54, total: 354 }
  );
});

test('invoice matches checkout HSN slabs and applies capped coupon before GST', () => {
  const order = {
    id: 1004,
    coupon: 'SAVE10',
    items: [
      { name: 'Rice', sku: 'GRN-001', hsn: '1006', price: 640, qty: 2 },
      { name: 'Ghee', sku: 'DAI-001', hsn: '0405', price: 480, qty: 2 }
    ]
  };
  const result = figures(order);

  assert.deepStrictEqual(invoiceSummary(result.invoice), {
    subtotal: result.checkout.subtotal,
    discount: result.checkout.discount,
    tax: result.checkout.tax,
    cgst: result.checkout.cgst,
    sgst: result.checkout.sgst,
    total: result.checkout.total,
    rates: [5, 12]
  });
  assert.deepStrictEqual(
    result.invoice.rows.map((row) => row.lineTax),
    result.checkout.lines.map((line) => line.tax)
  );
  assert.deepStrictEqual(
    { subtotal: result.checkout.subtotal, discount: result.checkout.discount, tax: result.checkout.tax, total: result.checkout.total },
    { subtotal: 2240, discount: 150, tax: 167.2, total: 2257.2 }
  );
});
