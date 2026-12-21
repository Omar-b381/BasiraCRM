# استخدام الكيت في Google Antigravity

الكيت مصدره واحد (`.claude/`) وبيتولد منه صيغة كل أداة. نسخة
Antigravity جاهزة في الريبو: `.agents/` + `GEMINI.md`، والدستور نفسه
`AGENTS.md` اللي Antigravity بيقراه أصلًا كقواعد دائمة.

## إيه اللي هتلاقيه

| في Antigravity | مكانه | أصله في الكيت |
|---|---|---|
| الدستور والبوابات البشرية | `AGENTS.md` | نفسه، من غير تغيير |
| ملاحظات خاصة بـAntigravity | `GEMINI.md` | متولد |
| 14 وكيل متخصص | `.agents/agents/*.md` | `.claude/agents/` |
| 34 مهارة | `.agents/skills/<name>/SKILL.md` | `.claude/skills/` |
| أوامر `/` ‏(workflows) | `.agents/workflows/*.md` | `.claude/commands/` |
| قواعد playbooks | `.agents/rules/*.md` ‏(model_decision) | `docs/playbooks/` |

## الاستخدام

1. افتح مجلد المشروع اللي فيه الكيت في Antigravity. هيقرأ `AGENTS.md`
   و`GEMINI.md` ويكتشف `.agents/` لوحده.
2. أول خطوة إلزامية زي كل الأدوات: شغّل workflow الـ`/onboard` عشان
   `PROJECT.md` يتملي بحقائق موثقة قبل أي شغل.
3. الأوامر بتتنادى بـ`/` زي `/validate` و`/new-feature` و`/review`،
   واكتب طلبك بعد اسم الأمر.
4. الوكلاء والمهارات بيشتغلوا حسب وصفهم؛ البوابات البشرية في
   `AGENTS.md` فوق أي مهارة أو workflow.

## التحديث والمزامنة

ما تعدّلش ملفات `.agents/` أو `GEMINI.md` بإيدك — دي متولدة. عدّل
المصدر في `.claude/` أو `docs/playbooks/` وبعدين:

```bash
python3 scripts/sync-antigravity.py          # إعادة توليد
python3 scripts/sync-antigravity.py --check  # فحص انحراف
```

نفس الفكرة لـCopilot: `python3 scripts/sync-copilot.py`.

## ملاحظات

- Antigravity بيعتبر الـworkflows قديمة لصالح الـskills، بس لسه
  شغالة كأوامر `/`؛ خليتها للتوافق مع أوامر الكيت.
- حدود Antigravity: ملف القاعدة الواحد لحد ~24KB، و`AGENTS.md`
  الحالي ~15KB فداخل الحد. قواعد الـplaybooks خفيفة (مؤشر للملف
  الأصلي) عشان ما تاكلش ميزانية التوكنات الدائمة.
- النسخة دي متولدة ومفحوصة آليًا (مزامنة + تثبيت)، بس لسه ما اتجربتش
  جوه Antigravity نفسه على جهازك — أول تشغيل هو التحقق الحقيقي،
  ولو مسار اكتشاف اختلف في نسختك بلغنا نضبط المولد.
