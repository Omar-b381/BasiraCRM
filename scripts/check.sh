#!/usr/bin/env bash
# فحص محلي بديل مؤقت لحد ما GitHub Actions ترجع للحساب
set -e
npm run typecheck
npm test
npx vite build
echo "✅ كل الفحوصات عدّت"
