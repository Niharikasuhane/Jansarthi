import { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import jansarthiLogo from '../assets/jansarthi logo.png';
import { useLanguage } from '../context/LanguageContext';
import { useUser } from '../context/UserContext';

/**
 * Sticky bilingual navigation header matching the Jansathi design tokens.
 */
export default function Navbar() {
  const { lang, setLang, t } = useLanguage();
  const { user, logout, savedIds } = useUser();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleHashLink = (e, hash) => {
    e.preventDefault();
    setMobileOpen(false);
    if (location.pathname !== '/') {
      navigate(`/${hash}`);
      setTimeout(() => {
        const el = document.querySelector(hash);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 80);
    } else {
      const el = document.querySelector(hash);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const navLinkClass = ({ isActive }) =>
    `font-body text-label-lg py-5 transition-colors duration-state-change ${
      isActive
        ? 'text-light-primary border-b-2 border-light-primary'
        : 'text-light-on-surface-variant hover:text-light-primary'
    }`;

  return (
    <header className="sticky top-0 z-30 bg-light-surface-container-lowest border-b border-light-outline-variant">
      <div className="grid grid-cols-3 h-1 w-full" aria-hidden="true">
        <div className="bg-tiranga-saffron" />
        <div className="bg-tiranga-white" />
        <div className="bg-tiranga-green" />
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-gutter-md">
        {/* Brand */}
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-gutter-sm shrink-0"
        >
          <img
            src={jansarthiLogo}
            alt=""
            aria-hidden="true"
            className="h-9 sm:h-10 w-auto object-contain shrink-0"
          />
          <div className="flex flex-col">
            <span className="font-headline text-headline-sm text-light-on-surface leading-none">
              {t('Jansarthi', 'जनसारथी')}
            </span>
            <span className="font-body text-label-md text-light-on-surface-variant leading-none mt-0.5">
              {t('Citizen Scheme Portal', 'नागरिक योजना पोर्टल')}
            </span>
          </div>
        </Link>

        {/* Primary Nav (Desktop) */}
        <nav className="hidden lg:flex items-center gap-gutter-lg" aria-label="Main navigation">
          <NavLink to="/" end className={navLinkClass}>
            {t('Home', 'होम')}
          </NavLink>
          <NavLink to="/explore" className={navLinkClass}>
            {t('Explore Schemes', 'योजनाएँ देखें')}
          </NavLink>
          <NavLink to="/states" className={navLinkClass}>
            {t('States', 'राज्य')}
          </NavLink>
          <a
            href="#categories"
            onClick={(e) => handleHashLink(e, '#categories')}
            className="font-body text-label-lg text-light-on-surface-variant hover:text-light-primary py-5 transition-colors duration-state-change"
          >
            {t('Categories', 'श्रेणियाँ')}
          </a>
          <a
            href="#why-jansathi"
            onClick={(e) => handleHashLink(e, '#why-jansathi')}
            className="font-body text-label-lg text-light-on-surface-variant hover:text-light-primary py-5 transition-colors duration-state-change"
          >
            {t('About Us', 'हमारे बारे में')}
          </a>
        </nav>

        {/* Right Controls: Language Switcher + Auth */}
        <div className="flex items-center gap-gutter-sm">
          {/* Bilingual Switcher */}
          <div
            className="inline-flex items-center rounded-full border border-light-outline-variant bg-light-surface-container-low p-0.5"
            role="group"
            aria-label="Language switcher"
          >
            <button
              type="button"
              id="lang-en"
              onClick={() => setLang('en')}
              aria-pressed={lang === 'en'}
              className={`px-2.5 py-1 rounded-full font-body text-label-md transition-colors duration-state-change ${
                lang === 'en'
                  ? 'bg-light-secondary-container text-light-on-secondary-container'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              id="lang-hi"
              onClick={() => setLang('hi')}
              aria-pressed={lang === 'hi'}
              className={`px-2.5 py-1 rounded-full font-body text-label-md transition-colors duration-state-change ${
                lang === 'hi'
                  ? 'bg-light-secondary-container text-light-on-secondary-container'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              हिंदी
            </button>
          </div>

          {user ? (
            <div className="hidden sm:flex items-center gap-gutter-sm">
              <Link
                to="/explore?saved=true"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md bg-light-secondary-container text-light-on-secondary-container font-body text-label-lg hover:bg-success-container transition-colors duration-state-change"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  bookmark
                </span>
                <span>{t('Saved', 'सहेजी गई')}</span>
                <span className="px-1.5 py-0.5 rounded-full bg-light-primary text-light-on-primary text-label-md tabular-nums leading-none">
                  {savedIds.length}
                </span>
              </Link>
              <button
                type="button"
                onClick={logout}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-md bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant font-body text-label-lg hover:bg-light-surface-container-low transition-colors duration-state-change"
                title={user.name}
              >
                <span className="max-w-[100px] truncate">{user.name}</span>
                <span className="material-symbols-outlined text-title-md text-light-on-surface-variant" aria-hidden="true">
                  logout
                </span>
              </button>
            </div>
          ) : (
            <>
              <Link
                to="/login"
                className="hidden sm:inline-flex items-center justify-center px-4 py-2 rounded-md bg-light-surface-container-lowest text-light-primary border border-light-outline-variant font-body text-label-lg hover:bg-light-surface-container-low transition-colors duration-state-change"
              >
                {t('Login', 'लॉगिन')}
              </Link>
              <Link
                to="/register"
                className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 rounded-md bg-light-primary text-light-on-primary font-body text-label-lg shadow-sm hover:bg-light-primary-container transition-colors duration-state-change"
              >
                {t('Register', 'पंजीकरण')}
              </Link>
            </>
          )}

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={t('Toggle navigation menu', 'नेविगेशन मेनू खोलें')}
            aria-expanded={mobileOpen}
            className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-md border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              {mobileOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-light-outline-variant bg-light-surface-container-lowest px-4 py-4 space-y-2">
          <nav className="flex flex-col space-y-1" aria-label="Mobile navigation">
            <Link
              to="/"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2 rounded-md font-body text-label-lg text-light-on-surface hover:bg-light-surface-container-low"
            >
              {t('Home', 'होम')}
            </Link>
            <Link
              to="/explore"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2 rounded-md font-body text-label-lg text-light-on-surface hover:bg-light-surface-container-low"
            >
              {t('Explore Schemes', 'योजनाएँ देखें')}
            </Link>
            <Link
              to="/states"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2 rounded-md font-body text-label-lg text-light-on-surface hover:bg-light-surface-container-low"
            >
              {t('States', 'राज्य')}
            </Link>
            <a
              href="#categories"
              onClick={(e) => handleHashLink(e, '#categories')}
              className="px-3 py-2 rounded-md font-body text-label-lg text-light-on-surface hover:bg-light-surface-container-low"
            >
              {t('Categories', 'श्रेणियाँ')}
            </a>
            <a
              href="#why-jansathi"
              onClick={(e) => handleHashLink(e, '#why-jansathi')}
              className="px-3 py-2 rounded-md font-body text-label-lg text-light-on-surface hover:bg-light-surface-container-low"
            >
              {t('About Us', 'हमारे बारे में')}
            </a>
          </nav>

          <div className="pt-3 border-t border-light-outline-variant flex items-center gap-2">
            {user ? (
              <>
                <Link
                  to="/explore?saved=true"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-md bg-light-secondary-container text-light-on-secondary-container font-body text-label-lg"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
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
                  className="flex-1 inline-flex items-center justify-center px-4 py-2 rounded-md border border-light-outline-variant font-body text-label-lg text-light-on-surface"
                >
                  {t('Logout', 'लॉगआउट')}
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 inline-flex items-center justify-center px-4 py-2 rounded-md border border-light-outline-variant text-light-primary font-body text-label-lg"
                >
                  {t('Login', 'लॉगिन')}
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 inline-flex items-center justify-center px-4 py-2 rounded-md bg-light-primary text-light-on-primary font-body text-label-lg"
                >
                  {t('Register', 'पंजीकरण')}
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
