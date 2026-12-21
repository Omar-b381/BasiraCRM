// Holds the renderer's Supabase Auth access token in the main process only.
// Main-process Supabase clients use it so RLS sees the signed-in employee,
// never a shared secret and never service_role.
let sessionToken: string | null = null;
export function setSessionToken(token: string | null) { sessionToken = token; }
export function getSessionToken(): string | null { return sessionToken; }
