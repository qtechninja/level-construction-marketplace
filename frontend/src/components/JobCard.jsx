import { Link } from 'react-router-dom';
import { MapPin, Wrench, Users, Clock } from 'lucide-react';
import Card, { CardBody } from './ui/Card';
import Badge from './ui/Badge';
import { formatCurrency, timeAgo } from '../lib/format';

export default function JobCard({ job }) {
  return (
    <Link to={`/jobs/${job.id}`} className="block group">
      <Card hover className="h-full">
        <CardBody className="flex flex-col h-full">
          <div className="flex items-start justify-between gap-3">
            <h3 className="text-base font-semibold text-gray-900 group-hover:text-primary-700 transition-colors line-clamp-2">
              {job.title}
            </h3>
            <Badge status={job.status} />
          </div>

          <p className="mt-2 text-sm text-gray-600 line-clamp-2 flex-1">{job.description}</p>

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-gray-500">
            <span className="flex items-center gap-1">
              <Wrench className="w-3.5 h-3.5" /> {job.trade}
            </span>
            <span className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" /> {job.location}
            </span>
            {job.bidCount != null && (
              <span className="flex items-center gap-1">
                <Users className="w-3.5 h-3.5" /> {job.bidCount} bid{job.bidCount === 1 ? '' : 's'}
              </span>
            )}
          </div>

          <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between">
            <span className="text-lg font-bold text-gray-900">{formatCurrency(job.budget)}</span>
            <span className="flex items-center gap-1 text-xs text-gray-400">
              <Clock className="w-3.5 h-3.5" /> {timeAgo(job.createdAt)}
            </span>
          </div>
        </CardBody>
      </Card>
    </Link>
  );
}
