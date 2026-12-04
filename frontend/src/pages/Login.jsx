import { useState } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useUser } from '../context/UserContext';

/**
 * Modern Citizen Login page matching JanSarthi SaaS design tokens.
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
    <div className="bg-slate-50 py-12 px-4 sm:px-6 lg:px-8 flex items-center justify-center min-h-[calc(100vh-12rem)]">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-card space-y-6"
      >
        <div className="space-y-2 text-center">
          <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-100 text-royal-blue flex items-center justify-center mx-auto">
            <span className="material-symbols-outlined text-[26px]" aria-hidden="true">
              login
            </span>
          </div>
          <h1 className="font-headline text-headline-md text-slate-900">
            {t('Citizen Login', 'नागरिक लॉगिन')}
          </h1>
          <p className="font-body text-body-md text-slate-600">
            {t(
              'Access your bookmarked schemes, scholarships, and eligibility checklists.',
              'अपनी बुकमार्क की गई योजनाओं, छात्रवृत्तियों और पात्रता सूचियों तक पहुँचें।'
            )}
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 font-body text-body-sm flex items-start gap-2"
          >
            <span className="material-symbols-outlined text-[18px] shrink-0" aria-hidden="true">
              error
            </span>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="login-identifier"
              className="block font-body text-label-lg text-slate-800"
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
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 font-body text-body-md text-slate-900 placeholder:text-slate-400 focus:border-royal-blue focus:ring-2 focus:ring-royal-blue/20"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="login-password"
              className="block font-body text-label-lg text-slate-800"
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
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 font-body text-body-md text-slate-900 placeholder:text-slate-400 focus:border-royal-blue focus:ring-2 focus:ring-royal-blue/20"
            />
          </div>

          <motion.button
            whileTap={{ scale: 0.98 }}
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-light-primary text-white font-body text-label-lg shadow-sm hover:bg-royal-blue transition-colors"
          >
            <span>{t('Sign In', 'साइन इन करें')}</span>
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              arrow_forward
            </span>
          </motion.button>
        </form>

        <p className="text-center font-body text-body-sm text-slate-600">
          {t("Don't have a citizen account?", 'क्या आपका नागरिक खाता नहीं है?')}{' '}
          <Link
            to="/register"
            className="font-label text-label-lg text-royal-blue hover:underline"
          >
            {t('Register here', 'यहाँ पंजीकरण करें')}
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
