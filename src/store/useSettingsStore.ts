import { create } from 'zustand';
import type { AppSettings, ConnectionTestResult, Employee } from '../types/settings.types';
import { updateSupabaseClient, supabase } from '../lib/supabase';

interface SettingsState {
  settings: AppSettings;
  isLoading: boolean;
  saveStatus: 'idle' | 'saving' | 'success' | 'failed';
  errorMessage: string | null;
  fetchSettings: () => Promise<void>;
  saveSettings: (settings: AppSettings) => Promise<boolean>;
  testSupabase: (config: AppSettings['supabase']) => Promise<ConnectionTestResult>;
  testTwilio: (config: AppSettings['twilio']) => Promise<ConnectionTestResult>;
  testMeta: (config: AppSettings['meta']) => Promise<ConnectionTestResult>;
  testWebhook: () => Promise<ConnectionTestResult>;
}

const defaultSettings: AppSettings = {
  supabase: { url: '', anonKey: '' },
  twilio: { accountSid: '', authToken: '', whatsappNumber: '' },
  meta: { accessToken: '', phoneNumberId: '', whatsappNumber: '', verifyToken: '' },
  activeProvider: 'twilio',
  webhook: { port: 3001, secret: '', enabled: false },
  printSettings: {
    companyName: '',
    companyPhone: '',
    companyAddress: '',
    companyLogo: '',
    taxNumber: '',
    termsText: 'نشكركم لثقتكم في منتجاتنا 🌸',
    paperSize: 'A4',
    showLogo: true
  }
};

export const useSettingsStore = create<SettingsState>((set) => ({
  settings: defaultSettings,
  isLoading: false,
  saveStatus: 'idle',
  errorMessage: null,

  fetchSettings: async () => {
    set({ isLoading: true });
    try {
      const s = await window.electronAPI.settings.get();
      if (s) {
        if (s.supabase?.url && s.supabase?.anonKey) {
          updateSupabaseClient(s.supabase.url, s.supabase.anonKey);
        }

        // Employees = Supabase Auth profiles (no passwords in app tables, no seeding).
        let dbEmployees: Employee[] = [];
        if (s.supabase?.url && s.supabase?.anonKey && s.supabase.anonKey !== 'placeholder') {
          try {
            const { data: sessionData } = await supabase.auth.getSession();
            if (sessionData.session) {
              const { data, error } = await supabase
                .from('basira_profiles')
                .select('user_id, display_name, role, is_active, permissions')
                .order('created_at', { ascending: true });
              if (!error && data) {
                dbEmployees = data.map((e: any) => ({
                  id: e.user_id,
                  name: e.display_name,
                  username: '',
                  role: e.role === 'manager' ? 'supervisor' : e.role === 'viewer' ? 'agent' : e.role,
                  permissions: e.permissions || [],
                }));
              }
            }
          } catch (e) {
            console.error('Failed to load employee profiles from Supabase:', e);
          }
        }

        const mergedSettings = {
          ...s,
          employees: dbEmployees.length > 0 ? dbEmployees : (s.employees || [])
        };

        set({ settings: mergedSettings, isLoading: false });
      } else {
        set({ isLoading: false });
      }
    } catch (err) {
      set({ errorMessage: 'فشل تحميل الإعدادات', isLoading: false });
    }
  },

  saveSettings: async (settings) => {
    set({ saveStatus: 'saving' });
    try {
      const res = await window.electronAPI.settings.save(settings);
      if (res.success) {
        set({ settings, saveStatus: 'success' });
        if (settings.supabase?.url && settings.supabase?.anonKey) {
          updateSupabaseClient(settings.supabase.url, settings.supabase.anonKey);
        }
        setTimeout(() => set({ saveStatus: 'idle' }), 3000);
        return true;
      } else {
        set({ saveStatus: 'failed', errorMessage: res.error || 'فشل الحفظ' });
        return false;
      }
    } catch (err) {
      set({ saveStatus: 'failed', errorMessage: 'خطأ غير متوقع أثناء الحفظ' });
      return false;
    }
  },

  testSupabase: async (config) => {
    return window.electronAPI.testConnection.supabase(config);
  },

  testTwilio: async (config) => {
    return window.electronAPI.testConnection.twilio(config);
  },

  testMeta: async (config) => {
    return window.electronAPI.testConnection.meta(config);
  },

  testWebhook: async () => {
    return window.electronAPI.testConnection.webhook();
  },
}));
