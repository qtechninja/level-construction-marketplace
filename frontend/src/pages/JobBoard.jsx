import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Search, PlusCircle, Briefcase, SlidersHorizontal } from 'lucide-react';
import { useApi } from '../lib/useApi';
import JobCard from '../components/JobCard';
import { Loading, ErrorState, EmptyState } from '../components/ui/States';

export default function JobBoard() {
  const { data: jobs, loading, error, refetch } = useApi('/jobs');
  const { data: filters } = useApi('/jobs/filters');

  const [search, setSearch] = useState('');
  const [trade, setTrade] = useState('');
  const [location, setLocation] = useState('');
  const [status, setStatus] = useState('');

  const filtered = useMemo(() => {
    if (!jobs) return [];
    const q = search.trim().toLowerCase();
    return jobs.filter((j) => {
      if (trade && j.trade !== trade) return false;
      if (location && j.location !== location) return false;
      if (status && j.status !== status) return false;
      if (q && !`${j.title} ${j.description}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [jobs, search, trade, location, status]);

  const hasActiveFilters = search || trade || location || status;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Job Board</h1>
          <p className="mt-1 text-sm text-gray-600">
            Browse open construction jobs and submit your bid.
          </p>
        </div>
        <Link to="/jobs/new" className="btn-primary self-start">
          <PlusCircle className="w-4 h-4 mr-2" /> Post a Job
        </Link>
      </div>

      <div className="card">
        <div className="card-body grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="relative md:col-span-2 lg:col-span-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search jobs…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-field pl-9"
            />
          </div>
          <select value={trade} onChange={(e) => setTrade(e.target.value)} className="input-field">
            <option value="">All trades</option>
            {(filters?.trades || []).map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
          <select value={location} onChange={(e) => setLocation(e.target.value)} className="input-field">
            <option value="">All locations</option>
            {(filters?.locations || []).map((l) => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>
          <select value={status} onChange={(e) => setStatus(e.target.value)} className="input-field">
            <option value="">All statuses</option>
            <option value="open">Open</option>
            <option value="awarded">Awarded</option>
            <option value="closed">Closed</option>
          </select>
        </div>
      </div>

      {loading ? (
        <Loading label="Loading jobs…" />
      ) : error ? (
        <ErrorState message={error} onRetry={refetch} />
      ) : filtered.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={hasActiveFilters ? SlidersHorizontal : Briefcase}
            title={hasActiveFilters ? 'No jobs match your filters' : 'No jobs posted yet'}
            message={
              hasActiveFilters
                ? 'Try adjusting or clearing your search filters.'
                : 'Be the first to post a construction job.'
            }
            action={
              hasActiveFilters ? (
                <button
                  className="btn-secondary"
                  onClick={() => {
                    setSearch('');
                    setTrade('');
                    setLocation('');
                    setStatus('');
                  }}
                >
                  Clear filters
                </button>
              ) : (
                <Link to="/jobs/new" className="btn-primary">
                  <PlusCircle className="w-4 h-4 mr-2" /> Post a Job
                </Link>
              )
            }
          />
        </div>
      ) : (
        <>
          <p className="text-sm text-gray-500">
            Showing {filtered.length} job{filtered.length === 1 ? '' : 's'}
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
