# Sources & Licenses — ملف البحث والتراخيص

> **موقف هذا الكيت:** كل نصوص الكيت **أصلية** كُتبت لهذا المشروع. المصادر أدناه **مراجع إلهام وتحقق**، لا نصوص منسوخة. لا يُنسخ نص حرفي من مصدر غير مرخّص أو CC-BY-SA أو غير مؤكد الترخيص. ما لم يُتحقق حيًا وقت الكتابة موسوم **UNVERIFIED** ويجب التحقق منه من رابطه الرسمي قبل الاعتماد عليه. **ترخيص هذا الكيت: PolyForm Noncommercial 1.0.0** (انظر ملف LICENSE) — استخدام وتعديل وتوزيع غير تجاري، والاستخدام التجاري بترخيص منفصل من عمر بدر.
>
> قاعدة الأرقام: لا أسعار ولا نجوم ولا مقاييس سوق كحقائق محفوظة؛ أي رقم مستقبلي يجب أن يُصاغ كملاحظة مؤرخة بمصدرها أو يُحذف.

## 1) مراجع الوكلاء والتنسيق Agent-Kit / Orchestration

| Category | Source | License | Adopt / Adapt / Reject | Mapping into this kit |
|---|---|---|---|---|
| Orchestration | obra/superpowers — https://github.com/obra/superpowers | UNVERIFIED (تحقق من مستودعه) | Adapt: فكرة مهارات/مراحل منضبطة فقط | pipeline-lite-vs-full، بوابات ومراجعة مستقلة |
| Subagents docs | Anthropic Claude Code subagents — https://docs.anthropic.com/en/docs/claude-code/sub-agents | وثائق منتج؛ لا نسخ نص | Adapt: فصل أدوار الوكلاء | Core-5 + on-demand، فصل المؤلف عن المراجع |
| Convention | AGENTS.md — https://agents.md/ | UNVERIFIED | Adopt: ملف تعليمات وكيل في جذر المشروع | AGENTS.md كدستور + PROJECT.md للحقائق |

## 2) قوالب SaaS جاهزة Boilerplates

| Category | Source | License | Adopt / Adapt / Reject | Mapping into this kit |
|---|---|---|---|---|
| Boilerplate | MakerKit Lite — https://github.com/makerkit/next-supabase-saas-kit-lite | UNVERIFIED | Adapt/دراسة بنية فقط؛ لا نسخ كود دون تحقق ترخيص | تصور وحدات SaaS و tenancy وبوابات |
| Official template | Vercel with-supabase — https://vercel.com/templates/next.js/supabase | UNVERIFIED (تحقق من قالب/مستودع) | Adapt: نقطة بدء رسمية للمكدّس | stack-next-supabase-vercel |
| Archived example | supabase-community/nextjs-subscription-payments — https://github.com/supabase-community/nextjs-subscription-payments | UNVERIFIED؛ **archived** — لا يُعتمد كأساس حي | Reject كأساس؛ دراسة تاريخية فقط | تنبيه billing: ابنِ adapter وحالاتك بنفسك |

## 3) مراجع التصميم Design

| Category | Source | License | Adopt / Adapt / Reject | Mapping into this kit |
|---|---|---|---|---|
| Design critique | impeccable — https://github.com/pbakaus/impeccable | UNVERIFIED | Adapt: روح النقد البصري الصارم | design-anti-ai: rubric و instant-fail |
| Design taste | taste-skill — https://github.com/Leonxlnx/taste-skill | UNVERIFIED | Adapt: حساسية ضد القوالب العامة | named AI-default clusters |
| UI skills registry | ibelick/ui-skills — https://github.com/ibelick/ui-skills | UNVERIFIED | Adapt: مهارات واجهة قابلة للاختيار | اختيار مهارة تصميم حسب المهمة |
| Owned components | shadcn/ui — https://ui.shadcn.com/ | UNVERIFIED (تحقق من مستودعه) | Adopt النمط: مكوّنات تنسخها وتملكها | component stack في design-anti-ai |
| Primitives | Radix Primitives — https://www.radix-ui.com/primitives | UNVERIFIED | Adopt كخيار طبقة واحدة | Radix أو Base UI، لا الاثنان |
| Primitives | Base UI — https://base-ui.com/ | UNVERIFIED | Adopt كخيار بديل | نفس قاعدة الطبقة الواحدة |
| CSS utilities | Tailwind CSS — https://tailwindcss.com/ | UNVERIFIED (تحقق من مستودعه) | Adopt: logical utilities | ms/me/ps/pe/start/end و RTL |

## 4) مراجع هندسية Engineering

| Category | Source | License | Adopt / Adapt / Reject | Mapping into this kit |
|---|---|---|---|---|
| Security standard | OWASP ASVS — https://owasp.org/www-project-application-security-verification-standard/ | UNVERIFIED (راجع صفحة المشروع؛ لا نسخ بنود حرفيًا) | Adapt: قائمة تحقق أمنية | tenancy-rls، webhooks، enforcement-ci |
| Reliability | Google SRE — https://sre.google/books/ | كتب/مواد بتراخيصها؛ لا نسخ | Adapt: SLO/error budget | enforcement-ci |
| Delivery metrics | DORA — https://dora.dev/ | مواد بحثية؛ لا نسخ | Adapt: خمسة مقاييس قياسًا لا أهداف | enforcement-ci مع تحذير gaming |
| Changelog | Keep a Changelog — https://keepachangelog.com/ | UNVERIFIED | Adapt: صيغة سجل تغييرات مقروء | Definition of Done وتوثيق |
| Decisions | ADR practice — https://adr.github.io/ | UNVERIFIED | Adopt: سجل قرار معماري قصير | tenancy/billing/stack قرارات موثقة |
| Specs | OpenSpec-style delta specs — https://github.com/Fission-AI/OpenSpec | UNVERIFIED | Adapt: مواصفات تغيير دلتا | pipeline: spec قبل build |

## 5) مهارات محلية في مساحة عمل عمر Local Skills

هذه مهارات موجودة أصلًا في بيئة عمر؛ تُستخدم كأدوات عمل، ولا تُنسخ نصوصها إلى الكيت. وجودها/حالتها الحية **UNVERIFIED** هنا ما لم تُفحص وقت الاستخدام:

| Local skill | Mapping into this kit |
|---|---|
| superpowers | انضباط المراحل والمهارات في pipeline |
| impeccable | نقد تصميم صارم في design-anti-ai |
| ibelick (ui-skills) | اختيار مهارات واجهة للمهمة |
| taste | حساسية ضد مظهر AI العام |
| ux-ui | مراجعة تجربة/واجهة عند الحاجة (on-demand) |
| ui-skills | مكتبة مهارات تصميم قابلة للاستدعاء |
| design-inspiration | إلهام بصري قبل brief، لا نسخ هوية |
| brand-design-constraints-first | قفل قيود الهوية والمرجع المحبوب قبل أول نسخة تصميم |

## 6) قواعد الاستخدام

1. قبل تبنّي أي مصدر كوديًا: تحقق من ترخيصه الحالي في مستودعه الرسمي وسجّل التاريخ في `PROJECT.md`.
2. CC-BY-SA أو ترخيص مجهول = إلهام مفاهيمي فقط، لا نسخ نص أو كود.
3. الوثائق الرسمية (Next.js/Supabase/Vercel/Stripe/Paymob) مرجع تحقق حي؛ الروابط في كل playbook.
4. أي ادعاء قانوني/ضريبي/سعري بلا مصدر رسمي مؤرخ يبقى **UNVERIFIED — unverified-to-confirm**.
5. ترخيص الكيت نفسه: **PolyForm Noncommercial 1.0.0** منذ 2026-12-19.

## 7) Skills مدمجة فعليًا (v2.2.0 — 2026-12-19)

منذ v2.2.0 الكيت بيضم 26 skill منسوخة فعليًا في `.claude/skills/` (superpowers،
Cloudflare security-audit، anti-slop، مراجع ux-a11y-rtl، Paperclip para-memory-files)،
كلها MIT. المرجع الملزم للمصادر والـcommits المثبتة والتعديلات هو
`THIRD_PARTY_NOTICES.md` في جذر الكيت، ونصوص التراخيص في `THIRD_PARTY/licenses/`.
قبل أي تحديث من upstream: راجع التغييرات والترخيص الحالي، وحدّث الـcommit المثبت.
