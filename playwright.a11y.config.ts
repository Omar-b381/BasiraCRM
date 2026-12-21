import { defineConfig, devices } from '@playwright/test';

/**
 * إعداد فحص الإتاحة فقط. منفصل عن أي إعداد آخر حتى لا يدخل في مسار البناء
 * ولا يحتاج متصفحًا في كل تشغيل — يُشغَّل يدويًا على جهاز فيه جلسة حقيقية.
 *
 * التشغيل:
 *   npm run test:a11y
 * متغيرات البيئة:
 *   APP_URL       عنوان التطبيق (افتراضي http://localhost:5173)
 *   A11Y_EMAIL    بريد الموظف
 *   A11Y_PASSWORD كلمة المروره
 */
export default defineConfig({
  testDir: './tests/a11y',
  timeout: 60_000,
  fullyParallel: false,
  reporter: [['list']],
  use: {
    baseURL: process.env.APP_URL ?? 'http://localhost:5173',
    locale: 'ar-EG',
    viewport: { width: 1440, height: 900 },
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
  // يشغّل خادم التطوير إن لم يكن يعمل، ويعيد استخدامه إن كان يعمل
  webServer: {
    command: 'npm run dev',
    url: process.env.APP_URL ?? 'http://localhost:5173',
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
