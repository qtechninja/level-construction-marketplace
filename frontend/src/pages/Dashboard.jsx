import { Link } from 'react-router-dom';
import { Briefcase, FileCheck, Gavel, Users, PlusCircle, ArrowRight } from 'lucide-react';
import { useApi } from '../lib/useApi';
import Card, { CardBody } from '../components/ui/Card';
import { Loading, ErrorState, EmptyState } from '../components/ui/States';
import JobCard from '../components/JobCard';
import { useUser } from '../context/UserContext';

const STAT_CARDS = [
  { key: 'totalJobs', label: 'Total Jobs', icon: Briefcase, color: 'text-primary-600 bg-primary-50' },
  { key: 'openJobs', label: 'Open Jobs', icon: FileCheck, color: 'text-emerald-600 bg-emerald-50' },
  { key: 'totalBids', label: 'Bids Submitted', icon: Gavel, color: 'text-amber-600 bg-amber-50' },
  { key: 'professionals', label: 'Professionals', icon: Users, color: 'text-violet-600 bg-violet-50' },
];

export default function Dashboard() {
  const { currentUser } = useUser();
  const stats = useApi('/stats');
  const jobs = useApi('/jobs');

  const loading = stats.loading || jobs.loading;
  const error = stats.error || jobs.error;

  if (loading) return <Loading label="Loading dashboard…" />;
  if (error) {
    return (
      <ErrorState
        message={error}
        onRetry={() => {
          stats.refetch();
          jobs.refetch();
        }}
      />
    );
  }

  const recentJobs = (jobs.data || []).slice(0, 6);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Welcome back{currentUser ? `, ${currentUser.name.split(' ')[0]}` : ''}
          </h1>
          <p className="mt-1 text-sm text-gray-600">
            Here's what's happening across the Level marketplace.
          </p>
        </div>
        <Link to="/jobs/new" className="btn-primary self-start">
          <PlusCircle className="w-4 h-4 mr-2" /> Post a Job
        </Link>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {STAT_CARDS.map(({ key, label, icon: Icon, color }) => (
          <Card key={key}>
            <CardBody>
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${color}`}>
                <Icon className="w-5 h-5" />
              </div>
              <p className="mt-4 text-3xl font-bold text-gray-900">
                {stats.data?.[key] ?? 0}
              </p>
              <p className="text-sm text-gray-500">{label}</p>
            </CardBody>
          </Card>
        ))}
      </div>

      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Recent Jobs</h2>
          <Link
            to="/jobs"
            className="text-sm font-medium text-primary-600 hover:text-primary-700 flex items-center gap-1"
          >
            View all <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {recentJobs.length === 0 ? (
          <Card>
            <EmptyState
              icon={Briefcase}
              title="No jobs posted yet"
              message="Be the first to post a construction job to the marketplace."
              action={
                <Link to="/jobs/new" className="btn-primary">
                  <PlusCircle className="w-4 h-4 mr-2" /> Post a Job
                </Link>
              }
            />
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recentJobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
