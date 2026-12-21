import { test } from 'node:test';
import assert from 'node:assert';
import ts from 'typescript';
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const src = readFileSync(new URL('../src/lib/invoiceCalculations.ts', import.meta.url), 'utf8');
const js = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
const dir = mkdtempSync(join(tmpdir(), 'basira-invoice-'));
const file = join(dir, 'invoiceCalculations.mjs');
writeFileSync(file, js);
const calc = await import(pathToFileURL(file).href);

test('item subtotal has no float drift', () => {
  assert.equal(calc.calculateItemSubTotal(3, 0.1), 0.3);
  assert.equal(calc.calculateItemSubTotal(7, 19.99), 139.93);
});
test('final total = subtotal - discount + shipping, floored at zero', () => {
  assert.equal(calc.calculateFinalTotal(100.1, 0.2, 50), 149.9);
  assert.equal(calc.calculateFinalTotal(10, 50, 0), 0);
});
test('validateInvoice rejects empty draft', () => {
  const r = calc.validateInvoice({ customer_name: '', customer_phone: '', items: [] });
  assert.equal(r.valid, false);
  assert.ok(r.errors.length >= 3);
});
