import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, MapPin, Wrench, Calendar, Briefcase, Gavel } from 'lucide-react';
import { useApi } from '../lib/useApi';
import Card, { CardBody } from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import JobCard from '../components/JobCard';
import { Loading, ErrorState, EmptyState } from '../components/ui/States';
import { formatCurrency, formatDate } from '../lib/format';

export default function Profile() {
  const { id } = useParams();
  const { data, loading, error, refetch } = useApi(`/profiles/${id}`);

  if (loading) return <Loading label="Loading profile…" />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;
  if (!data) return <ErrorState message="Profile not found" />;

  const isContractor = data.role === 'contractor';
  const jobs = data.jobs || [];
  const bids = data.bids || [];

  return (
    <div className="space-y-6">
      <Link to="/professionals" className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700">
        <ArrowLeft className="w-4 h-4" /> Back to Professionals
      </Link>

      <Card>
        <CardBody>
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <span className="w-16 h-16 rounded-full bg-primary-50 flex items-center justify-center flex-shrink-0 text-primary-700 text-xl font-bold">
              {data.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
            </span>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{data.name}</h1>
              <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-gray-500">
                <Badge status={data.role} />
                {data.trade && <span className="flex items-center gap-1.5"><Wrench className="w-4 h-4" /> {data.trade}</span>}
                {data.location && <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4" /> {data.location}</span>}
                <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4" /> Joined {formatDate(data.createdAt)}</span>
              </div>
            </div>
          </div>
          {data.bio && <p className="mt-5 text-base text-gray-700 leading-relaxed">{data.bio}</p>}
        </CardBody>
      </Card>

      {isContractor ? (
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-gray-400" /> Posted Jobs ({jobs.length})
          </h2>
          {jobs.length === 0 ? (
            <Card><EmptyState icon={Briefcase} title="No jobs posted" message="This contractor hasn't posted any jobs yet." /></Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {jobs.map((job) => <JobCard key={job.id} job={job} />)}
            </div>
          )}
        </div>
      ) : (
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Gavel className="w-5 h-5 text-gray-400" /> Bids ({bids.length})
          </h2>
          {bids.length === 0 ? (
            <Card><EmptyState icon={Gavel} title="No bids yet" message="This professional hasn't submitted any bids." /></Card>
          ) : (
            <div className="space-y-3">
              {bids.map((b) => (
                <Link key={b.id} to={`/jobs/${b.jobId}`} className="block group">
                  <Card hover>
                    <CardBody className="!p-5 flex items-center justify-between gap-4">
                      <div className="min-w-0">
                        <p className="font-medium text-gray-900 group-hover:text-primary-700 transition-colors truncate">{b.jobTitle}</p>
                        <p className="text-xs text-gray-500 mt-0.5">{b.jobLocation} · {b.timeline}</p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="font-bold text-gray-900">{formatCurrency(b.amount)}</p>
                        <div className="mt-1"><Badge status={b.status} /></div>
                      </div>
                    </CardBody>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
