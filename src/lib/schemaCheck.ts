// Client-side schema check for Basira CRM.
// The client app holds ONLY the project URL + publishable/anon key.
// It never runs DDL and never holds service_role / PAT / DB password.
import type { SupabaseClient } from '@supabase/supabase-js';

export const EXPECTED_SCHEMA_VERSION = 6;

export type SchemaState =
  | { status: 'ready'; version: number }
  | { status: 'not-provisioned'; message: string }
  | { status: 'outdated'; version: number; message: string }
  | { status: 'unreachable'; message: string };

export async function checkSchema(supabase: SupabaseClient): Promise<SchemaState> {
  const { data, error } = await supabase
    .from('basira_app_meta')
    .select('schema_version')
    .eq('id', 1)
    .maybeSingle();

  if (error) {
    // Missing table / no grant => Omar has not provisioned this project yet.
    if (/does not exist|schema cache|permission denied/i.test(error.message)) {
      return {
        status: 'not-provisioned',
        message: 'المشروع لسه ما اتجهزش. تواصل مع مسؤول النظام لإتمام التجهيز الأول.',
      };
    }
    return { status: 'unreachable', message: 'مش قادر أوصل لقاعدة البيانات. اتأكد من الرابط والمفتاح والاتصال.' };
  }
  if (!data) {
    return {
      status: 'not-provisioned',
      message: 'المشروع لسه ما اتجهزش. تواصل مع مسؤول النظام لإتمام التجهيز الأول.',
    };
  }
  if (data.schema_version < EXPECTED_SCHEMA_VERSION) {
    return {
      status: 'outdated',
      version: data.schema_version,
      message: 'إصدار قاعدة البيانات أقدم من إصدار التطبيق. محتاج تحديث من مسؤول النظام.',
    };
  }
  return { status: 'ready', version: data.schema_version };
}
