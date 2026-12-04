import { useState } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useUser } from '../context/UserContext';
import { STATES_AND_UTS } from '../data/schemesData';

/**
 * Modern Citizen Registration page matching JanSarthi SaaS design tokens.
 */
export default function Register() {
  const { t } = useLanguage();
  const { login } = useUser();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [stateSlug, setStateSlug] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || password.length < 6) {
      setError(
        t(
          'Please fill in your name, email/mobile, and a password of at least 6 characters.',
          'कृपया अपना नाम, ईमेल/मोबाइल और कम से कम 6 अक्षरों का पासवर्ड दर्ज करें।'
        )
      );
      return;
    }
    setError('');
    login({
      name: name.trim(),
      identifier: email.trim(),
      state: stateSlug,
    });
    navigate(stateSlug ? `/explore?state=${stateSlug}` : '/explore');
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
              person_add
            </span>
          </div>
          <h1 className="font-headline text-headline-md text-slate-900">
            {t('Create Citizen Account', 'नागरिक खाता बनाएँ')}
          </h1>
          <p className="font-body text-body-md text-slate-600">
            {t(
              'Save schemes & scholarships for your state and keep document checklists handy.',
              'अपने राज्य की योजनाएँ व छात्रवृत्तियाँ सहेजें और दस्तावेज़ सूची तैयार रखें।'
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
              htmlFor="register-name"
              className="block font-body text-label-lg text-slate-800"
            >
              {t('Full Name', 'पूरा नाम')}
            </label>
            <input
              id="register-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t('e.g. Aarav Sharma', 'उदा. आरव शर्मा')}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 font-body text-body-md text-slate-900 placeholder:text-slate-400 focus:border-royal-blue focus:ring-2 focus:ring-royal-blue/20"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="register-email"
              className="block font-body text-label-lg text-slate-800"
            >
              {t('Email or Mobile Number', 'ईमेल या मोबाइल नंबर')}
            </label>
            <input
              id="register-email"
              type="text"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t('citizen@example.in', 'citizen@example.in')}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 font-body text-body-md text-slate-900 placeholder:text-slate-400 focus:border-royal-blue focus:ring-2 focus:ring-royal-blue/20"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="register-state"
              className="block font-body text-label-lg text-slate-800"
            >
              {t('Home State / UT (Optional)', 'निवास राज्य / केंद्र शासित प्रदेश (वैकल्पिक)')}
            </label>
            <select
              id="register-state"
              value={stateSlug}
              onChange={(e) => setStateSlug(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 font-body text-body-md text-slate-800 focus:border-royal-blue focus:ring-2 focus:ring-royal-blue/20"
            >
              <option value="">{t('Select State / UT', 'राज्य / केंद्र शासित प्रदेश चुनें')}</option>
              {STATES_AND_UTS.map((st) => (
                <option key={st.slug} value={st.slug}>
                  {t(st.en, st.hi)}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="register-password"
              className="block font-body text-label-lg text-slate-800"
            >
              {t('Create Password', 'पासवर्ड बनाएँ')}
            </label>
            <input
              id="register-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t('Minimum 6 characters', 'कम से कम 6 अक्षर')}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 font-body text-body-md text-slate-900 placeholder:text-slate-400 focus:border-royal-blue focus:ring-2 focus:ring-royal-blue/20"
            />
          </div>

          <motion.button
            whileTap={{ scale: 0.98 }}
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-light-primary text-white font-body text-label-lg shadow-sm hover:bg-royal-blue transition-colors"
          >
            <span>{t('Register Free', 'निःशुल्क पंजीकरण करें')}</span>
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              arrow_forward
            </span>
          </motion.button>
        </form>

        <p className="text-center font-body text-body-sm text-slate-600">
          {t('Already registered?', 'पहले से पंजीकृत हैं?')}{' '}
          <Link
            to="/login"
            className="font-label text-label-lg text-royal-blue hover:underline"
          >
            {t('Login here', 'यहाँ लॉगिन करें')}
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
