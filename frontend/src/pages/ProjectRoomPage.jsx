import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Send, Paperclip, Image, Lock, MessageSquare } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Layout from '../components/Layout';
import { LoadingPage, Spinner } from '../components/ui/Loading';

function formatTime(date) {
  return new Date(date).toLocaleString('en-US', {
    month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit',
  });
}

function MessageBubble({ msg, isOwn }) {
  const isImage = msg.attachmentUrl && /\.(jpg|jpeg|png|gif|webp|svg)/i.test(msg.attachmentUrl);

  return (
    <div className={`flex gap-3 ${isOwn ? 'flex-row-reverse' : ''}`}>
      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0
        ${isOwn ? 'bg-primary-600 text-white' : 'bg-gray-200 text-gray-600'}`}>
        {msg.sender?.name?.charAt(0)}
      </div>
      <div className={`flex flex-col gap-1 max-w-[70%] ${isOwn ? 'items-end' : 'items-start'}`}>
        <span className="text-xs text-gray-400">
          {msg.sender?.name} · {formatTime(msg.createdAt)}
        </span>
        <div className={`rounded-2xl px-4 py-2.5 text-sm leading-relaxed
          ${isOwn ? 'bg-primary-600 text-white rounded-tr-sm' : 'bg-white border border-gray-200 text-gray-800 rounded-tl-sm'}`}>
          {msg.body}
        </div>
        {msg.attachmentUrl && (
          <div className="mt-1">
            {isImage ? (
              <a href={msg.attachmentUrl} target="_blank" rel="noopener noreferrer">
                <img
                  src={msg.attachmentUrl}
                  alt="Attachment"
                  className="rounded-xl max-w-xs max-h-48 object-cover border border-gray-200 hover:opacity-90 transition-opacity cursor-pointer"
                  onError={e => e.target.style.display = 'none'}
                />
              </a>
            ) : (
              <a
                href={msg.attachmentUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-xs text-primary-600 hover:underline bg-primary-50 px-3 py-2 rounded-lg"
              >
                <Paperclip className="w-3.5 h-3.5" />
                View attachment
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function ProjectRoomPage() {
  const { id } = useParams();
  const { user, isAuthenticated } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const bottomRef = useRef(null);

  const [job, setJob] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [body, setBody] = useState('');
  const [attachmentUrl, setAttachmentUrl] = useState('');
  const [showAttachment, setShowAttachment] = useState(false);
  const [sending, setSending] = useState(false);

  const fetchJob = useCallback(async () => {
    const res = await api.get(`/jobs/${id}`);
    setJob(res.data);
  }, [id]);

  const fetchMessages = useCallback(async () => {
    const res = await api.get(`/jobs/${id}/messages`);
    setMessages(res.data);
  }, [id]);

  useEffect(() => {
    if (!isAuthenticated) { navigate('/login', { state: { from: `/jobs/${id}/room` } }); return; }
    const init = async () => {
      setLoading(true);
      setError(null);
      try {
        await Promise.all([fetchJob(), fetchMessages()]);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    init();
  }, [id, isAuthenticated, navigate, fetchJob, fetchMessages]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!body.trim()) return;
    setSending(true);
    try {
      const res = await api.post(`/jobs/${id}/messages`, {
        body: body.trim(),
        attachmentUrl: attachmentUrl.trim() || undefined,
      });
      setMessages(prev => [...prev, res.data]);
      setBody('');
      setAttachmentUrl('');
      setShowAttachment(false);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSending(false);
    }
  };

  if (!isAuthenticated) return null;
  if (loading) return <Layout><LoadingPage /></Layout>;

  if (error) return (
    <Layout>
      <div className="max-w-2xl mx-auto">
        <Link to={`/jobs/${id}`} className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 mb-6 transition-colors">
          <ArrowLeft className="w-4 h-4" />Back to job
        </Link>
        <div className="card card-body text-center py-12">
          <Lock className="w-10 h-10 text-gray-300 mx-auto mb-4" />
          <h2 className="text-base font-semibold text-gray-700 mb-2">Project Room Locked</h2>
          <p className="text-sm text-gray-500 mb-4">{error}</p>
          <Link to={`/jobs/${id}`} className="btn-secondary mx-auto">View Job & Bids</Link>
        </div>
      </div>
    </Layout>
  );

  return (
    <Layout>
      <div className="max-w-3xl mx-auto flex flex-col" style={{ height: 'calc(100vh - 12rem)' }}>
        <div className="flex items-center gap-3 mb-4">
          <Link to={`/jobs/${id}`} className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 transition-colors">
            <ArrowLeft className="w-4 h-4" />Back
          </Link>
          <div className="flex-1">
            <h1 className="text-lg font-bold text-gray-900 truncate">{job?.title}</h1>
            <p className="text-xs text-gray-500">{job?.city} · Project Room</p>
          </div>
          <span className="flex items-center gap-1.5 text-xs text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-full font-medium">
            <MessageSquare className="w-3.5 h-3.5" />Active
          </span>
        </div>

        <div className="card flex flex-col flex-1 overflow-hidden">
          <div className="flex-1 overflow-y-auto p-5 space-y-5 bg-gray-50/50">
            {messages.length === 0 && (
              <div className="flex flex-col items-center justify-center h-full text-center py-12">
                <MessageSquare className="w-10 h-10 text-gray-300 mb-3" />
                <p className="text-sm text-gray-500">No messages yet. Start the conversation!</p>
              </div>
            )}
            {messages.map(msg => (
              <MessageBubble key={msg.id} msg={msg} isOwn={msg.senderId === user.id} />
            ))}
            <div ref={bottomRef} />
          </div>

          <div className="border-t border-gray-100 p-4">
            {showAttachment && (
              <div className="mb-3">
                <input
                  type="url"
                  placeholder="Paste image or file URL..."
                  value={attachmentUrl}
                  onChange={e => setAttachmentUrl(e.target.value)}
                  className="input-field text-sm"
                />
              </div>
            )}
            <form onSubmit={handleSend} className="flex items-end gap-3">
              <div className="flex-1">
                <textarea
                  rows={2}
                  placeholder="Type a message..."
                  value={body}
                  onChange={e => setBody(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(e); }}}
                  className="input-field resize-none text-sm"
                />
              </div>
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => setShowAttachment(s => !s)}
                  className={`p-2 rounded-lg border transition-colors ${showAttachment ? 'border-primary-300 bg-primary-50 text-primary-600' : 'border-gray-200 text-gray-400 hover:text-gray-600 hover:border-gray-300'}`}
                  title="Add attachment"
                >
                  <Image className="w-4 h-4" />
                </button>
                <button
                  type="submit"
                  disabled={sending || !body.trim()}
                  className="btn-primary p-2"
                  title="Send"
                >
                  {sending ? <Spinner className="w-4 h-4" /> : <Send className="w-4 h-4" />}
                </button>
              </div>
            </form>
            <p className="text-xs text-gray-400 mt-2">Press Enter to send · Shift+Enter for new line</p>
          </div>
        </div>
      </div>
    </Layout>
  );
}
