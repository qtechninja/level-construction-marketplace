import { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, MapPin, DollarSign, Calendar, Clock, User,
  CloudSun, Wind, Droplets, ThumbsUp, MessageSquare, AlertCircle
} from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Layout from '../components/Layout';
import Modal from '../components/ui/Modal';
import { StatusBadge } from '../components/ui/Badge';
import { Textarea, Input } from '../components/ui/Input';
import { LoadingPage, Spinner } from '../components/ui/Loading';
import EmptyState from '../components/ui/EmptyState';

function WeatherBanner({ city }) {
  const [weather, setWeather] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    api.get(`/weather?city=${encodeURIComponent(city)}`)
      .then(r => setWeather(r.data))
      .catch(() => setError(true));
  }, [city]);

  if (error || !weather) return null;

  return (
    <div className="card bg-gradient-to-r from-blue-50 to-sky-50 border-blue-100">
      <div className="card-body py-4">
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <CloudSun className="w-5 h-5 text-blue-500" />
            <span className="text-sm font-semibold text-blue-900">Site Weather · {city}</span>
          </div>
          <div className="flex items-center gap-4 text-sm text-blue-700">
            <span className="font-bold text-lg text-blue-900">{weather.tempF}°F</span>
            <span className="text-blue-600">{weather.description}</span>
            <span className="flex items-center gap-1">
              <Wind className="w-3.5 h-3.5" />{weather.windMph} mph
            </span>
            <span className="flex items-center gap-1">
              <Droplets className="w-3.5 h-3.5" />{weather.humidity}% humidity
            </span>
            {weather.uvIndex > 0 && (
              <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-medium">
                UV {weather.uvIndex}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function BidCard({ bid, isOwner, onAccept, accepting }) {
  return (
    <div className={`card ${bid.status === 'accepted' ? 'border-emerald-300 bg-emerald-50/30' : ''}`}>
      <div className="card-body">
        <div className="flex items-start justify-between gap-4 mb-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center text-sm font-bold shrink-0">
              {bid.bidder?.name?.charAt(0)}
            </div>
            <div>
              <Link to={`/profile/${bid.bidderId}`} className="text-sm font-semibold text-gray-900 hover:text-primary-600 transition-colors">
                {bid.bidder?.name}
              </Link>
              <div className="text-xs text-gray-500">{bid.bidder?.role} · {bid.bidder?.projectCount} projects</div>
            </div>
          </div>
          <div className="text-right shrink-0">
            <div className="text-lg font-bold text-gray-900">${bid.price.toLocaleString()}</div>
            <div className="text-xs text-gray-500 flex items-center gap-1 justify-end">
              <Clock className="w-3 h-3" />{bid.timeline}
            </div>
          </div>
        </div>
        <p className="text-sm text-gray-600 leading-relaxed mb-4">{bid.pitch}</p>
        <div className="flex items-center justify-between">
          <StatusBadge status={bid.status} />
          {isOwner && bid.status === 'pending' && (
            <button
              onClick={() => onAccept(bid.id)}
              disabled={accepting}
              className="btn-primary text-xs px-3 py-2"
            >
              {accepting ? <Spinner className="w-3.5 h-3.5" /> : <><ThumbsUp className="w-3.5 h-3.5 mr-1.5" />Accept Bid</>}
            </button>
          )}
          {bid.status === 'accepted' && (
            <span className="text-xs text-emerald-600 font-medium flex items-center gap-1">
              <ThumbsUp className="w-3.5 h-3.5" />Accepted
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

export default function JobDetailPage() {
  const { id } = useParams();
  const { user, isAuthenticated } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [job, setJob] = useState(null);
  const [bids, setBids] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [accepting, setAccepting] = useState(false);
  const [bidModal, setBidModal] = useState(false);
  const [bidForm, setBidForm] = useState({ price: '', timeline: '', pitch: '' });
  const [bidErrors, setBidErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [jobRes, bidsRes] = await Promise.all([
        api.get(`/jobs/${id}`),
        api.get(`/jobs/${id}/bids`),
      ]);
      setJob(jobRes.data);
      setBids(bidsRes.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleAccept = async (bidId) => {
    setAccepting(true);
    try {
      await api.patch(`/jobs/${id}/bids/${bidId}/accept`);
      toast.success('Bid accepted! Project room is now unlocked.');
      fetchData();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setAccepting(false);
    }
  };

  const validateBid = () => {
    const e = {};
    if (!bidForm.price || isNaN(bidForm.price) || Number(bidForm.price) <= 0) e.price = 'Enter a valid price';
    if (!bidForm.timeline.trim()) e.timeline = 'Timeline is required';
    if (!bidForm.pitch.trim() || bidForm.pitch.length < 20) e.pitch = 'Please write at least 20 characters in your pitch';
    return e;
  };

  const handleBidSubmit = async (e) => {
    e.preventDefault();
    const errs = validateBid();
    if (Object.keys(errs).length) { setBidErrors(errs); return; }
    setSubmitting(true);
    try {
      await api.post(`/jobs/${id}/bids`, { ...bidForm, price: Number(bidForm.price) });
      toast.success('Bid submitted successfully!');
      setBidModal(false);
      setBidForm({ price: '', timeline: '', pitch: '' });
      fetchData();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const setBidField = (field) => (e) => {
    setBidForm(f => ({ ...f, [field]: e.target.value }));
    setBidErrors(err => ({ ...err, [field]: '' }));
  };

  if (loading) return <Layout><LoadingPage /></Layout>;
  if (error) return (
    <Layout>
      <div className="card card-body text-center py-12">
        <AlertCircle className="w-8 h-8 text-red-400 mx-auto mb-3" />
        <p className="text-sm text-red-600 mb-4">{error}</p>
        <button onClick={fetchData} className="btn-secondary mx-auto">Retry</button>
      </div>
    </Layout>
  );
  if (!job) return null;

  const isOwner = user?.id === job.ownerId;
  const hasAcceptedBid = bids.some(b => b.status === 'accepted');
  const userBid = isAuthenticated ? bids.find(b => b.bidderId === user.id) : null;
  const canBid = isAuthenticated && !isOwner && job.status === 'open' && !userBid;

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center gap-3">
          <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 transition-colors">
            <ArrowLeft className="w-4 h-4" />
            Back
          </Link>
        </div>

        <WeatherBanner city={job.city} />

        <div className="card card-body">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-4">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <span className="badge-primary badge">{job.trade}</span>
                <StatusBadge status={job.status} />
              </div>
              <h1 className="text-xl font-bold text-gray-900 leading-snug">{job.title}</h1>
            </div>
            <div className="shrink-0 text-right">
              <div className="text-lg font-bold text-gray-900">
                ${job.budgetMin.toLocaleString()} – ${job.budgetMax.toLocaleString()}
              </div>
              <div className="text-xs text-gray-500">Budget range</div>
            </div>
          </div>

          <div className="flex flex-wrap gap-4 text-sm text-gray-500 mb-5 pb-5 border-b border-gray-100">
            <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4 text-gray-400" />{job.city}</span>
            <span className="flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-gray-400" />
              Due {new Date(job.deadline).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
            </span>
            <Link to={`/profile/${job.ownerId}`} className="flex items-center gap-1.5 hover:text-primary-600 transition-colors">
              <User className="w-4 h-4 text-gray-400" />
              Posted by {job.owner?.name}
            </Link>
          </div>

          <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-line">{job.description}</p>

          {canBid && (
            <div className="mt-6">
              <button onClick={() => setBidModal(true)} className="btn-primary">
                Submit a Bid
              </button>
            </div>
          )}
          {!isAuthenticated && job.status === 'open' && (
            <div className="mt-6 p-4 bg-primary-50 rounded-lg">
              <p className="text-sm text-primary-700">
                <Link to="/login" className="font-semibold hover:underline">Sign in</Link> to submit a bid for this project.
              </p>
            </div>
          )}
          {userBid && (
            <div className="mt-6 p-4 bg-emerald-50 rounded-lg border border-emerald-100">
              <p className="text-sm text-emerald-700 font-medium">
                You submitted a bid of ${userBid.price.toLocaleString()} — <StatusBadge status={userBid.status} />
              </p>
            </div>
          )}
          {hasAcceptedBid && (
            <div className="mt-6">
              <Link to={`/jobs/${id}/room`} className="btn-primary">
                <MessageSquare className="w-4 h-4 mr-2" />Open Project Room
              </Link>
            </div>
          )}
        </div>

        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Bids ({bids.length})
          </h2>
          {bids.length === 0 ? (
            <EmptyState
              icon={DollarSign}
              title="No bids yet"
              description="Be the first to submit a proposal for this job."
            />
          ) : (
            <div className="space-y-4">
              {bids.map(bid => (
                <BidCard
                  key={bid.id}
                  bid={bid}
                  isOwner={isOwner}
                  onAccept={handleAccept}
                  accepting={accepting}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      <Modal isOpen={bidModal} onClose={() => setBidModal(false)} title="Submit Your Bid">
        <form onSubmit={handleBidSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Your Price ($)"
              id="bid-price"
              type="number"
              placeholder="18500"
              min="0"
              value={bidForm.price}
              onChange={setBidField('price')}
              error={bidErrors.price}
            />
            <Input
              label="Timeline"
              id="bid-timeline"
              placeholder="e.g. 6 weeks"
              value={bidForm.timeline}
              onChange={setBidField('timeline')}
              error={bidErrors.timeline}
            />
          </div>
          <Textarea
            label="Your Pitch"
            id="bid-pitch"
            placeholder="Tell the client why you're the right fit. Mention relevant experience, your approach, and what sets you apart..."
            value={bidForm.pitch}
            onChange={setBidField('pitch')}
            error={bidErrors.pitch}
            rows={5}
          />
          <div className="flex gap-3 justify-end pt-2">
            <button type="button" onClick={() => setBidModal(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={submitting} className="btn-primary min-w-28">
              {submitting ? <Spinner className="w-4 h-4" /> : 'Submit Bid'}
            </button>
          </div>
        </form>
      </Modal>
    </Layout>
  );
}
