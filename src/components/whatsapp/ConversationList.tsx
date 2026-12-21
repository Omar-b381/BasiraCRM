import React, { useState } from 'react';
import { Search, User, Plus, Trash2 } from 'lucide-react';
import type { Conversation } from '../../types/message.types';
import Input from '../ui/Input';

interface ConversationListProps {
  conversations: Conversation[];
  activeConversation: Conversation | null;
  onSelect: (conv: Conversation) => void;
  onNewChat: () => void;
  onDeleteConversation?: (conv: Conversation) => void;
  isLoading?: boolean;
}

export default function ConversationList({
  conversations,
  activeConversation,
  onSelect,
  onNewChat,
  onDeleteConversation,
  isLoading = false
}: ConversationListProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'active' | 'pending' | 'closed'>('active');

  // تصفية المحادثات حسب البحث وحالة الجلسة
  const filtered = conversations.filter((c) => {
    const matchesSearch =
      c.contactName?.toLowerCase().includes(search.toLowerCase()) ||
      c.contactPhone?.includes(search);

    const statusVal = c.status || 'active';
    const normalizedStatus =
      (statusVal === 'open' || statusVal === 'active') ? 'active' :
      (statusVal === 'pending' || statusVal === 'waiting') ? 'pending' : 'closed';

    return matchesSearch && normalizedStatus === statusFilter;
  });

  const formatLastActivity = (isoString?: string) => {
    if (!isoString) return '';
    const date = new Date(isoString);
    return date.toLocaleTimeString('ar-EG', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="w-80 bg-[color:var(--bg-card)]/40 border-l border-[color:var(--border-subtle)] flex flex-col h-full shrink-0">
      {/* رأس القائمة مع زر بدء محادثة */}
      <div className="p-4 border-b border-[color:var(--border-subtle)]/60 bg-[color:var(--bg-card)]/10 flex items-center justify-between">
        <h3 className="text-xs font-bold text-[color:var(--text-heading)]">المحادثات</h3>
        <button
          type="button"
          onClick={onNewChat}
          className="px-2.5 py-1.5 bg-indigo-600/20 hover:bg-indigo-600 border border-indigo-500/20 text-indigo-400 hover:text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1 active:scale-95 shadow-sm"
        >
          <Plus className="w-3.5 h-3.5" />
          محادثة جديدة
        </button>
      </div>

      {/* البحث في الدردشات */}
      <div className="p-4 border-b border-[color:var(--border-subtle)]/30 bg-[color:var(--bg-card)]/10">
        <div className="relative">
          <Input
            placeholder="ابحث عن محادثة..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pe-9 py-2 text-xs"
          />
          <Search className="w-3.5 h-3.5 text-[color:var(--text-muted)] absolute start-3 top-1/2 -translate-y-1/2" />
        </div>
      </div>

      {/* الفلاتر السريعة */}
      <div className="px-4 pb-3 pt-1 border-b border-[color:var(--border-subtle)]/60 bg-[color:var(--bg-card)]/10 flex gap-2">
        <button
          onClick={() => setStatusFilter('active')}
          className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${
            statusFilter === 'active'
              ? 'bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 shadow-sm'
              : 'bg-[color:var(--bg-sunken)]/40 text-[color:var(--text-muted)] hover:text-[color:var(--text-secondary)] border border-transparent'
          }`}
        >
          مفتوح
        </button>
        <button
          onClick={() => setStatusFilter('pending')}
          className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${
            statusFilter === 'pending'
              ? 'bg-amber-600/20 text-amber-400 border border-amber-500/30 shadow-sm'
              : 'bg-[color:var(--bg-sunken)]/40 text-[color:var(--text-muted)] hover:text-[color:var(--text-secondary)] border border-transparent'
          }`}
        >
          انتظار
        </button>
        <button
          onClick={() => setStatusFilter('closed')}
          className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${
            statusFilter === 'closed'
              ? 'bg-[color:var(--bg-sunken)]/50 text-[color:var(--text-secondary)] border border-[color:var(--border-strong)]/30 shadow-sm'
              : 'bg-[color:var(--bg-sunken)]/40 text-[color:var(--text-muted)] hover:text-[color:var(--text-secondary)] border border-transparent'
          }`}
        >
          مغلق
        </button>
      </div>

      {/* قائمة الجلسات */}
      <div className="flex-1 overflow-y-auto divide-y divide-gray-850/30">
        {isLoading && conversations.length === 0 ? (
          <div className="p-8 text-center text-[color:var(--text-muted)] text-xs">جارٍ تحميل المحادثات...</div>
        ) : filtered.map((conv, idx) => {
          const isActive = activeConversation?.contactId === conv.contactId;
          const uniqueKey = conv.id ? `${conv.id}_${idx}` : `${conv.contactId}_${idx}`;
          return (
            <div
              key={uniqueKey}
              onClick={() => onSelect(conv)}
              className={`p-4 flex items-start gap-3.5 cursor-pointer transition-all duration-200 group relative ${
                isActive
                  ? 'bg-indigo-600/10 border-r-2 border-indigo-500 text-[color:var(--text-heading)]'
                  : 'hover:bg-[color:var(--bg-card)]/20 text-[color:var(--text-secondary)]'
              }`}
            >
              {/* أيقونة المستخدم مع نقطة الحالة الملونة */}
              <div className="relative shrink-0">
                <div className="w-10 h-10 rounded-2xl bg-[color:var(--bg-sunken)] flex items-center justify-center border border-[color:var(--border-strong)]/50 text-[color:var(--text-secondary)]">
                  <User className="w-4 h-4" />
                </div>
                {/* نقطة ملونة لحالة العميل */}
                <span className={`w-2.5 h-2.5 rounded-full border border-[color:var(--border-subtle)] absolute -bottom-0.5 -end-0.5 ${
                  statusFilter === 'active' ? 'bg-emerald-500 animate-pulse' :
                  statusFilter === 'pending' ? 'bg-amber-500' : 'bg-[color:var(--text-muted)]'
                }`} />
              </div>

              {/* تفاصيل الجلسة */}
              <div className="flex-1 min-w-0 space-y-1">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-[color:var(--text-heading)] truncate">{conv.contactName}</h4>
                  <span className="text-[9px] text-[color:var(--text-muted)] font-medium">{formatLastActivity(conv.lastActivity)}</span>
                </div>
                <p className="text-xs text-[color:var(--text-muted)] truncate font-semibold leading-relaxed">
                  {conv.lastMessage ? conv.lastMessage.body : 'لا توجد رسائل بعد'}
                </p>
              </div>

              {/* شارة غير مقروءة */}
              {conv.unreadCount > 0 && (
                <span className="w-5 h-5 rounded-full bg-indigo-600 text-xs font-bold text-white flex items-center justify-center shrink-0">
                  {conv.unreadCount}
                </span>
              )}

              {/* زر حذف المحادثة يظهر عند التحويم */}
              {onDeleteConversation && conv.id && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteConversation(conv);
                  }}
                  className="absolute end-2.5 bottom-2.5 p-1.5 text-[color:var(--text-muted)] hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg hover:bg-[color:var(--bg-sunken)]/80 z-10"
                  title="حذف المحادثة"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          );
        })}

        {filtered.length === 0 && !isLoading && (
          <div className="p-8 text-center text-[color:var(--text-muted)] text-xs font-semibold">لا توجد محادثات في هذا التبويب حالياً</div>
        )}
      </div>
    </div>
  );
}
