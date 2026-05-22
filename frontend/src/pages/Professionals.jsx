import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Search, MapPin, Wrench, Users } from 'lucide-react';
import { useApi } from '../lib/useApi';
import Card, { CardBody } from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import { Loading, ErrorState, EmptyState } from '../components/ui/States';

export default function Professionals() {
  const { data: users, loading, error, refetch } = useApi('/profiles');

  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');
  const [trade, setTrade] = useState('');

  const trades = useMemo(
    () => [...new Set((users || []).map((u) => u.trade).filter(Boolean))].sort(),
    [users]
  );

  const filtered = useMemo(() => {
    if (!users) return [];
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      if (role && u.role !== role) return false;
      if (trade && u.trade !== trade) return false;
      if (q && !`${u.name} ${u.trade || ''} ${u.location || ''} ${u.bio || ''}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [users, search, role, trade]);

  const hasFilters = search || role || trade;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Professionals</h1>
        <p className="mt-1 text-sm text-gray-600">
          Find contractors and engineers by trade and location.
        </p>
      </div>

      <div className="card">
        <div className="card-body grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name, trade, location…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-field pl-9"
            />
          </div>
          <select value={role} onChange={(e) => setRole(e.target.value)} className="input-field">
            <option value="">All roles</option>
            <option value="contractor">Contractors</option>
            <option value="engineer">Engineers</option>
          </select>
          <select value={trade} onChange={(e) => setTrade(e.target.value)} className="input-field">
            <option value="">All trades</option>
            {trades.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <Loading label="Loading professionals…" />
      ) : error ? (
        <ErrorState message={error} onRetry={refetch} />
      ) : filtered.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={Users}
            title="No professionals found"
            message={hasFilters ? 'Try adjusting your filters.' : 'No profiles available yet.'}
            action={
              hasFilters ? (
                <button className="btn-secondary" onClick={() => { setSearch(''); setRole(''); setTrade(''); }}>
                  Clear filters
                </button>
              ) : null
            }
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((u) => (
            <Link key={u.id} to={`/profiles/${u.id}`} className="block group">
              <Card hover className="h-full">
                <CardBody>
                  <div className="flex items-start gap-3">
                    <span className="w-11 h-11 rounded-full bg-primary-50 flex items-center justify-center flex-shrink-0 text-primary-700 font-semibold">
                      {u.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                    </span>
                    <div className="min-w-0">
                      <h3 className="font-semibold text-gray-900 group-hover:text-primary-700 transition-colors truncate">
                        {u.name}
                      </h3>
                      <div className="mt-1"><Badge status={u.role} /></div>
                    </div>
                  </div>
                  <div className="mt-4 space-y-1.5 text-sm text-gray-500">
                    {u.trade && (
                      <p className="flex items-center gap-1.5"><Wrench className="w-4 h-4" /> {u.trade}</p>
                    )}
                    {u.location && (
                      <p className="flex items-center gap-1.5"><MapPin className="w-4 h-4" /> {u.location}</p>
                    )}
                  </div>
                  {u.bio && <p className="mt-3 text-sm text-gray-600 line-clamp-2">{u.bio}</p>}
                </CardBody>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
