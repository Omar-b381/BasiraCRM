#!/usr/bin/env node
/**
 * يفشل إذا استُخدم صنف لون من لوحة Tailwind بدرجة غير معرّفة في tailwind.config.js.
 *
 * السبب: هذا المشروع يعيد تعريف كل درجة في اللوحة (slate/gray/indigo/...)
 * بقيم المشروع، وأي درجة غير معرّفة لا تُولّد CSS ولا ترسم شيئًا — فيظهر
 * العنصر بلا خلفية أو بلا حدود دون أي خطأ في البناء أو في TypeScript.
 *
 * الطريقة: نبني CSS فعليًا بـTailwind ثم نتأكد أن كل صنف لون مكتوب في src
 * موجود في الناتج. الصنف الغائب = درجة غير معرّفة.
 *
 * الاستخدام: npm run lint:colors
 */
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = process.cwd();
const SRC = join(ROOT, 'src');
const OUT = join(ROOT, 'node_modules', '.cache', 'color-lint.css');

const PALETTE =
  'slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose';
const UTILITY =
  'bg|text|border|ring|ring-offset|divide|from|via|to|fill|stroke|outline|decoration|accent|caret|shadow|placeholder';
// صنف لون من اللوحة: بادئة + اسم لوحة + درجة رقمية، مثل bg-indigo-550
const COLOR_CLASS = new RegExp(`^(?:[a-z-]+:)*(?:${UTILITY})-(?:${PALETTE})-(\\d{2,3})(?:\\/\\d{1,3})?$`);

function walk(dir, files = []) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) walk(full, files);
    else if (/\.(tsx?|jsx?|html)$/.test(entry)) files.push(full);
  }
  return files;
}

// نبني CSS من المصدر الحالي
execFileSync(
  process.execPath,
  [join(ROOT, 'node_modules/tailwindcss/lib/cli.js'), '-i', 'src/index.css', '-o', OUT],
  { cwd: ROOT, stdio: 'ignore' },
);
const css = readFileSync(OUT, 'utf8');

const misses = new Map();
for (const file of walk(SRC)) {
  const text = readFileSync(file, 'utf8');
  text.split('\n').forEach((line, index) => {
    for (const raw of line.match(/[A-Za-z0-9:_-]+/g) ?? []) {
      const match = COLOR_CLASS.exec(raw);
      if (!match) continue;
      // في CSS يظهر الصنف مهرّبًا مع بادئته (focus\:bg-indigo-500)، لذا نبحث
      // عن الجزء الأخير بعد آخر نقطتين، وبعد إزالة الشرطة المائلة للشفافية.
      const base = raw.split('/')[0].split(':').pop();
      if (css.includes(base)) continue;
      const key = `${relative(ROOT, file)}:${index + 1}`;
      if (!misses.has(key)) misses.set(key, []);
      misses.get(key).push(raw);
    }
  });
}

if (misses.size === 0) {
  console.log('✓ كل أصناف الألوان المستخدمة معرّفة في tailwind.config.js');
  process.exit(0);
}

console.error('✗ أصناف لون بدرجات غير معرّفة (لا تُولّد CSS ولا ترسم شيئًا):\n');
let total = 0;
for (const [where, classes] of [...misses].sort()) {
  const unique = [...new Set(classes)];
  total += unique.length;
  console.error(`  ${where}  ${unique.join(', ')}`);
}
console.error(`\n${total} صنفًا في ${misses.size} موضعًا.`);
process.exit(1);
