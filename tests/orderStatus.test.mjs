import { test } from 'node:test';
import assert from 'node:assert';
import ts from 'typescript';
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

// Import the real module (transpiled), never a hand-copied mirror:
// a mirror passes while the shipped map drifts.
const src = readFileSync(new URL('../src/lib/orderStatus.ts', import.meta.url), 'utf8');
const js = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
const dir = mkdtempSync(join(tmpdir(), 'basira-orderstatus-'));
const file = join(dir, 'orderStatus.mjs');
writeFileSync(file, js);
const { normalizeOrderStatus, countsAsSale } = await import(pathToFileURL(file).href);

const EXPECTED = {
  'جديد': 'review', 'قيد المراجعة': 'review', 'قيد التنفيذ': 'review', 'قيد الانتظار': 'review',
  'مؤكد': 'confirmed', 'مؤكدة': 'confirmed', 'تم التأكيد': 'confirmed',
  'تم الشحن': 'shipped',
  'قيد التوصيل': 'in_transit', 'في الطريق': 'in_transit',
  'تم التسليم': 'delivered', 'تسليم ناجح': 'delivered', 'تسليم جزئي': 'delivered',
  'مرتجع': 'returned', 'مرتجعة': 'returned', 'تم الإرجاع': 'returned',
  'تم الارتجاع للراسل': 'returned', 'تم الارتجاع للمخزن': 'returned',
  'ملغاة': 'cancelled', 'ملغي': 'cancelled', 'ملغية': 'cancelled',
  // اعتمدها عمر رسميًا في 21 ديسمبر 2026
  'طلب بيك أب': 'pickup', 'بيك أب': 'pickup',
  'تم الاستلام في المخزن': 'warehouse_received', 'استلام في المخزن': 'warehouse_received',
  'استبدال او استلام طرد': 'exchange', 'استبدال أو استلام طرد': 'exchange',
};

test('every legacy status in the codebase normalizes', () => {
  for (const [raw, canonical] of Object.entries(EXPECTED)) {
    assert.equal(normalizeOrderStatus(raw), canonical, raw);
  }
});

test('confirmed and pending orders count as sales (regression: مؤكدة was excluded)', () => {
  assert.equal(countsAsSale('مؤكدة'), true);
  assert.equal(countsAsSale('قيد الانتظار'), true);
  assert.equal(countsAsSale('تم التسليم'), true);
});

test('cancelled and returned never count as sales', () => {
  for (const raw of ['ملغاة', 'ملغي', 'ملغية', 'مرتجع', 'مرتجعة', 'تم الارتجاع للراسل']) {
    assert.equal(countsAsSale(raw), false, raw);
  }
});

test('unknown or empty status does not count', () => {
  assert.equal(countsAsSale('؟'), false);
  assert.equal(countsAsSale(''), false);
  assert.equal(countsAsSale(null), false);
  assert.equal(normalizeOrderStatus(undefined), null);
});

test('the three newly official statuses are canonical, not unknown', () => {
  for (const raw of ['طلب بيك أب', 'تم الاستلام في المخزن', 'استبدال او استلام طرد']) {
    assert.notEqual(normalizeOrderStatus(raw), null, raw);
  }
});

test('the newly official statuses stay out of sales totals until ruled otherwise', () => {
  // كانت مستبعدة قبل الاعتماد لأنها لم تكن تُترجم. ضمّها الآن يحرّك أرقام
  // المبيعات وRFM، وهو قرار عمر لا قرار هذا الملف.
  for (const raw of ['طلب بيك أب', 'تم الاستلام في المخزن', 'استبدال او استلام طرد']) {
    assert.equal(countsAsSale(raw), false, raw);
  }
});

test('a stored status with a hamza still resolves to the canonical label', () => {
  assert.equal(normalizeOrderStatus('استبدال أو استلام طرد'), 'exchange');
});
