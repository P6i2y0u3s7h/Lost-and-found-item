import {
  ArrowLeft,
  CheckCheck,
  Image as ImageIcon,
  MessageSquare,
  Search,
  Send,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAppData } from '../context/AppDataContext';
import { useAuth } from '../context/AuthContext';
import { cn, fileToDataUrl, formatMessageTime } from '../lib/utils';

export function MessagesPage() {
  const { user } = useAuth();
  const { conversations, messages, sendMessage, markConversationRead } =
    useAppData();
  const [searchParams] = useSearchParams();

  const initialConvId = searchParams.get('conv') || conversations[0]?.id || '';
  const [activeConvId, setActiveConvId] = useState(initialConvId);
  const [mobileShowThread, setMobileShowThread] = useState(
    Boolean(searchParams.get('conv'))
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [text, setText] = useState('');
  const [attachment, setAttachment] = useState<string | undefined>(undefined);
  const [attachmentFile, setAttachmentFile] = useState<File | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const userConversations = useMemo(() => {
    const uid = user?.id || 'user_student_1';
    return conversations
      .filter((c) => c.participantIds.includes(uid))
      .filter((c) => {
        if (!searchQuery.trim()) return true;
        const otherId = c.participantIds.find((id) => id !== uid) || '';
        const other = c.participants[otherId];
        return (
          other?.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          c.itemTitle?.toLowerCase().includes(searchQuery.toLowerCase())
        );
      })
      .sort((a, b) => b.lastMessageAt.localeCompare(a.lastMessageAt));
  }, [conversations, user, searchQuery]);

  const activeConv =
    userConversations.find((c) => c.id === activeConvId) || userConversations[0];

  const threadMessages = useMemo(() => {
    if (!activeConv) return [];
    return messages
      .filter((m) => m.conversationId === activeConv.id)
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  }, [messages, activeConv]);

  useEffect(() => {
    if (activeConv) {
      markConversationRead(activeConv.id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeConv?.id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [threadMessages.length]);

  const handleAttachImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAttachmentFile(file);
    const url = await fileToDataUrl(file, 700);
    setAttachment(url);
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeConv || (!text.trim() && !attachment)) return;
    await sendMessage(activeConv.id, text.trim(), attachment, attachmentFile);
    setText('');
    setAttachment(undefined);
    setAttachmentFile(null);
  };

  const uid = user?.id || 'user_student_1';
  const getOtherParticipant = (convId: string) => {
    const conv = conversations.find((c) => c.id === convId);
    if (!conv) return null;
    const otherId = conv.participantIds.find((id) => id !== uid) || '';
    return conv.participants[otherId];
  };

  return (
    <div className="saas-card rounded-2xl overflow-hidden h-[calc(100vh-8.5rem)] min-h-[520px] flex">
      {/* Conversation Sidebar */}
      <div
        className={cn(
          'w-full md:w-80 border-r border-[#E2E8F0] bg-white flex flex-col',
          mobileShowThread ? 'hidden md:flex' : 'flex'
        )}
      >
        <div className="p-4 border-b border-[#E2E8F0]">
          <h1 className="font-display text-lg font-bold text-[#0F172A]">
            Messages
          </h1>
          <div className="mt-3 relative">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search conversations..."
              className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] pl-9 pr-3 py-2 text-xs focus-ring"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
          {userConversations.length === 0 ? (
            <div className="p-8 text-center text-xs text-[#64748B]">
              No conversations yet.
            </div>
          ) : (
            userConversations.map((conv) => {
              const other = getOtherParticipant(conv.id);
              const unread = conv.unreadCount[uid] || 0;
              const isSelected = activeConv?.id === conv.id;

              return (
                <button
                  key={conv.id}
                  type="button"
                  onClick={() => {
                    setActiveConvId(conv.id);
                    setMobileShowThread(true);
                  }}
                  className={cn(
                    'w-full flex items-center gap-3 p-4 text-left transition-colors cursor-pointer',
                    isSelected ? 'bg-indigo-50/70' : 'hover:bg-slate-50'
                  )}
                >
                  <div className="relative shrink-0">
                    <img
                      src={
                        other?.avatar ||
                        'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80'
                      }
                      alt={other?.name || 'Student'}
                      className="h-11 w-11 rounded-full object-cover"
                    />
                    {other?.online && (
                      <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-[#10B981] ring-2 ring-white" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-[#0F172A] truncate">
                        {other?.name || 'Campus Student'}
                      </p>
                      <span className="text-[10px] text-[#64748B] shrink-0">
                        {formatMessageTime(conv.lastMessageAt)}
                      </span>
                    </div>
                    {conv.itemTitle && (
                      <p className="text-[11px] font-medium text-[#4F46E5] truncate">
                        Re: {conv.itemTitle}
                      </p>
                    )}
                    <div className="flex items-center justify-between gap-2 mt-0.5">
                      <p className="text-xs text-[#64748B] truncate">
                        {conv.lastMessage}
                      </p>
                      {unread > 0 && (
                        <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-[#4F46E5] px-1 text-[10px] font-bold text-white">
                          {unread}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Chat Thread */}
      <div
        className={cn(
          'flex-1 flex-col bg-[#F8FAFC]',
          mobileShowThread ? 'flex' : 'hidden md:flex'
        )}
      >
        {!activeConv ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <MessageSquare className="w-12 h-12 text-slate-300" />
            <h3 className="mt-3 font-display text-lg font-semibold text-[#0F172A]">
              Select a Conversation
            </h3>
            <p className="mt-1 text-sm text-[#64748B] max-w-xs">
              Message finders or item owners securely to coordinate campus
              pickup.
            </p>
          </div>
        ) : (
          <>
            {/* Thread Header */}
            <div className="flex items-center gap-3 border-b border-[#E2E8F0] bg-white px-4 py-3">
              <button
                type="button"
                onClick={() => setMobileShowThread(false)}
                className="md:hidden rounded-lg p-1.5 text-[#64748B] hover:bg-slate-100"
                aria-label="Back to conversations"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              {(() => {
                const other = getOtherParticipant(activeConv.id);
                return (
                  <>
                    <img
                      src={
                        other?.avatar ||
                        'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80'
                      }
                      alt={other?.name || 'Student'}
                      className="h-9 w-9 rounded-full object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-[#0F172A] truncate">
                        {other?.name}
                      </p>
                      <p className="text-[11px] text-[#64748B] truncate">
                        {other?.online ? 'Online now' : 'Offline'} •{' '}
                        {activeConv.itemTitle || other?.department}
                      </p>
                    </div>
                  </>
                );
              })()}
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-3">
              {threadMessages.map((msg) => {
                const isMine = msg.senderId === uid;
                return (
                  <div
                    key={msg.id}
                    className={cn(
                      'flex flex-col max-w-[80%] sm:max-w-[68%]',
                      isMine ? 'ml-auto items-end' : 'mr-auto items-start'
                    )}
                  >
                    <div
                      className={cn(
                        'rounded-2xl px-4 py-2.5 text-sm shadow-xs',
                        isMine
                          ? 'bg-[#4F46E5] text-white rounded-br-xs'
                          : 'bg-white border border-[#E2E8F0] text-[#0F172A] rounded-bl-xs'
                      )}
                    >
                      {msg.imageUrl && (
                        <img
                          src={msg.imageUrl}
                          alt="Attachment"
                          className="mb-2 max-h-52 rounded-xl object-cover"
                        />
                      )}
                      {msg.text && <p className="leading-relaxed">{msg.text}</p>}
                    </div>
                    <div className="mt-1 flex items-center gap-1 text-[10px] text-[#64748B]">
                      <span>{formatMessageTime(msg.createdAt)}</span>
                      {isMine && (
                        <CheckCheck
                          className={cn(
                            'w-3.5 h-3.5',
                            msg.read ? 'text-[#4F46E5]' : 'text-slate-400'
                          )}
                        />
                      )}
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Attachment Preview */}
            {attachment && (
              <div className="px-4 py-2 bg-white border-t border-slate-100 flex items-center gap-3">
                <img
                  src={attachment}
                  alt="Preview"
                  className="h-14 w-14 rounded-xl object-cover border border-[#E2E8F0]"
                />
                <button
                  type="button"
                  onClick={() => setAttachment(undefined)}
                  className="text-xs font-medium text-[#EF4444] hover:underline"
                >
                  Remove image
                </button>
              </div>
            )}

            {/* Input Bar */}
            <form
              onSubmit={handleSend}
              className="flex items-center gap-2 border-t border-[#E2E8F0] bg-white p-3 sm:p-4"
            >
              <label
                className="rounded-xl p-2.5 text-[#64748B] hover:bg-slate-100 hover:text-[#4F46E5] cursor-pointer transition-colors"
                title="Attach image"
              >
                <ImageIcon className="w-5 h-5" />
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAttachImage}
                  className="hidden"
                />
              </label>

              <input
                type="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Type a message..."
                className="flex-1 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2.5 text-sm focus-ring"
              />

              <button
                type="submit"
                className="inline-flex items-center justify-center rounded-xl bg-[#4F46E5] p-2.5 text-white hover:bg-indigo-700 transition-colors cursor-pointer"
                aria-label="Send message"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
