import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/**
 * فحص axe على كل مسار داخل التطبيق، بجلسة حقيقية.
 *
 * لا يعمل هذا الملف في بيئة بلا متصفح أو بلا بيانات دخول، ولهذا هو خارج
 * مسار npm run check. شغّله محليًا:
 *   A11Y_EMAIL=... A11Y_PASSWORD=... npm run test:a11y
 *
 * كل مسار يُفحص بقواعد WCAG 2.1 AA و2.2 AA. الفشل يطبع العقدة والسبب
 * والمحدد، حتى يكون الإصلاح واضحًا بلا تخمين.
 */

const ROUTES: Array<{ path: string; label: string }> = [
  { path: '/', label: 'لوحة التحكم' },
  { path: '/contacts', label: 'جهات الاتصال' },
  { path: '/whatsapp', label: 'محادثات واتساب' },
  { path: '/campaigns', label: 'الحملات التسويقية' },
  { path: '/rfm', label: 'تحليل العملاء RFM' },
  { path: '/invoices', label: 'الفواتير' },
  { path: '/shipping-export', label: 'تصدير الشحن' },
  { path: '/order-tracking', label: 'متابعة الشحنات' },
  { path: '/tasks', label: 'المهام' },
  { path: '/supplies', label: 'التوريدات' },
  { path: '/settings', label: 'الإعدادات' },
];

const email = process.env.A11Y_EMAIL;
const password = process.env.A11Y_PASSWORD;

async function login(page: Page) {
  await page.goto('/');
  await page.getByPlaceholder('أدخل البريد الإلكتروني').fill(email!);
  await page.getByPlaceholder('أدخل كلمة المرور').fill(password!);
  await page.getByRole('button', { name: /تسجيل الدخول|دخول/ }).click();
  // ننتظر خروج الشاشة من نموذج الدخول بدل انتظار مدة ثابتة
  await expect(page.getByPlaceholder('أدخل كلمة المرور')).toHaveCount(0, { timeout: 30_000 });
}

test.beforeAll(() => {
  if (!email || !password) {
    throw new Error('A11Y_EMAIL وA11Y_PASSWORD مطلوبان لتشغيل فحص الإتاحة.');
  }
});

test.beforeEach(async ({ page }) => {
  await login(page);
});

for (const route of ROUTES) {
  test(`axe: ${route.label} (${route.path})`, async ({ page }) => {
    await page.goto(route.path);
    // ننتظر استقرار الشبكة والرسم قبل الفحص، وإلا فُحص هيكل عظمي
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(400);

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();

    const summary = results.violations.map((v) => ({
      id: v.id,
      impact: v.impact,
      help: v.help,
      nodes: v.nodes.slice(0, 5).map((n) => ({
        target: n.target.join(' '),
        summary: n.failureSummary,
      })),
    }));

    expect(summary, `انتهاكات axe في ${route.label}`).toEqual([]);
  });
}

test('axe: قائمة التنقل على شاشة صغيرة', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.getByRole('button', { name: 'فتح القائمة' }).click();
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(results.violations.map((v) => v.id)).toEqual([]);
});
