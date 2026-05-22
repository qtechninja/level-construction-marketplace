import { useState, useRef, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Send, MessageSquare, Lock } from 'lucide-react';
import { useApi } from '../lib/useApi';
import { api } from '../lib/api';
import { useUser } from '../context/UserContext';
import { useToast } from '../components/ui/Toast';
import Card, { CardBody } from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import { Loading, ErrorState, EmptyState } from '../components/ui/States';
import { timeAgo } from '../lib/format';

export default function ProjectRoom() {
  const { id } = useParams();
  const { currentUser } = useUser();
  const toast = useToast();

  const job = useApi(`/jobs/${id}`);
  const bids = useApi(`/jobs/${id}/bids`);
  const messages = useApi(`/jobs/${id}/messages`);

  const [body, setBody] = useState('');
  const [sending, setSending] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.data]);

  if (job.loading || bids.loading) return <Loading label="Loading project room…" />;
  if (job.error) return <ErrorState message={job.error} onRetry={job.refetch} />;
  if (!job.data) return <ErrorState message="Job not found" />;

  const j = job.data;
  const acceptedBid = (bids.data || []).find((b) => b.status === 'accepted');
  const participantIds = [j.userId, acceptedBid?.userId].filter(Boolean);
  const isParticipant = currentUser && participantIds.includes(currentUser.id);
  const counterpart = acceptedBid
    ? currentUser?.id === j.userId
      ? acceptedBid.userName
      : j.userName
    : null;

  if (j.status !== 'awarded' || !acceptedBid) {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <Link to={`/jobs/${id}`} className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700">
          <ArrowLeft className="w-4 h-4" /> Back to Job
        </Link>
        <Card>
          <EmptyState
            icon={Lock}
            title="Project room not open yet"
            message="The project room opens once a bid has been accepted and the job is awarded."
            action={<Link to={`/jobs/${id}`} className="btn-primary">View Job & Bids</Link>}
          />
        </Card>
      </div>
    );
  }

  if (!isParticipant) {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <Link to={`/jobs/${id}`} className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700">
          <ArrowLeft className="w-4 h-4" /> Back to Job
        </Link>
        <Card>
          <EmptyState
            icon={Lock}
            title="This room is private"
            message="Only the contractor and the awarded professional can access this project room. Switch accounts from the top bar to view it."
          />
        </Card>
      </div>
    );
  }

  const send = async (e) => {
    e.preventDefault();
    if (!body.trim()) return;
    setSending(true);
    try {
      await api.post(`/jobs/${id}/messages`, { senderId: currentUser.id, body });
      setBody('');
      messages.refetch();
    } catch (err) {
      toast.error(err.message || 'Failed to send message.');
    } finally {
      setSending(false);
    }
  };

  const msgs = messages.data || [];

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <Link to={`/jobs/${id}`} className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700">
        <ArrowLeft className="w-4 h-4" /> Back to Job
      </Link>

      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <MessageSquare className="w-6 h-6 text-primary-600" /> Project Room
          </h1>
          <p className="mt-1 text-sm text-gray-600">
            {j.title} · coordinating with <span className="font-medium text-gray-900">{counterpart}</span>
          </p>
        </div>
        <Badge status={j.status} />
      </div>

      <Card className="flex flex-col h-[60vh]">
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {messages.loading ? (
            <Loading label="Loading messages…" />
          ) : messages.error ? (
            <ErrorState message={messages.error} onRetry={messages.refetch} />
          ) : msgs.length === 0 ? (
            <EmptyState
              icon={MessageSquare}
              title="No messages yet"
              message="Start the conversation to coordinate on this project."
            />
          ) : (
            msgs.map((m) => {
              const mine = m.senderId === currentUser.id;
              return (
                <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] ${mine ? 'items-end' : 'items-start'} flex flex-col`}>
                    <div
                      className={`px-4 py-2.5 rounded-2xl text-sm ${
                        mine
                          ? 'bg-primary-600 text-white rounded-br-sm'
                          : 'bg-gray-100 text-gray-800 rounded-bl-sm'
                      }`}
                    >
                      {m.body}
                    </div>
                    <span className="text-xs text-gray-400 mt-1 px-1">
                      {mine ? 'You' : m.senderName} · {timeAgo(m.createdAt)}
                    </span>
                  </div>
                </div>
              );
            })
          )}
          <div ref={endRef} />
        </div>

        <form onSubmit={send} className="border-t border-gray-200 p-3 flex items-center gap-2">
          <input
            type="text"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Type a message…"
            className="input-field flex-1"
          />
          <Button type="submit" loading={sending} disabled={!body.trim()}>
            <Send className="w-4 h-4" />
          </Button>
        </form>
      </Card>
    </div>
  );
}
