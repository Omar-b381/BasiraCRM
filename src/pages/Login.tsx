import React, { useState } from 'react';
import { Bot, Lock, User, AlertCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuthStore } from '../store/useAuthStore';
import Button from '../components/ui/Button';

export default function Login() {
  const [username, setUsername] = useState(''); // البريد الإلكتروني لحساب Supabase Auth
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { login } = useAuthStore();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setError('الرجاء إدخال البريد الإلكتروني وكلمة المرور');
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const { data: authData, error: authErr } = await supabase.auth.signInWithPassword({
        email: username.trim(),
        password,
      });
      if (authErr || !authData.user) {
        setError('خطأ: البريد الإلكتروني أو كلمة المرور غير صحيحة');
        return;
      }
      const { data: profile, error: profileErr } = await supabase
        .from('basira_profiles')
        .select('user_id, display_name, role, is_active, permissions')
        .eq('user_id', authData.user.id)
        .maybeSingle();
      if (profileErr || !profile || !profile.is_active) {
        await supabase.auth.signOut();
        setError('الحساب غير مفعّل في النظام. راجع مدير النظام.');
        return;
      }
      const employee = {
        id: profile.user_id,
        name: profile.display_name,
        username: authData.user.email || username.trim(),
        role: profile.role, // canonical DB role, no UI remapping (viewer must not see agent actions)
        permissions: profile.permissions || [],
      };
      login(employee as any);
      // Hand the fresh Auth token to the main process immediately.
      window.electronAPI?.auth?.sessionLogin({ ...employee, accessToken: authData.session?.access_token ?? null });
    } catch (err) {
      console.error(err);
      setError('حدث خطأ في الاتصال بالخادم، يرجى التحقق من إعدادات الاتصال السحابي.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden"
      style={{ backgroundColor: 'var(--bg-sidebar)' }}
      dir="rtl"
    >
      {/* Background blobs for premium glassmorphic vibe */}
      <div className="absolute top-1/4 end-1/4 w-80 h-80 bg-indigo-600/20 rounded-full blur-[100px] animate-pulse" />
      <div className="absolute bottom-1/4 start-1/4 w-80 h-80 bg-pink-600/10 rounded-full blur-[100px] animate-pulse delay-1000" />

      <div className="w-full max-w-md glass rounded-[32px] p-8 border border-white/10 relative z-10 space-y-6 shadow-2xl">
        {/* Header / Logo */}
        <div className="text-center space-y-3">
          <div
            className="w-16 h-16 rounded-3xl flex items-center justify-center mx-auto"
            style={{
              background: 'linear-gradient(135deg, var(--primary) 0%, #8A5300 100%)',
              boxShadow: '0 8px 24px rgba(14,122,95,0.35)',
            }}
          >
            <Bot className="w-8 h-8 text-[color:var(--text-heading)]" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-[color:var(--text-heading)]">تسجيل الدخول</h1>
            <p className="text-xs text-[color:var(--text-secondary)] mt-1 font-medium">بصيرة CRM — نظام إدارة علاقات العملاء</p>
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="bg-[#F7E3E1]/40 border border-red-500/20 text-red-400 p-4 rounded-2xl flex items-center gap-3 text-xs font-semibold">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-1">
            <label htmlFor="login-101" className="text-xs text-[color:var(--text-secondary)] font-bold block mb-1">البريد الإلكتروني</label>
            <div className="relative">
              <input id="login-101"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="أدخل البريد الإلكتروني"
                className="w-full bg-[color:var(--bg-app)]/50 border border-[color:var(--border-subtle)] text-[color:var(--text-heading)] rounded-2xl px-4 py-3.5 pe-11 text-sm focus:outline-none focus:border-indigo-500 transition-all font-semibold"
              />
              <User className="absolute start-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[color:var(--text-secondary)]" />
            </div>
          </div>

          <div className="space-y-1">
            <label htmlFor="login-115" className="text-xs text-[color:var(--text-secondary)] font-bold block mb-1">كلمة المرور</label>
            <div className="relative">
              <input id="login-115"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="أدخل كلمة المرور"
                className="w-full bg-[color:var(--bg-app)]/50 border border-[color:var(--border-subtle)] text-[color:var(--text-heading)] rounded-2xl px-4 py-3.5 pe-11 text-sm focus:outline-none focus:border-indigo-500 transition-all font-semibold"
              />
              <Lock className="absolute start-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[color:var(--text-secondary)]" />
            </div>
          </div>

          <Button
            type="submit"
            isLoading={isLoading}
            className="w-full py-3.5 rounded-2xl font-bold text-sm mt-2"
            style={{
              background: 'linear-gradient(135deg, var(--primary) 0%, #8A5300 100%)',
              color: '#FFFFFF',
              boxShadow: '0 4px 16px rgba(14,122,95,0.30)',
            }}
          >
            دخول النظام
          </Button>
        </form>

        <div className="text-center">
          <p className="text-xs text-[color:var(--text-muted)] font-semibold text-center">
            إذا لم يكن لديك حساب، يرجى مراجعة مدير النظام لإضافة حسابك وصلاحياتك.
          </p>
        </div>
      </div>
    </div>
  );
}
