// فحص محلي بديل مؤقت لحد ما GitHub Actions ترجع للحساب — يعمل على ويندوز ولينكس
import { spawnSync } from 'node:child_process';
const steps = [
  ['npm', ['run', 'typecheck']],
  ['npm', ['run', 'lint:colors']],
  ['npm', ['run', 'lint:a11y', '--', '--strict']],
  ['npm', ['test']],
  ['npx', ['vite', 'build']],
];
for (const [cmd, args] of steps) {
  console.log(`\n▶ ${cmd} ${args.join(' ')}`);
  const r = spawnSync(cmd, args, { stdio: 'inherit', shell: process.platform === 'win32' });
  if (r.status !== 0) { console.error('❌ وقف الفحص عند الخطوة دي'); process.exit(r.status ?? 1); }
}
console.log('\n✅ كل الفحوصات عدّت');
