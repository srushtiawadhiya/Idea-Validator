
import { useEffect, useState } from 'react';
import { UserRound, LockKeyhole, Save } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../lib/api.js';

export default function Profile() {
  const { user, updateProfile } = useAuth();

  const [name, setName] = useState(user?.name || '');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMessage, setProfileMessage] = useState('');
  const [profileError, setProfileError] = useState('');

  const [currentPassword, setCurrentPassword] = useState('');
  const [passwordFieldErrors, setPasswordFieldErrors] = useState({});
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState('');
  const [passwordError, setPasswordError] = useState('');

  useEffect(() => {
    setName(user?.name || '');
  }, [user?.name]);

  async function handleProfileSubmit(e) {
    e.preventDefault();
    setProfileMessage('');
    setProfileError('');

    try {
      setSavingProfile(true);

      await updateProfile({ name });

      setProfileMessage('Profile updated successfully.');
    } catch (err) {
      setProfileError(err.message);
    } finally {
      setSavingProfile(false);
    }
  }

  async function handlePasswordSubmit(e) {
  e.preventDefault();

  setPasswordMessage('');
  setPasswordError('');
  setPasswordFieldErrors({});

  if (newPassword !== confirmPassword) {
    setPasswordFieldErrors({
      confirmPassword: 'Passwords do not match.',
    });
    return;
  }

  try {
    setSavingPassword(true);

    const data = await api.patch('/auth/password', {
      currentPassword,
      newPassword,
    });

    setPasswordMessage(data.message);

    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
  } catch (err) {
    if (err.code === 'INVALID_CURRENT_PASSWORD') {
      setPasswordFieldErrors({
        currentPassword: 'Your current password is incorrect.',
      });
    } else if (err.fields?.length) {
      const errors = {};

      err.fields.forEach((field) => {
        errors[field.path] = field.message;
      });

      setPasswordFieldErrors(errors);
    } else {
      setPasswordError(err.message);
    }
  } finally {
    setSavingPassword(false);
  }
}

  return (
    <main className="min-h-screen bg-paper text-ink px-4 sm:px-6 py-10">
      <div className="max-w-3xl mx-auto">

        <div className="mb-8">
          <p className="font-mono text-xs uppercase tracking-widest text-slate mb-2">
            Account Settings
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold">
            My Profile
          </h1>
          <p className="text-slate mt-2">
            Manage your personal information and account security.
          </p>
        </div>

        {/* Personal Information */}
        <section className="bg-paper-dim border border-hairline rounded-xl p-5 sm:p-7 mb-6">
          <div className="flex items-center gap-3 mb-6">
            <UserRound size={21} />
            <h2 className="font-display text-xl font-semibold">
              Personal Information
            </h2>
          </div>

          <form onSubmit={handleProfileSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium mb-2">
                Full Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                minLength={2}
                maxLength={100}
                required
                className="w-full bg-paper border border-hairline rounded-lg px-4 py-3 text-ink outline-none focus:border-ledger"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Email Address
              </label>
              <input
                type="email"
                value={user?.email || ''}
                readOnly
                className="w-full bg-paper border border-hairline rounded-lg px-4 py-3 text-slate cursor-not-allowed"
              />
              <p className="text-xs text-slate mt-2">
                Your registered email address cannot be changed here.
              </p>
            </div>

            {profileError && (
              <p className="text-sm text-rust">{profileError}</p>
            )}

            {profileMessage && (
              <p className="text-sm text-ledger">{profileMessage}</p>
            )}

            <button
              type="submit"
              disabled={savingProfile || name.trim().length < 2}
              className="flex items-center gap-2 bg-ink text-paper px-5 py-3 rounded-lg text-sm font-medium hover:opacity-90 disabled:opacity-50"
            >
              <Save size={16} />
              {savingProfile ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </section>

        {/* Change Password */}
        <section className="bg-paper-dim border border-hairline rounded-xl p-5 sm:p-7">
          <div className="flex items-center gap-3 mb-6">
            <LockKeyhole size={21} />
            <h2 className="font-display text-xl font-semibold">
              Change Password
            </h2>
          </div>

          <form onSubmit={handlePasswordSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium mb-2">
                Current Password
              </label>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
                autoComplete="current-password"
               className={`w-full bg-paper border rounded-lg px-4 py-3 text-ink outline-none focus:border-ledger ${
  passwordFieldErrors.currentPassword
    ? 'border-rust'
    : 'border-hairline'
}`}
              />
              {passwordFieldErrors.currentPassword && (
  <p className="text-sm text-rust mt-2">
    {passwordFieldErrors.currentPassword}
  </p>
)}
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                New Password
              </label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                minLength={8}
                maxLength={128}
                required
                autoComplete="new-password"
                className={`w-full bg-paper border rounded-lg px-4 py-3 text-ink outline-none focus:border-ledger ${
  passwordFieldErrors.newPassword
    ? 'border-rust'
    : 'border-hairline'
}`} />
{passwordFieldErrors.newPassword && (
  <p className="text-sm text-rust mt-2">
    {passwordFieldErrors.newPassword}
  </p>
)}
              <p className="text-xs text-slate mt-2">
                Minimum 8 characters, including at least one letter and one number.
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Confirm New Password
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                autoComplete="new-password"
                className={`w-full bg-paper border rounded-lg px-4 py-3 text-ink outline-none focus:border-ledger ${
                 passwordFieldErrors.confirmPassword
                 ? 'border-rust'
                 : 'border-hairline'
                }`} /> 
            {passwordFieldErrors.confirmPassword && (
              <p className="text-sm text-rust mt-2">
              {passwordFieldErrors.confirmPassword}
             </p>
            )}
            </div>

            {passwordError && (
              <p className="text-sm text-rust">{passwordError}</p>
            )}

            {passwordMessage && (
              <p className="text-sm text-ledger">{passwordMessage}</p>
            )}

            <button
              type="submit"
              disabled={savingPassword}
              className="flex items-center gap-2 bg-ink text-paper px-5 py-3 rounded-lg text-sm font-medium hover:opacity-90 disabled:opacity-50"
            >
              <LockKeyhole size={16} />
              {savingPassword ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        </section>

      </div>
    </main>
  );
}
