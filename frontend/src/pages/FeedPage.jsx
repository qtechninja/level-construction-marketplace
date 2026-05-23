import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, DollarSign, Calendar, Users, Filter, Search, Briefcase } from 'lucide-react';
import { api } from '../lib/api';
import Layout from '../components/Layout';
import { SkeletonGrid } from '../components/ui/Loading';
import EmptyState from '../components/ui/EmptyState';
import { StatusBadge } from '../components/ui/Badge';
import { useAuth } from '../context/AuthContext';

const TRADES = ['All Trades', 'Electrical', 'Plumbing', 'HVAC', 'Carpentry', 'Concrete', 'Steel Fabrication', 'Roofing', 'Masonry', 'Civil', 'Painting', 'Landscaping'];

function formatBudget(min, max) {
  const fmt = (n) => n >= 1000 ? `$${(n / 1000).toFixed(0)}k` : `$${n}`;
  return `${fmt(min)} – ${fmt(max)}`;
}

function timeAgo(date) {
  const diff = Date.now() - new Date(date).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

function JobCard({ job }) {
  return (
    <Link
      to={`/jobs/${job.id}`}
      className="card hover:shadow-md hover:border-primary-200 transition-all duration-200 flex flex-col"
    >
      <div className="card-body flex flex-col flex-1">
        <div className="flex items-start justify-between gap-2 mb-2">
          <span className="badge-primary badge">{job.trade}</span>
          <StatusBadge status={job.status} />
        </div>
        <h3 className="text-sm font-semibold text-gray-900 leading-snug mb-2 line-clamp-2">{job.title}</h3>
        <p className="text-xs text-gray-500 line-clamp-2 flex-1 mb-4">{job.description}</p>
        <div className="space-y-1.5 text-xs text-gray-500">
          <div className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-gray-400" />
            {job.city}
          </div>
          <div className="flex items-center gap-1.5">
            <DollarSign className="w-3.5 h-3.5 text-gray-400" />
            {formatBudget(job.budgetMin, job.budgetMax)}
          </div>
          <div className="flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-gray-400" />
            Due {new Date(job.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </div>
        </div>
        <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between">
          <span className="text-xs text-gray-400">
            <span className="font-medium text-gray-700">{job.owner?.name}</span> · {timeAgo(job.createdAt)}
          </span>
          <span className="text-xs text-gray-500 flex items-center gap-1">
            <Users className="w-3 h-3" />
            {job.bidCount} bid{job.bidCount !== 1 ? 's' : ''}
          </span>
        </div>
      </div>
    </Link>
  );
}

export default function FeedPage() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [trade, setTrade] = useState('All Trades');
  const { isAuthenticated } = useAuth();

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (trade !== 'All Trades') params.set('trade', trade);
      if (search) params.set('city', search);
      const res = await api.get(`/jobs?${params}`);
      setJobs(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [trade, search]);

  useEffect(() => {
    const id = setTimeout(fetchJobs, 300);
    return () => clearTimeout(id);
  }, [fetchJobs]);

  const stats = {
    open: jobs.filter(j => j.status === 'open').length,
    active: jobs.filter(j => j.status === 'active').length,
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Job Board</h1>
            <p className="text-sm text-gray-500 mt-0.5">
              {stats.open} open job{stats.open !== 1 ? 's' : ''} · {stats.active} in progress
            </p>
          </div>
          {isAuthenticated && (
            <Link to="/post-job" className="btn-primary shrink-0">
              + Post a Job
            </Link>
          )}
        </div>

        <div className="card card-body">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search by city..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="input-field pl-9"
              />
            </div>
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <select
                value={trade}
                onChange={e => setTrade(e.target.value)}
                className="input-field pl-9 pr-8 sm:w-48"
              >
                {TRADES.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
          </div>
        </div>

        {loading ? (
          <SkeletonGrid count={6} />
        ) : error ? (
          <div className="card card-body text-center">
            <p className="text-sm text-red-600 mb-3">{error}</p>
            <button onClick={fetchJobs} className="btn-secondary mx-auto">Retry</button>
          </div>
        ) : jobs.length === 0 ? (
          <EmptyState
            icon={Briefcase}
            title="No jobs found"
            description={trade !== 'All Trades' || search ? 'Try adjusting your filters.' : 'Be the first to post a job.'}
            action={isAuthenticated ? <Link to="/post-job" className="btn-primary">Post a Job</Link> : null}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {jobs.map(job => <JobCard key={job.id} job={job} />)}
          </div>
        )}
      </div>
    </Layout>
  );
}
