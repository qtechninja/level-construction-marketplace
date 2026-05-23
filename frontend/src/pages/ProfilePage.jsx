import { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { User, Briefcase, Star, MapPin, Clock, AlertCircle, Edit2, Check, X } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Layout from '../components/Layout';
import { StatusBadge } from '../components/ui/Badge';
import { Input, Textarea, Select } from '../components/ui/Input';
import { LoadingPage, Spinner } from '../components/ui/Loading';
import EmptyState from '../components/ui/EmptyState';

const ROLES = ['Contractor', 'Engineer', 'Architect'];
const TRADE_OPTIONS = ['Electrical', 'Plumbing', 'HVAC', 'Carpentry', 'Concrete', 'Steel Fabrication', 'Roofing', 'Masonry', 'Civil', 'Structural Engineering', 'MEP Engineering', 'Commercial Design', 'Residential Design', 'Other'];

function RoleBadge({ role }) {
  const colors = {
    Contractor: 'bg-amber-100 text-amber-700',
    Engineer: 'bg-blue-100 text-blue-700',
    Architect: 'bg-violet-100 text-violet-700',
  };
  return (
    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${colors[role] || 'bg-gray-100 text-gray-600'}`}>
      {role}
    </span>
  );
}

export default function ProfilePage() {
  const { id } = useParams();
  const { user: authUser, isAuthenticated, updateUser } = useAuth();
  const toast = useToast();
  const isOwn = isAuthenticated && authUser?.id === Number(id);

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({});
  const [skillInput, setSkillInput] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchProfile = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get(`/users/${id}`);
      setProfile(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { fetchProfile(); }, [fetchProfile]);

  const startEdit = () => {
    setEditForm({
      name: profile.name,
      role: profile.role,
      bio: profile.bio || '',
      skills: [...(profile.skills || [])],
    });
    setEditing(true);
  };

  const addSkill = () => {
    const skill = skillInput.trim();
    if (skill && !editForm.skills.includes(skill)) {
      setEditForm(f => ({ ...f, skills: [...f.skills, skill] }));
    }
    setSkillInput('');
  };

  const removeSkill = (s) => {
    setEditForm(f => ({ ...f, skills: f.skills.filter(x => x !== s) }));
  };

  const handleSave = async () => {
    if (!editForm.name.trim()) { toast.error('Name is required'); return; }
    setSaving(true);
    try {
      const res = await api.put('/users/me', editForm);
      setProfile(prev => ({ ...prev, ...res.data }));
      updateUser({ ...authUser, ...res.data });
      toast.success('Profile updated!');
      setEditing(false);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Layout><LoadingPage /></Layout>;
  if (error) return (
    <Layout>
      <div className="card card-body text-center py-12">
        <AlertCircle className="w-8 h-8 text-red-400 mx-auto mb-3" />
        <p className="text-sm text-red-600">{error}</p>
      </div>
    </Layout>
  );
  if (!profile) return null;

  return (
    <Layout>
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="card card-body">
          {editing ? (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-gray-900">Edit Profile</h2>
                <div className="flex gap-2">
                  <button onClick={() => setEditing(false)} className="btn-secondary text-sm">
                    <X className="w-4 h-4 mr-1.5" />Cancel
                  </button>
                  <button onClick={handleSave} disabled={saving} className="btn-primary text-sm">
                    {saving ? <Spinner className="w-4 h-4" /> : <><Check className="w-4 h-4 mr-1.5" />Save</>}
                  </button>
                </div>
              </div>
              <Input label="Full Name" value={editForm.name} onChange={e => setEditForm(f => ({ ...f, name: e.target.value }))} />
              <Select label="Role" value={editForm.role} onChange={e => setEditForm(f => ({ ...f, role: e.target.value }))}>
                {ROLES.map(r => <option key={r}>{r}</option>)}
              </Select>
              <Textarea label="Bio" value={editForm.bio} onChange={e => setEditForm(f => ({ ...f, bio: e.target.value }))} rows={4} placeholder="Describe your background and specialties..." />
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">Skills & Trades</label>
                <div className="flex gap-2">
                  <select
                    className="input-field flex-1"
                    value={skillInput}
                    onChange={e => setSkillInput(e.target.value)}
                  >
                    <option value="">Select a trade...</option>
                    {TRADE_OPTIONS.map(t => <option key={t}>{t}</option>)}
                  </select>
                  <button type="button" onClick={addSkill} className="btn-secondary shrink-0">Add</button>
                </div>
                <div className="flex flex-wrap gap-2 mt-2">
                  {editForm.skills.map(s => (
                    <span key={s} className="inline-flex items-center gap-1 px-3 py-1 bg-primary-50 text-primary-700 text-xs font-medium rounded-full">
                      {s}
                      <button onClick={() => removeSkill(s)} className="hover:text-red-500 transition-colors ml-1">
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-start gap-5">
              <div className="w-16 h-16 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center text-2xl font-bold shrink-0">
                {profile.name.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h1 className="text-xl font-bold text-gray-900">{profile.name}</h1>
                    <div className="flex items-center gap-2 mt-1">
                      <RoleBadge role={profile.role} />
                      <span className="text-xs text-gray-400">Member since {new Date(profile.createdAt).getFullYear()}</span>
                    </div>
                  </div>
                  {isOwn && (
                    <button onClick={startEdit} className="btn-secondary text-xs shrink-0">
                      <Edit2 className="w-3.5 h-3.5 mr-1.5" />Edit
                    </button>
                  )}
                </div>

                {profile.bio && (
                  <p className="text-sm text-gray-600 mt-3 leading-relaxed">{profile.bio}</p>
                )}

                {profile.skills?.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-3">
                    {profile.skills.map(s => (
                      <span key={s} className="px-2.5 py-1 bg-gray-100 text-gray-600 text-xs font-medium rounded-full">{s}</span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-3 gap-4">
          {[
            { icon: Briefcase, label: 'Jobs Posted', value: profile.stats?.jobsPosted ?? 0 },
            { icon: Star, label: 'Bids Won', value: profile.stats?.bidsAccepted ?? 0 },
            { icon: User, label: 'Bids Submitted', value: profile.stats?.bidsSubmitted ?? 0 },
          ].map(({ icon: Icon, label, value }) => (
            <div key={label} className="card card-body text-center py-4">
              <Icon className="w-5 h-5 text-primary-500 mx-auto mb-1" />
              <div className="text-xl font-bold text-gray-900">{value}</div>
              <div className="text-xs text-gray-500">{label}</div>
            </div>
          ))}
        </div>

        {profile.bids?.length > 0 && (
          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Bid History</h2>
            <div className="space-y-3">
              {profile.bids.map(bid => (
                <Link key={bid.id} to={`/jobs/${bid.jobId}`} className="card card-body block hover:shadow-md hover:border-primary-200 transition-all duration-200">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="badge bg-gray-100 text-gray-600">{bid.jobTrade}</span>
                        <StatusBadge status={bid.status} />
                      </div>
                      <h3 className="text-sm font-semibold text-gray-900 truncate">{bid.jobTitle}</h3>
                      <div className="flex items-center gap-3 mt-1 text-xs text-gray-500">
                        <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{bid.jobCity}</span>
                        <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{new Date(bid.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-sm font-bold text-gray-900">${bid.price.toLocaleString()}</div>
                      <div className="text-xs text-gray-500">{bid.timeline}</div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {profile.bids?.length === 0 && (
          <EmptyState
            icon={Briefcase}
            title="No bids yet"
            description="This user hasn't submitted any bids."
          />
        )}
      </div>
    </Layout>
  );
}
