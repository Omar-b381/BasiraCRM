#!/usr/bin/env node
/**
 * فحص إتاحة ثابت على الكود — يمسك الأخطاء الميكانيكية المتكررة قبل المراجعة:
 *
 *  1. عنصر قابل للنقر وليس زرًا (onClick على div/span بلا role ولا لوحة مفاتيح)
 *  2. <img> بلا alt
 *  3. زر أيقونة فقط بلا اسم مقروء (aria-label أو نص)
 *  4. <input>/<select>/<textarea> بلا label ولا aria-label ولا aria-labelledby
 *  5. focus:outline-none بلا بديل مرئي
 *
 * ليس بديلًا عن axe على الصفحات المرسومة — هذا يمسك ما يُرى في الكود فقط.
 * الاستخدام: npm run lint:a11y
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = process.cwd();
const SRC = join(ROOT, 'src');

function walk(dir, files = []) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) walk(full, files);
    else if (/\.tsx$/.test(entry)) files.push(full);
  }
  return files;
}

const findings = [];
// موضع بداية السطر الحالي داخل نص الملف
function lineStart(text, index) {
  return text.lastIndexOf('\n', text.split('\n').slice(0, index).join('\n').length) + 1;
}
const add = (file, line, rule, detail) =>
  findings.push({ file: relative(ROOT, file), line, rule, detail });

for (const file of walk(SRC)) {
  const text = readFileSync(file, 'utf8');
  const lines = text.split('\n');

  lines.forEach((line, index) => {
    const n = index + 1;

    // 1. onClick على عنصر غير تفاعلي
    if (/onClick=/.test(line) && /<(div|span|li|td|tr)\b/.test(line) && !/aria-hidden="true"/.test(line)) {
      const window = lines.slice(index, index + 8).join('\n');
      const hasRole = /role="(button|link|menuitem|option|tab|switch|checkbox)"/.test(window);
      const hasKey = /onKeyDown=|onKeyUp=|onKeyPress=/.test(window);
      if (!hasRole || !hasKey) {
        add(file, n, 'click-without-keyboard', 'عنصر غير تفاعلي عليه onClick بلا role و/أو بلا معالج لوحة مفاتيح');
      }
    }

    // 2. img بلا alt
    if (/<img\b/.test(line)) {
      const window = lines.slice(index, index + 6).join('\n');
      if (!/\balt=/.test(window)) add(file, n, 'img-without-alt', '<img> بلا alt');
    }

    // 3. زر أيقونة فقط بلا اسم مقروء
    //    يُقرأ الزر كاملًا حتى </button>، مع تجاهل مكوّنات الأيقونات: أي حرف
    //    أو رمز تعبيري متبقٍّ يعني أن للزر اسمًا، وكذلك children و{...props}
    //    في المكوّنات العامة، و<span className="sr-only">.
    if (/<button\b/.test(line)) {
      const startIdx = text.indexOf('<button', lineStart(text, index));
      const closeIdx = text.indexOf('</button>', startIdx);
      const body = closeIdx === -1 ? '' : text.slice(startIdx, closeIdx + 9);
      const attrs = body.slice(0, body.indexOf('>') + 1);
      const children = body
        .slice(body.indexOf('>') + 1, body.length - 9)
        .replace(/<[A-Z][\w.]*[^>]*?\/>/g, '')      // أيقونات مكوّنات
        .replace(/<span[^>]*sr-only[^>]*>[\s\S]*?<\/span>/g, 'نص')
        .replace(/\{\s*\.\.\.\w+\s*\}/g, 'props')  // {...props}
        .replace(/\{\s*children\s*\}/g, 'children')
        .replace(/\{[\s\S]*?\}/g, 'x');            // تعبيرات أخرى: نفترض وجود نص
      const named =
        /aria-label=|aria-labelledby=|title=/.test(attrs) ||
        /[A-Za-z\u0600-\u06FF\u{1F300}-\u{1FAFF}]/u.test(children);
      if (!named) add(file, n, 'button-without-name', 'زر بلا اسم مقروء');
    }

    // 4. حقل بلا تسمية
    if (/<(input|select|textarea)\b/.test(line)) {
      const window = lines.slice(index, index + 10).join('\n');
      // <label> مجرّد وجوده ليس تسمية: يجب أن يقترن بالحقل عبر htmlFor أو أن
      // يغلّفه. الحقل الذي يسبقه <label> بلا htmlFor يبقى بلا اسم مقروء.
      const near = lines.slice(Math.max(0, index - 6), index + 1).join('\n');
      const labelAt = near.lastIndexOf('<label');
      // تسمية مغلَّفة: <label> قبل الحقل ولم يُغلق قبل وصولنا إليه
      const wrapped = labelAt !== -1 && near.slice(labelAt).indexOf('</label>') === -1;
      const labelled =
        /aria-label=|aria-labelledby=|\bid=/.test(window) || /htmlFor=/.test(near) || wrapped;
      if (!labelled && !/type="(hidden|submit|button)"/.test(window)) {
        add(file, n, 'field-without-label', 'حقل بلا label ولا aria-label');
      }
    }

    // 5. إزالة حلقة التركيز بلا بديل
    //    focus:outline-none مقبول إذا صحبه أي مؤشر مرئي (حد/حلقة/خلفية)،
    //    وإلا فالحلقة العامة في index.css هي البديل، لكن الحالة بلا أي
    //    مؤشر محلي تبقى ملاحظة لأنها تعتمد على القاعدة العامة وحدها.
    if (/focus:outline-none/.test(line)) {
      const window = lines.slice(index, index + 6).join('\n');
      const hasLocal =
        /focus:border-|focus-visible:|focus:ring|focus:bg-|focus-within:/.test(window);
      if (!hasLocal) add(file, n, 'focus-ring-removed', 'إزالة حلقة التركيز بلا مؤشر محلي');
    }
  });
}

const byRule = new Map();
for (const f of findings) byRule.set(f.rule, (byRule.get(f.rule) ?? 0) + 1);

if (findings.length === 0) {
  console.log('✓ لا ملاحظات إتاحة في الكود');
  process.exit(0);
}

for (const [rule, count] of [...byRule].sort((a, b) => b[1] - a[1])) {
  console.log(`\n${rule}  (${count})`);
  for (const f of findings.filter(x => x.rule === rule).slice(0, 60)) {
    console.log(`  ${f.file}:${f.line}  ${f.detail}`);
  }
  const shown = Math.min(12, count);
  if (count > shown) console.log(`  … و${count - shown} موضعًا آخر`);
}
console.log(`\nالإجمالي: ${findings.length} ملاحظة في ${new Set(findings.map(f => f.file)).size} ملفًا.`);

// افتراضيًا يطبع فقط (خط أساس معروف) — يوقف البناء عند تمرير --strict
if (process.argv.includes('--strict')) process.exit(1);
process.exit(0);
