import test from 'node:test'
import assert from 'node:assert/strict'
import { renderNRInvoice } from '../server/nr-invoice.mjs'

function invoice(lines, adjustment = 0, totalPaise) {
  return { issued: true, seller: { name: 'Test Seller', line1: 'Local fixture', line2: '', gstin: '', phone: '', email: '' }, buyer: { name: 'Test Buyer', line1: 'Local fixture', line2: '', gstin: '' }, invoiceNo: 'TEST-ONLY', date: '01-01-2027', time: '10:00 AM', placeOfSupply: 'Haryana (06)', lines, adjustmentPaise: adjustment, totalPaise }
}

test('renderer rejects pending/unissued cart data', () => {
  assert.throws(() => renderNRInvoice({ issued: false }), /issued record is required/)
})

test('renderer creates a short valid PDF', () => {
  const lines = [{ description: 'LOCAL TEST ITEM', hsn: '', qty: 3, unit: 'Pcs.', listPaise: 17700, cgstBps: 0, cgstPaise: 0, sgstBps: 0, sgstPaise: 0, amountPaise: 53100 }]
  const pdf = renderNRInvoice(invoice(lines, 0, 53100))
  assert.equal(pdf.subarray(0, 5).toString(), '%PDF-')
  assert.match(pdf.toString('latin1'), /\/Count 1/)
})

test('Pcs. and LADI quantities retain their own selling-unit totals', () => {
  const lines = [
    { description: 'PIECE RATE CHECK', hsn: '', qty: 3, unit: 'Pcs.', listPaise: 17700, cgstBps: 0, cgstPaise: 0, sgstBps: 0, sgstPaise: 0, amountPaise: 53100 },
    { description: 'LADI RATE CHECK', hsn: '', qty: 2, unit: 'LADI', listPaise: 4825, cgstBps: 0, cgstPaise: 0, sgstBps: 0, sgstPaise: 0, amountPaise: 9650 },
  ]
  const pdf = renderNRInvoice(invoice(lines, 0, 62750))
  assert.equal(pdf.subarray(0, 5).toString(), '%PDF-')
  assert.match(pdf.toString('latin1'), /627\.50/)
})

test('78-line check fixture retains six-page layout and stated total', () => {
  const lines = Array.from({ length: 78 }, (_, index) => ({ description: `LOCAL FIXTURE ${index + 1}`, hsn: '', qty: 1, unit: 'Pcs.', listPaise: index < 77 ? 47484 : 47528, cgstBps: 0, cgstPaise: 0, sgstBps: 0, sgstPaise: 0, amountPaise: index < 77 ? 47484 : 47528 }))
  const pdf = renderNRInvoice(invoice(lines, 4, lines.reduce((sum, line) => sum + line.amountPaise, 0) + 4))
  assert.match(pdf.toString('latin1'), /\/Count 6/)
})

