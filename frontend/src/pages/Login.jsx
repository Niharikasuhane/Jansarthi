import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useUser } from '../context/UserContext';

/**
 * Citizen Login page matching the Jansathi design tokens.
 */
export default function Login() {
  const { t } = useLanguage();
  const { login } = useUser();
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!identifier.trim() || password.length < 6) {
      setError(
        t(
          'Please enter a valid mobile/email and a password of at least 6 characters.',
          'कृपया मान्य मोबाइल/ईमेल और कम से कम 6 अक्षरों का पासवर्ड दर्ज करें।'
        )
      );
      return;
    }
    setError('');
    const displayName = identifier.includes('@')
      ? identifier.split('@')[0]
      : identifier.trim();
    login({ name: displayName, identifier: identifier.trim() });
    navigate('/explore');
  };

  return (
    <div className="bg-light-surface py-12 px-4 sm:px-6 lg:px-8 flex items-center justify-center min-h-[calc(100vh-12rem)]">
      <div className="w-full max-w-md bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 sm:p-8 shadow-sm space-y-6">
        <div className="space-y-2 text-center">
          <div className="w-12 h-12 rounded-lg bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center mx-auto">
            <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
              login
            </span>
          </div>
          <h1 className="font-headline text-headline-md text-light-on-surface">
            {t('Citizen Login', 'नागरिक लॉगिन')}
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            {t(
              'Access your bookmarked schemes and saved eligibility checklists.',
              'अपनी बुकमार्क की गई योजनाओं और पात्रता सूचियों तक पहुँचें।'
            )}
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="p-3 rounded-md bg-light-error-container text-light-on-error-container font-body text-body-sm flex items-start gap-2"
          >
            <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">
              error
            </span>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="login-identifier"
              className="block font-body text-label-lg text-light-on-surface"
            >
              {t('Email or Mobile Number', 'ईमेल या मोबाइल नंबर')}
            </label>
            <input
              id="login-identifier"
              type="text"
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder={t('citizen@example.in or 9876543210', 'citizen@example.in या 9876543210')}
              className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-3.5 py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-2 focus:ring-light-primary/20"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="login-password"
              className="block font-body text-label-lg text-light-on-surface"
            >
              {t('Password', 'पासवर्ड')}
            </label>
            <input
              id="login-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-3.5 py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-2 focus:ring-light-primary/20"
            />
          </div>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md bg-light-primary text-light-on-primary font-body text-label-lg shadow-sm hover:bg-light-primary-container transition-colors duration-state-change"
          >
            <span>{t('Sign In', 'साइन इन करें')}</span>
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              arrow_forward
            </span>
          </button>
        </form>

        <p className="text-center font-body text-body-sm text-light-on-surface-variant">
          {t("Don't have a citizen account?", 'क्या आपका नागरिक खाता नहीं है?')}{' '}
          <Link
            to="/register"
            className="font-label text-label-lg text-light-primary hover:underline"
          >
            {t('Register here', 'यहाँ पंजीकरण करें')}
          </Link>
        </p>
      </div>
    </div>
  );
}
