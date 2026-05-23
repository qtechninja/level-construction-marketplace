import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Briefcase } from 'lucide-react';
import { api } from '../lib/api';
import { useToast } from '../context/ToastContext';
import Layout from '../components/Layout';
import { Input, Textarea, Select } from '../components/ui/Input';
import { Spinner } from '../components/ui/Loading';

const TRADES = ['Electrical', 'Plumbing', 'HVAC', 'Carpentry', 'Concrete', 'Steel Fabrication', 'Roofing', 'Masonry', 'Civil', 'Painting', 'Landscaping', 'Other'];

export default function PostJobPage() {
  const [form, setForm] = useState({
    title: '', description: '', trade: 'Electrical', city: '',
    budgetMin: '', budgetMax: '', deadline: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const toast = useToast();
  const navigate = useNavigate();

  const validate = () => {
    const e = {};
    if (!form.title.trim()) e.title = 'Title is required';
    if (!form.description.trim() || form.description.length < 50) e.description = 'Please provide a detailed description (min 50 characters)';
    if (!form.city.trim()) e.city = 'City is required';
    if (!form.budgetMin || isNaN(form.budgetMin) || Number(form.budgetMin) <= 0) e.budgetMin = 'Enter a valid minimum budget';
    if (!form.budgetMax || isNaN(form.budgetMax) || Number(form.budgetMax) <= 0) e.budgetMax = 'Enter a valid maximum budget';
    if (Number(form.budgetMin) >= Number(form.budgetMax)) e.budgetMax = 'Max must be greater than min';
    if (!form.deadline) e.deadline = 'Deadline is required';
    const today = new Date(); today.setHours(0, 0, 0, 0);
    if (form.deadline && new Date(form.deadline) < today) e.deadline = 'Deadline must be in the future';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const e2 = validate();
    if (Object.keys(e2).length) { setErrors(e2); return; }
    setLoading(true);
    try {
      const res = await api.post('/jobs', {
        ...form,
        budgetMin: Number(form.budgetMin),
        budgetMax: Number(form.budgetMax),
      });
      toast.success('Job posted successfully!');
      navigate(`/jobs/${res.data.id}`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const set = (field) => (e) => {
    setForm(f => ({ ...f, [field]: e.target.value }));
    setErrors(err => ({ ...err, [field]: '' }));
  };

  const minDate = new Date().toISOString().split('T')[0];

  return (
    <Layout>
      <div className="max-w-2xl mx-auto">
        <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 mb-6 transition-colors">
          <ArrowLeft className="w-4 h-4" />
          Back to jobs
        </Link>

        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-lg bg-primary-100 flex items-center justify-center">
            <Briefcase className="w-5 h-5 text-primary-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Post a Job</h1>
            <p className="text-sm text-gray-500">Reach qualified contractors and engineers</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="card card-body space-y-5">
            <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">Job Details</h2>
            <Input
              label="Job Title"
              id="title"
              placeholder="e.g. Commercial Electrical Rewiring — Downtown Office"
              value={form.title}
              onChange={set('title')}
              error={errors.title}
            />
            <Textarea
              label="Description"
              id="description"
              placeholder="Describe the scope of work, materials, timeline expectations, and any special requirements..."
              value={form.description}
              onChange={set('description')}
              error={errors.description}
              rows={6}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <Select label="Trade" id="trade" value={form.trade} onChange={set('trade')}>
                {TRADES.map(t => <option key={t}>{t}</option>)}
              </Select>
              <Input
                label="City"
                id="city"
                placeholder="e.g. Chicago"
                value={form.city}
                onChange={set('city')}
                error={errors.city}
              />
            </div>
          </div>

          <div className="card card-body space-y-5">
            <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">Budget & Timeline</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <Input
                label="Budget Min ($)"
                id="budgetMin"
                type="number"
                placeholder="15000"
                min="0"
                value={form.budgetMin}
                onChange={set('budgetMin')}
                error={errors.budgetMin}
              />
              <Input
                label="Budget Max ($)"
                id="budgetMax"
                type="number"
                placeholder="25000"
                min="0"
                value={form.budgetMax}
                onChange={set('budgetMax')}
                error={errors.budgetMax}
              />
            </div>
            <Input
              label="Deadline"
              id="deadline"
              type="date"
              min={minDate}
              value={form.deadline}
              onChange={set('deadline')}
              error={errors.deadline}
            />
          </div>

          <div className="flex gap-3 justify-end">
            <Link to="/" className="btn-secondary">Cancel</Link>
            <button type="submit" disabled={loading} className="btn-primary min-w-32">
              {loading ? <Spinner className="w-4 h-4" /> : 'Post Job'}
            </button>
          </div>
        </form>
      </div>
    </Layout>
  );
}
