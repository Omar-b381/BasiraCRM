import React, { useEffect } from 'react';
import { Search, Eye } from 'lucide-react';
import { useContactsStore } from '../store/useContactsStore';
import { useNavigate } from 'react-router-dom';
import Badge from '../components/ui/Badge';
import Input from '../components/ui/Input';

export default function Contacts() {
  const {
    contacts,
    isLoading,
    searchQuery,
    setSearchQuery,
    fetchContacts
  } = useContactsStore();

  const navigate = useNavigate();

  useEffect(() => {
    fetchContacts();
  }, []);

  const handleOpenDetails = (customerId: string) => {
    navigate(`/customers/${customerId}`);
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6 pb-16">
      {/* الهيدر وبحث */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-[color:var(--text-heading)]">إدارة جهات الاتصال والعملاء</h1>
          <p className="text-[color:var(--text-secondary)] mt-1 text-xs font-semibold">استعراض وتفقد سجلات العملاء المسجلين، فواتير الشراء وعناوين الشحن</p>
        </div>

        {/* شريط البحث */}
        <div className="w-full md:w-80 relative">
          <Input
            placeholder="البحث بالاسم أو رقم الهاتف..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pe-10"
          />
          <Search className="w-4 h-4 text-[color:var(--text-muted)] absolute start-3.5 top-1/2 -translate-y-1/2" />
        </div>
      </div>

      {/* جدول العملاء */}
      <div className="glass rounded-3xl overflow-hidden">
        {isLoading && contacts.length === 0 ? (
          <div className="py-20 text-center text-[color:var(--text-muted)] text-xs font-semibold">جارٍ تحميل بيانات العملاء...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-end border-collapse">
              <thead>
                <tr className="border-b border-[color:var(--border-subtle)]/60 text-xs text-[color:var(--text-secondary)] font-semibold bg-[color:var(--bg-card)]/10">
                  <th className="py-4 pe-6">العميل</th>
                  <th className="py-4">رقم الهاتف الأساسى</th>
                  <th className="py-4">رقم الهاتف الاحتياطى</th>
                  <th className="py-4">العنوان المسجل</th>
                  <th className="py-4">تاريخ التسجيل</th>
                  <th className="py-4 ps-6 text-center">تفاصيل</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800/40 text-xs text-[color:var(--text-secondary)]">
                {contacts.map((c) => (
                  <tr key={c.id} className="hover:bg-[color:var(--bg-card)]/10 transition-all">
                    <td className="py-4 pe-6 font-bold text-[color:var(--text-heading)]">
                      {c.name}
                    </td>
                    <td className="py-4 font-semibold text-[color:var(--text-heading)]">{c.phone}</td>
                    <td className="py-4 text-[color:var(--text-secondary)]">{c.customer_phone_2 || '-'}</td>
                    <td className="py-4 text-[color:var(--text-secondary)] max-w-xs truncate">{c.address || '-'}</td>
                    <td className="py-4 text-[color:var(--text-muted)]">
                      {new Date(c.createdAt).toLocaleDateString('ar-EG')}
                    </td>
                    <td className="py-4 ps-6 text-center">
                      <button
                        onClick={() => handleOpenDetails(c.id)}
                        className="p-2 bg-indigo-600/10 hover:bg-indigo-600 text-indigo-400 hover:text-white rounded-xl transition-all inline-flex items-center gap-1.5 active:scale-95"
                      >
                        <Eye className="w-4 h-4" />
                        مشاهدة
                      </button>
                    </td>
                  </tr>
                ))}
                {contacts.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-[color:var(--text-muted)]">
                      لا يوجد أي عملاء يطابقون بحثك
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>



    </div>
  );
}
