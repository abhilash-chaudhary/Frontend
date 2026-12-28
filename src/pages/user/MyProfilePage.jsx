import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Save } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { SUPPORTED_STATES } from '../../services/api';
import { PageHeader } from '../../components/common/PageHeader';
import { Input } from '../../components/common/Input';
import { Select } from '../../components/common/Select';
import { Button } from '../../components/common/Button';

export function MyProfilePage() {
  const { t } = useTranslation();
  const { user, updateProfile, loading } = useAuth();

  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [state, setState] = useState(user?.state || '');
  const [interests, setInterests] = useState(user?.interests || '');

  useEffect(() => {
    setName(user?.name || '');
    setEmail(user?.email || '');
    setState(user?.state || '');
    setInterests(user?.interests || '');
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error('Full name is required.');
      return;
    }
    try {
      await updateProfile({ name, email, state, interests });
      toast.success('Profile updated.');
    } catch (err) {
      toast.error(err?.response?.data?.message || err?.message || 'Could not update profile.');
    }
  };

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Citizen Profile"
        title={t('profile.viewTitle')}
        description="Your name and email are synced with the backend. Your state and interests are used to match recommended schemes via RAG."
      />

      <form
        onSubmit={handleSubmit}
        className="max-w-2xl space-y-5 border border-line bg-surface p-6 sm:p-8"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Full Name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <Input
            label="Email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div className="border-t border-line pt-5">
          <p className="mb-3 font-mono text-[9px] font-medium uppercase tracking-micro text-muted">
            Recommendation Matching Preferences
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            <Select
              label="State"
              value={state}
              onChange={(e) => setState(e.target.value)}
              options={[
                { value: '', label: 'All supported states' },
                ...SUPPORTED_STATES.map((s) => ({ value: s, label: s })),
              ]}
            />
            <Input
              label="Interests / Category"
              placeholder="e.g. student scholarship, farmer, women"
              value={interests}
              onChange={(e) => setInterests(e.target.value)}
            />
          </div>
        </div>

        <div className="flex justify-end border-t border-line pt-5">
          <Button type="submit" variant="primary" loading={loading}>
            <Save className="h-3.5 w-3.5" />
            <span>Save Profile</span>
          </Button>
        </div>
      </form>
    </div>
  );
}
