import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { api } from '../lib/api';
import { useUser } from '../context/UserContext';
import { useToast } from '../components/ui/Toast';
import Card, { CardBody } from '../components/ui/Card';
import Button from '../components/ui/Button';
import { Input, Textarea, Select } from '../components/ui/Input';

const TRADES = [
  'General Contracting', 'Structural Engineering', 'Civil Engineering', 'MEP Engineering',
  'Geotechnical Engineering', 'Architecture', 'Concrete & Foundations', 'Electrical',
  'Plumbing', 'Roofing', 'HVAC', 'Carpentry',
];

export default function PostJob() {
  const navigate = useNavigate();
  const toast = useToast();
  const { currentUser } = useUser();

  const [form, setForm] = useState({
    title: '', description: '', trade: '', budget: '', location: '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const update = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }));
    setErrors((er) => ({ ...er, [field]: undefined }));
  };

  const validate = () => {
    const er = {};
    if (!form.title.trim()) er.title = 'Title is required';
    if (!form.description.trim()) er.description = 'Description is required';
    if (!form.trade) er.trade = 'Please select a trade';
    if (!form.location.trim()) er.location = 'Location is required';
    const b = Number(form.budget);
    if (!form.budget || Number.isNaN(b) || b <= 0) er.budget = 'Enter a positive budget';
    return er;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const er = validate();
    if (Object.keys(er).length) {
      setErrors(er);
      return;
    }
    if (!currentUser) {
      toast.error('Select an account from the top bar first.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post('/jobs', {
        userId: currentUser.id,
        title: form.title,
        description: form.description,
        trade: form.trade,
        budget: Number(form.budget),
        location: form.location,
      });
      toast.success('Job posted successfully!');
      navigate(`/jobs/${res.data.id}`);
    } catch (err) {
      if (err.message) toast.error(err.message);
      else toast.error('Failed to post job.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Link to="/jobs" className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700">
        <ArrowLeft className="w-4 h-4" /> Back to Job Board
      </Link>

      <div>
        <h1 className="text-2xl font-bold text-gray-900">Post a Job</h1>
        <p className="mt-1 text-sm text-gray-600">
          Describe the work and your budget — professionals will bid on it.
        </p>
      </div>

      <Card>
        <CardBody>
          <form onSubmit={onSubmit} className="space-y-5">
            <Input
              id="title"
              label="Job Title"
              required
              placeholder="e.g. Structural review for 4-story frame"
              value={form.title}
              onChange={update('title')}
              error={errors.title}
            />
            <Textarea
              id="description"
              label="Description"
              required
              rows={5}
              placeholder="Describe the scope, deliverables, and any constraints…"
              value={form.description}
              onChange={update('description')}
              error={errors.description}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <Select
                id="trade"
                label="Trade"
                required
                value={form.trade}
                onChange={update('trade')}
                error={errors.trade}
              >
                <option value="">Select a trade…</option>
                {TRADES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </Select>
              <Input
                id="budget"
                label="Budget (USD)"
                required
                type="number"
                min="1"
                placeholder="e.g. 14000"
                value={form.budget}
                onChange={update('budget')}
                error={errors.budget}
              />
            </div>
            <Input
              id="location"
              label="Location"
              required
              placeholder="e.g. Austin, TX"
              value={form.location}
              onChange={update('location')}
              error={errors.location}
            />

            <div className="flex justify-end gap-3 pt-2">
              <Link to="/jobs" className="btn-secondary">Cancel</Link>
              <Button type="submit" loading={submitting}>
                {submitting ? 'Posting…' : 'Post Job'}
              </Button>
            </div>
          </form>
        </CardBody>
      </Card>
    </div>
  );
}
