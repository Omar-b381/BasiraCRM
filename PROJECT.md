# PROJECT.md — BasiraCRM

- Product: Arabic CRM for Egyptian online brands/SMBs (Electron + React 18 + Vite 5 + TypeScript + Tailwind), delivered per client.
- Data: one Supabase project per client, provisioned once by Omar with `tools/provisioning/` (PAT from temporary env var, idempotent migrations in `supabase/migrations/`, schema-version tracking). Client app holds only project URL + publishable/anon key; it never runs DDL and never holds service_role/PAT/DB password.
- Security: RLS + GRANTs ship together; anon has no table access except reading `basira_app_meta.schema_version`; authenticated access is role-based via `basira_profiles` (admin/manager/agent/viewer); sensitive tables admin-only. No shared-secret headers. No default credentials — first admin is created during provisioning.
- Commands: `npm run typecheck`, `npm run test:provision`, `npm run provision:dry-run`, `npx vite build` (full `npm run build` also packages Electron).
- Known phase gap (21 Dec 2026): app login still uses the legacy `system_employees` flow; converting login to Supabase Auth and dropping the legacy password column must land before client delivery on the new RLS. See `docs/audit-2026-12-21-ar.md`.
- Human gates: no push/merge/deploy/live migration without Omar's explicit approval. The shipments Excel in the repo root awaits Omar's decision on removal from repo + history; do not open or delete it without his word.

## UI rebuild (approved 21 Dec 2026)
- Direction: «البوليصة» (stamp blue #2447A8, ground #F4F6F7, ink #18212B,
  collected #0E7050, waiting #8A5300, returned #B02A25). Font stays Cairo.
- Renderer rebuilt screen by screen; Electron IPC + Supabase + migrations kept.
- Phase 0 done: canonical orderStatus, RFM/sales exclusions, pagination, roles.
- Phase 2 started: palette tokens + StatusJourney component.
- Ambiguous statuses pending Omar's decision: طلب بيك أب، تم الاستلام في المخزن،
  استبدال او استلام طرد (excluded from sales until decided).
