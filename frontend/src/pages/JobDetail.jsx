import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, MapPin, Wrench, Calendar, User, Gavel, MessageSquare, Check, PlusCircle,
} from 'lucide-react';
import { useApi } from '../lib/useApi';
import { api } from '../lib/api';
import { useUser } from '../context/UserContext';
import { useToast } from '../components/ui/Toast';
import Card, { CardBody } from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import { Input, Textarea } from '../components/ui/Input';
import { Loading, ErrorState, EmptyState } from '../components/ui/States';
import WeatherBanner from '../components/WeatherBanner';
import { formatCurrency, formatDate, timeAgo } from '../lib/format';

function BidForm({ jobId, onDone }) {
  const { currentUser } = useUser();
  const toast = useToast();
  const [form, setForm] = useState({ amount: '', timeline: '', note: '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const er = {};
    const a = Number(form.amount);
    if (!form.amount || Number.isNaN(a) || a <= 0) er.amount = 'Enter a positive amount';
    if (!form.timeline.trim()) er.timeline = 'Timeline is required';
    if (Object.keys(er).length) return setErrors(er);

    setSubmitting(true);
    try {
      await api.post(`/jobs/${jobId}/bids`, {
        userId: currentUser.id,
        amount: a,
        timeline: form.timeline,
        note: form.note,
      });
      toast.success('Bid submitted!');
      onDone(true);
    } catch (err) {
      toast.error(err.message || 'Failed to submit bid.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <Input
        id="amount"
        label="Your Bid (USD)"
        required
        type="number"
        min="1"
        placeholder="e.g. 13200"
        value={form.amount}
        onChange={(e) => { setForm((f) => ({ ...f, amount: e.target.value })); setErrors((x) => ({ ...x, amount: undefined })); }}
        error={errors.amount}
      />
      <Input
        id="timeline"
        label="Timeline"
        required
        placeholder="e.g. 3 weeks"
        value={form.timeline}
        onChange={(e) => { setForm((f) => ({ ...f, timeline: e.target.value })); setErrors((x) => ({ ...x, timeline: undefined })); }}
        error={errors.timeline}
      />
      <Textarea
        id="note"
        label="Note (optional)"
        rows={3}
        placeholder="Add context, relevant experience, or assumptions…"
        value={form.note}
        onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))}
      />
      <div className="flex justify-end gap-3 pt-1">
        <Button variant="secondary" type="button" onClick={() => onDone(false)}>Cancel</Button>
        <Button type="submit" loading={submitting}>Submit Bid</Button>
      </div>
    </form>
  );
}

export default function JobDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentUser } = useUser();
  const toast = useToast();

  const job = useApi(`/jobs/${id}`);
  const bids = useApi(`/jobs/${id}/bids`);

  const [bidOpen, setBidOpen] = useState(false);
  const [accepting, setAccepting] = useState(null);

  if (job.loading) return <Loading label="Loading job…" />;
  if (job.error) return <ErrorState message={job.error} onRetry={job.refetch} />;
  if (!job.data) return <ErrorState message="Job not found" />;

  const j = job.data;
  const isOwner = currentUser && currentUser.id === j.userId;
  const bidList = bids.data || [];
  const myBid = bidList.find((b) => currentUser && b.userId === currentUser.id);
  const acceptedBid = bidList.find((b) => b.status === 'accepted');
  const canBid = currentUser && !isOwner && j.status === 'open' && !myBid;
  const inProject =
    j.status === 'awarded' &&
    currentUser &&
    (isOwner || (acceptedBid && acceptedBid.userId === currentUser.id));

  const acceptBid = async (bidId) => {
    setAccepting(bidId);
    try {
      await api.post(`/bids/${bidId}/accept`);
      toast.success('Bid accepted — job awarded!');
      job.refetch();
      bids.refetch();
    } catch (err) {
      toast.error(err.message || 'Failed to accept bid.');
    } finally {
      setAccepting(null);
    }
  };

  return (
    <div className="space-y-6">
      <Link to="/jobs" className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700">
        <ArrowLeft className="w-4 h-4" /> Back to Job Board
      </Link>

      <WeatherBanner location={j.location} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardBody>
              <div className="flex items-start justify-between gap-4">
                <h1 className="text-2xl font-bold text-gray-900">{j.title}</h1>
                <Badge status={j.status} />
              </div>
              <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-gray-500">
                <span className="flex items-center gap-1.5"><Wrench className="w-4 h-4" /> {j.trade}</span>
                <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4" /> {j.location}</span>
                <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4" /> Posted {formatDate(j.createdAt)}</span>
              </div>
              <p className="mt-5 text-base text-gray-700 whitespace-pre-line leading-relaxed">{j.description}</p>
            </CardBody>
          </Card>

          {/* Bids */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <Gavel className="w-5 h-5 text-gray-400" /> Bids ({bidList.length})
              </h2>
              {canBid && (
                <Button onClick={() => setBidOpen(true)}>
                  <PlusCircle className="w-4 h-4 mr-2" /> Submit a Bid
                </Button>
              )}
            </div>

            {bids.loading ? (
              <Loading label="Loading bids…" />
            ) : bids.error ? (
              <ErrorState message={bids.error} onRetry={bids.refetch} />
            ) : bidList.length === 0 ? (
              <Card>
                <EmptyState
                  icon={Gavel}
                  title="No bids yet"
                  message={
                    isOwner
                      ? 'Once professionals bid on this job, they will appear here.'
                      : 'Be the first to submit a bid on this job.'
                  }
                  action={
                    canBid ? (
                      <Button onClick={() => setBidOpen(true)}>
                        <PlusCircle className="w-4 h-4 mr-2" /> Submit a Bid
                      </Button>
                    ) : null
                  }
                />
              </Card>
            ) : (
              <div className="space-y-3">
                {bidList.map((b) => (
                  <Card key={b.id} className={b.status === 'accepted' ? 'ring-2 ring-emerald-400' : ''}>
                    <CardBody className="!p-5">
                      <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <Link to={`/profiles/${b.userId}`} className="font-semibold text-gray-900 hover:text-primary-700">
                              {b.userName}
                            </Link>
                            <Badge status={b.status} />
                          </div>
                          <p className="text-xs text-gray-500 mt-0.5">{b.userTrade} · {b.userLocation}</p>
                          {b.note && <p className="mt-3 text-sm text-gray-700">{b.note}</p>}
                          <p className="mt-2 text-xs text-gray-400">
                            {b.timeline} · {timeAgo(b.createdAt)}
                          </p>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <p className="text-xl font-bold text-gray-900">{formatCurrency(b.amount)}</p>
                          {isOwner && j.status === 'open' && b.status === 'pending' && (
                            <Button
                              className="mt-3 !px-3 !py-1.5 text-xs"
                              loading={accepting === b.id}
                              onClick={() => acceptBid(b.id)}
                            >
                              <Check className="w-3.5 h-3.5 mr-1" /> Accept
                            </Button>
                          )}
                        </div>
                      </div>
                    </CardBody>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <Card>
            <CardBody className="space-y-4">
              <div>
                <p className="text-xs text-gray-500">Budget</p>
                <p className="text-2xl font-bold text-gray-900">{formatCurrency(j.budget)}</p>
              </div>
              <div className="pt-4 border-t border-gray-100">
                <p className="text-xs text-gray-500 mb-1">Posted by</p>
                <Link to={`/profiles/${j.userId}`} className="flex items-center gap-2 group">
                  <span className="w-9 h-9 rounded-full bg-primary-50 flex items-center justify-center">
                    <User className="w-5 h-5 text-primary-600" />
                  </span>
                  <span>
                    <span className="block text-sm font-medium text-gray-900 group-hover:text-primary-700">{j.userName}</span>
                    <span className="block text-xs text-gray-500 capitalize">{j.userRole}</span>
                  </span>
                </Link>
              </div>

              {inProject && (
                <Link to={`/jobs/${j.id}/room`} className="btn-primary w-full">
                  <MessageSquare className="w-4 h-4 mr-2" /> Open Project Room
                </Link>
              )}
              {canBid && (
                <Button className="w-full" onClick={() => setBidOpen(true)}>
                  <Gavel className="w-4 h-4 mr-2" /> Submit a Bid
                </Button>
              )}
              {myBid && (
                <div className="text-center text-sm text-gray-600 bg-gray-50 rounded-lg py-3">
                  You bid <span className="font-semibold">{formatCurrency(myBid.amount)}</span> · <Badge status={myBid.status} />
                </div>
              )}
            </CardBody>
          </Card>
        </div>
      </div>

      <Modal open={bidOpen} onClose={() => setBidOpen(false)} title="Submit a Bid">
        <BidForm
          jobId={id}
          onDone={(success) => {
            setBidOpen(false);
            if (success) bids.refetch();
          }}
        />
      </Modal>
    </div>
  );
}
