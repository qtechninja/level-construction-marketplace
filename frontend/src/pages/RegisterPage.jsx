import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { HardHat, UserPlus } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Input, Textarea, Select } from '../components/ui/Input';
import { Spinner } from '../components/ui/Loading';

export default function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'Contractor', bio: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Full name is required';
    if (!form.email) e.email = 'Email is required';
    if (!form.password || form.password.length < 6) e.password = 'Password must be at least 6 characters';
    if (!form.role) e.role = 'Role is required';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const e2 = validate();
    if (Object.keys(e2).length) { setErrors(e2); return; }
    setLoading(true);
    try {
      const res = await api.post('/auth/register', form);
      login(res.data.user, res.data.token);
      toast.success(`Welcome to Level, ${res.data.user.name.split(' ')[0]}!`);
      navigate('/');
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

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-primary-600 mb-4">
            <HardHat className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Join Level</h1>
          <p className="text-sm text-gray-500 mt-1">Connect with contractors, engineers, and architects</p>
        </div>

        <div className="card card-body">
          <form onSubmit={handleSubmit} className="space-y-5">
            <Input
              label="Full name"
              id="name"
              placeholder="Marcus Rodriguez"
              value={form.name}
              onChange={set('name')}
              error={errors.name}
              autoComplete="name"
            />
            <Input
              label="Email address"
              id="email"
              type="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={set('email')}
              error={errors.email}
              autoComplete="email"
            />
            <Input
              label="Password"
              id="password"
              type="password"
              placeholder="Min. 6 characters"
              value={form.password}
              onChange={set('password')}
              error={errors.password}
              autoComplete="new-password"
            />
            <Select
              label="Your role"
              id="role"
              value={form.role}
              onChange={set('role')}
              error={errors.role}
            >
              <option value="Contractor">Contractor</option>
              <option value="Engineer">Engineer</option>
              <option value="Architect">Architect</option>
            </Select>
            <Textarea
              label="Bio (optional)"
              id="bio"
              placeholder="Tell the community about your experience and specialties..."
              value={form.bio}
              onChange={set('bio')}
              rows={3}
            />
            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? <Spinner className="w-4 h-4" /> : <><UserPlus className="w-4 h-4 mr-2" />Create Account</>}
            </button>
          </form>
        </div>

        <p className="text-center text-sm text-gray-600 mt-4">
          Already have an account?{' '}
          <Link to="/login" className="text-primary-600 font-medium hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
