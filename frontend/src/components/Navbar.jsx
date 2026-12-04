import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import jansarthiLogo from '../assets/jansarthi logo.png';
import { useLanguage } from '../context/LanguageContext';
import { useUser } from '../context/UserContext';
import { BENEFICIARY_GROUPS } from '../data/schemesData';

/**
 * Modern sticky bilingual SaaS navigation bar with animated route indicators,
 * category dropdown, user profile menu, and responsive mobile drawer.
 */
export default function Navbar() {
  const { lang, setLang, t } = useLanguage();
  const { user, logout, savedIds } = useUser();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [catMenuOpen, setCatMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const catMenuRef = useRef(null);
  const profileMenuRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handleOutside = (e) => {
      if (catMenuRef.current && !catMenuRef.current.contains(e.target)) {
        setCatMenuOpen(false);
      }
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target)) {
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const handleHashLink = (e, hash) => {
    e.preventDefault();
    setMobileOpen(false);
    setCatMenuOpen(false);
    if (hash === '#contact') {
      const el = document.querySelector(hash);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    if (location.pathname !== '/') {
      navigate(`/${hash}`);
      setTimeout(() => {
        const el = document.querySelector(hash);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 120);
    } else {
      const el = document.querySelector(hash);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const navItems = [
    { to: '/', label: t('Home', 'होम'), end: true },
    { to: '/explore', label: t('Explore Schemes', 'योजनाएँ देखें') },
    { to: '/scholarships', label: t('Scholarships', 'छात्रवृत्ति') },
    { to: '/states', label: t('States', 'राज्य') },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/90 shadow-soft">
      {/* Subtle Tiranga accent bar */}
      <div className="grid grid-cols-3 h-[3px] w-full" aria-hidden="true">
        <div className="bg-tiranga-saffron" />
        <div className="bg-tiranga-white" />
        <div className="bg-tiranga-green" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-2.5 shrink-0 group"
        >
          <img
            src={jansarthiLogo}
            alt=""
            aria-hidden="true"
            className="h-9 sm:h-10 w-auto object-contain shrink-0 transition-transform duration-200 group-hover:scale-105"
          />
          <div className="flex flex-col">
            <span className="font-headline text-headline-sm text-light-primary leading-none tracking-tight">
              {t('JanSarthi', 'जनसारथी')}
            </span>
            <span className="font-body text-[11px] font-medium text-slate-500 leading-none mt-1">
              {t('Citizen Scheme Portal', 'नागरिक योजना पोर्टल')}
            </span>
          </div>
        </Link>

        {/* Primary Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-1" aria-label="Main navigation">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `relative px-3 py-2 rounded-lg font-body text-label-lg transition-colors duration-150 ${
                  isActive
                    ? 'text-royal-blue'
                    : 'text-slate-600 hover:text-light-primary hover:bg-slate-50'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span>{item.label}</span>
                  {isActive && (
                    <motion.span
                      layoutId="navbar-active-indicator"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-x-2 -bottom-[14px] h-[2.5px] rounded-full bg-royal-blue"
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}

          {/* Categories Dropdown */}
          <div className="relative" ref={catMenuRef}>
            <button
              type="button"
              onClick={() => setCatMenuOpen((prev) => !prev)}
              aria-expanded={catMenuOpen}
              className={`inline-flex items-center gap-1 px-3 py-2 rounded-lg font-body text-label-lg transition-colors duration-150 ${
                catMenuOpen
                  ? 'text-royal-blue bg-blue-50/70'
                  : 'text-slate-600 hover:text-light-primary hover:bg-slate-50'
              }`}
            >
              <span>{t('Categories', 'श्रेणियाँ')}</span>
              <span
                className={`material-symbols-outlined text-[18px] transition-transform duration-150 ${
                  catMenuOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              >
                expand_more
              </span>
            </button>

            <AnimatePresence>
              {catMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.97 }}
                  transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute left-0 mt-2 w-72 bg-white border border-slate-200 rounded-2xl shadow-xl p-2 z-50"
                >
                  <div className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    {t('Beneficiary Groups', 'लाभार्थी वर्ग')}
                  </div>
                  {BENEFICIARY_GROUPS.map((group) => (
                    <Link
                      key={group.id}
                      to={`/explore?beneficiary=${group.id}`}
                      onClick={() => setCatMenuOpen(false)}
                      className="flex items-start gap-3 px-3 py-2.5 rounded-xl hover:bg-blue-50/70 transition-colors group"
                    >
                      <div className="w-8 h-8 rounded-lg bg-blue-50 text-royal-blue flex items-center justify-center shrink-0 group-hover:bg-royal-blue group-hover:text-white transition-colors">
                        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                          {group.icon}
                        </span>
                      </div>
                      <div className="min-w-0">
                        <div className="font-title text-body-md font-semibold text-slate-900">
                          {t(group.en, group.hi)}
                        </div>
                        <div className="font-body text-[12px] text-slate-500 truncate">
                          {group.subcategories.length} {t('categories', 'श्रेणियाँ')}
                        </div>
                      </div>
                    </Link>
                  ))}
                  <div className="mt-1 pt-1.5 border-t border-slate-100">
                    <a
                      href="#categories"
                      onClick={(e) => handleHashLink(e, '#categories')}
                      className="flex items-center justify-between px-3 py-2 rounded-xl text-label-lg text-royal-blue hover:bg-blue-50/70 transition-colors"
                    >
                      <span>{t('Multi-Select Categories', 'बहु-श्रेणी चयन')}</span>
                      <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                        arrow_forward
                      </span>
                    </a>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <a
            href="#why-jansathi"
            onClick={(e) => handleHashLink(e, '#why-jansathi')}
            className="px-3 py-2 rounded-lg font-body text-label-lg text-slate-600 hover:text-light-primary hover:bg-slate-50 transition-colors duration-150"
          >
            {t('About Us', 'हमारे बारे में')}
          </a>

          <a
            href="#contact"
            onClick={(e) => handleHashLink(e, '#contact')}
            className="px-3 py-2 rounded-lg font-body text-label-lg text-slate-600 hover:text-light-primary hover:bg-slate-50 transition-colors duration-150"
          >
            {t('Contact', 'संपर्क')}
          </a>
        </nav>

        {/* Right Controls: Language Switcher + Auth / Profile */}
        <div className="flex items-center gap-2.5">
          {/* Bilingual Switcher */}
          <div
            className="inline-flex items-center rounded-full border border-slate-200 bg-slate-100/80 p-0.5"
            role="group"
            aria-label="Language switcher"
          >
            <button
              type="button"
              id="lang-en"
              onClick={() => setLang('en')}
              aria-pressed={lang === 'en'}
              className={`px-2.5 py-1 rounded-full font-body text-label-md transition-all duration-150 ${
                lang === 'en'
                  ? 'bg-white text-light-primary shadow-sm'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              id="lang-hi"
              onClick={() => setLang('hi')}
              aria-pressed={lang === 'hi'}
              className={`px-2.5 py-1 rounded-full font-body text-label-md transition-all duration-150 ${
                lang === 'hi'
                  ? 'bg-white text-light-primary shadow-sm'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              हिंदी
            </button>
          </div>

          {user ? (
            <div className="hidden sm:flex items-center gap-2" ref={profileMenuRef}>
              <Link
                to="/explore?saved=true"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-blue-50 text-royal-blue border border-blue-200/70 font-body text-label-lg hover:bg-blue-100/70 transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  bookmark
                </span>
                <span>{t('Saved', 'सहेजी गई')}</span>
                <span className="px-1.5 py-0.5 rounded-full bg-light-primary text-white text-[11px] font-semibold tabular-nums leading-none">
                  {savedIds.length}
                </span>
              </Link>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setProfileMenuOpen((prev) => !prev)}
                  aria-expanded={profileMenuOpen}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-800 font-body text-label-lg hover:bg-slate-50 transition-colors"
                >
                  <span className="w-6 h-6 rounded-full bg-light-primary text-white text-[12px] font-semibold inline-flex items-center justify-center uppercase">
                    {user.name?.[0] || 'C'}
                  </span>
                  <span className="max-w-[96px] truncate">{user.name}</span>
                  <span className="material-symbols-outlined text-[16px] text-slate-400" aria-hidden="true">
                    expand_more
                  </span>
                </button>

                <AnimatePresence>
                  {profileMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.97 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 mt-2 w-56 bg-white border border-slate-200 rounded-2xl shadow-xl p-2 z-50"
                    >
                      <div className="px-3 py-2 border-b border-slate-100">
                        <div className="font-title text-body-md font-semibold text-slate-900 truncate">
                          {user.name}
                        </div>
                        <div className="font-body text-[12px] text-slate-500 truncate">
                          {user.identifier}
                        </div>
                      </div>
                      <Link
                        to="/explore?saved=true"
                        onClick={() => setProfileMenuOpen(false)}
                        className="mt-1 flex items-center gap-2 px-3 py-2 rounded-xl font-body text-body-md text-slate-700 hover:bg-slate-50"
                      >
                        <span className="material-symbols-outlined text-[18px] text-royal-blue" aria-hidden="true">
                          bookmarks
                        </span>
                        {t('Saved Bookmarks', 'सहेजी गई योजनाएँ')}
                      </Link>
                      <button
                        type="button"
                        onClick={() => {
                          setProfileMenuOpen(false);
                          logout();
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-xl font-body text-body-md text-red-600 hover:bg-red-50 transition-colors"
                      >
                        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                          logout
                        </span>
                        {t('Logout', 'लॉगआउट')}
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-2">
              <Link
                to="/login"
                className="inline-flex items-center justify-center px-4 py-2 rounded-xl bg-white text-light-primary border border-slate-200 font-body text-label-lg hover:bg-slate-50 hover:border-slate-300 transition-colors"
              >
                {t('Login', 'लॉगिन')}
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center justify-center px-4 py-2 rounded-xl bg-light-primary text-white font-body text-label-lg shadow-sm hover:bg-royal-blue transition-colors"
              >
                {t('Register', 'पंजीकरण')}
              </Link>
            </div>
          )}

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={t('Toggle navigation menu', 'नेविगेशन मेनू खोलें')}
            aria-expanded={mobileOpen}
            className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
          >
            <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
              {mobileOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>
      </div>

      {/* Animated Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="lg:hidden overflow-hidden border-t border-slate-200 bg-white"
          >
            <div className="px-4 py-4 space-y-2">
              <nav className="flex flex-col space-y-1" aria-label="Mobile navigation">
                <Link
                  to="/"
                  onClick={() => setMobileOpen(false)}
                  className="px-3 py-2.5 rounded-xl font-body text-label-lg text-slate-800 hover:bg-slate-50"
                >
                  {t('Home', 'होम')}
                </Link>
                <Link
                  to="/explore"
                  onClick={() => setMobileOpen(false)}
                  className="px-3 py-2.5 rounded-xl font-body text-label-lg text-slate-800 hover:bg-slate-50"
                >
                  {t('Explore Schemes', 'योजनाएँ देखें')}
                </Link>
                <Link
                  to="/scholarships"
                  onClick={() => setMobileOpen(false)}
                  className="px-3 py-2.5 rounded-xl font-body text-label-lg text-slate-800 hover:bg-slate-50"
                >
                  {t('Scholarships', 'छात्रवृत्ति')}
                </Link>
                <Link
                  to="/states"
                  onClick={() => setMobileOpen(false)}
                  className="px-3 py-2.5 rounded-xl font-body text-label-lg text-slate-800 hover:bg-slate-50"
                >
                  {t('States', 'राज्य')}
                </Link>
                <a
                  href="#categories"
                  onClick={(e) => handleHashLink(e, '#categories')}
                  className="px-3 py-2.5 rounded-xl font-body text-label-lg text-slate-800 hover:bg-slate-50"
                >
                  {t('Categories', 'श्रेणियाँ')}
                </a>
                <a
                  href="#why-jansathi"
                  onClick={(e) => handleHashLink(e, '#why-jansathi')}
                  className="px-3 py-2.5 rounded-xl font-body text-label-lg text-slate-800 hover:bg-slate-50"
                >
                  {t('About Us', 'हमारे बारे में')}
                </a>
                <a
                  href="#contact"
                  onClick={(e) => handleHashLink(e, '#contact')}
                  className="px-3 py-2.5 rounded-xl font-body text-label-lg text-slate-800 hover:bg-slate-50"
                >
                  {t('Contact', 'संपर्क')}
                </a>
              </nav>

              <div className="pt-3 border-t border-slate-100 flex items-center gap-2">
                {user ? (
                  <>
                    <Link
                      to="/explore?saved=true"
                      onClick={() => setMobileOpen(false)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-50 text-royal-blue font-body text-label-lg"
                    >
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        bookmark
                      </span>
                      <span>
                        {t('Saved', 'सहेजी गई')} ({savedIds.length})
                      </span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        logout();
                        setMobileOpen(false);
                      }}
                      className="flex-1 inline-flex items-center justify-center px-4 py-2.5 rounded-xl border border-slate-200 font-body text-label-lg text-slate-800"
                    >
                      {t('Logout', 'लॉगआउट')}
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      to="/login"
                      onClick={() => setMobileOpen(false)}
                      className="flex-1 inline-flex items-center justify-center px-4 py-2.5 rounded-xl border border-slate-200 text-light-primary font-body text-label-lg"
                    >
                      {t('Login', 'लॉगिन')}
                    </Link>
                    <Link
                      to="/register"
                      onClick={() => setMobileOpen(false)}
                      className="flex-1 inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-light-primary text-white font-body text-label-lg"
                    >
                      {t('Register', 'पंजीकरण')}
                    </Link>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
