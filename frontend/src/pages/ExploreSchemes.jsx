import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import SchemeCard from '../components/SchemeCard';
import SchemeDetailModal from '../components/SchemeDetailModal';
import { useLanguage } from '../context/LanguageContext';
import { useUser } from '../context/UserContext';
import { CATEGORIES, SCHEMES, STATES_AND_UTS } from '../data/schemesData';

/**
 * Explore Schemes Page supporting keyword search, state filtering,
 * category selection, Central vs State level, and saved bookmarks.
 */
export default function ExploreSchemes() {
  const { t } = useLanguage();
  const { savedIds } = useUser();
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeScheme, setActiveScheme] = useState(null);

  const q = searchParams.get('q') || '';
  const stateParam = searchParams.get('state') || '';
  const categoryParam = searchParams.get('category') || '';
  const levelParam = searchParams.get('level') || 'all';
  const savedOnly = searchParams.get('saved') === 'true';

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'all') {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next, { replace: true });
  };

  const clearFilters = () => {
    setSearchParams({}, { replace: true });
  };

  const filteredSchemes = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return SCHEMES.filter((scheme) => {
      if (savedOnly && !savedIds.includes(scheme.id)) return false;
      if (levelParam !== 'all' && scheme.level !== levelParam) return false;
      if (categoryParam && scheme.category !== categoryParam) return false;

      if (stateParam) {
        // Show schemes specific to that state OR central schemes available nationwide
        if (scheme.state !== stateParam && scheme.state !== 'all') return false;
      }

      if (needle) {
        const haystack = [
          scheme.titleEn,
          scheme.titleHi,
          scheme.ministryEn,
          scheme.ministryHi,
          scheme.benefitEn,
          scheme.benefitHi,
          scheme.descEn,
          scheme.descHi,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(needle)) return false;
      }
      return true;
    });
  }, [q, stateParam, categoryParam, levelParam, savedOnly, savedIds]);

  const hasActiveFilters =
    Boolean(q) ||
    Boolean(stateParam) ||
    Boolean(categoryParam) ||
    levelParam !== 'all' ||
    savedOnly;

  return (
    <div className="bg-light-surface min-h-full py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container font-body text-label-md">
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                policy
              </span>
              {t('Verified Scheme Directory', 'सत्यापित योजना निर्देशिका')}
            </span>
            <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface">
              {t('Explore Government Schemes', 'सरकारी योजनाएँ खोजें')}
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant max-w-2xl">
              {t(
                'Filter Central and State welfare schemes by keyword, state, or benefit category.',
                'कीवर्ड, राज्य या लाभ श्रेणी के अनुसार केंद्र और राज्य कल्याण योजनाओं को फ़िल्टर करें।'
              )}
            </p>
          </div>

          <button
            type="button"
            onClick={() => updateParam('saved', savedOnly ? '' : 'true')}
            aria-pressed={savedOnly}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-md border font-body text-label-lg transition-colors duration-state-change self-start ${
              savedOnly
                ? 'bg-light-primary text-light-on-primary border-light-primary'
                : 'bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant hover:bg-light-surface-container-low'
            }`}
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              bookmark
            </span>
            <span>
              {t('Saved Schemes', 'सहेजी गई योजनाएँ')} ({savedIds.length})
            </span>
          </button>
        </div>

        {/* Filter Controls */}
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-4 sm:p-5 space-y-4 shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            {/* Search */}
            <div className="md:col-span-5 relative flex items-center">
              <span
                className="material-symbols-outlined absolute left-3 text-light-on-surface-variant text-title-lg"
                aria-hidden="true"
              >
                search
              </span>
              <input
                type="search"
                value={q}
                onChange={(e) => updateParam('q', e.target.value)}
                placeholder={t(
                  'Search by name, ministry, or benefit...',
                  'नाम, मंत्रालय या लाभ से खोजें...'
                )}
                className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low pl-10 pr-3 py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-2 focus:ring-light-primary/20"
              />
            </div>

            {/* State Select */}
            <div className="md:col-span-4">
              <select
                aria-label={t('Filter by State', 'राज्य से फ़िल्टर करें')}
                value={stateParam}
                onChange={(e) => updateParam('state', e.target.value)}
                className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-3 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20"
              >
                <option value="">{t('All States & Union Territories', 'सभी राज्य एवं केंद्र शासित प्रदेश')}</option>
                {STATES_AND_UTS.map((st) => (
                  <option key={st.slug} value={st.slug}>
                    {t(st.en, st.hi)}
                  </option>
                ))}
              </select>
            </div>

            {/* Level Toggle */}
            <div className="md:col-span-3 inline-flex rounded-md border border-light-outline-variant bg-light-surface-container-low p-1">
              {[
                { key: 'all', en: 'All', hi: 'सभी' },
                { key: 'central', en: 'Central', hi: 'केंद्र' },
                { key: 'state', en: 'State', hi: 'राज्य' },
              ].map((lvl) => (
                <button
                  key={lvl.key}
                  type="button"
                  onClick={() => updateParam('level', lvl.key)}
                  className={`flex-1 py-1.5 rounded-sm font-body text-label-md transition-colors duration-state-change ${
                    levelParam === lvl.key
                      ? 'bg-light-primary text-light-on-primary'
                      : 'text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  {t(lvl.en, lvl.hi)}
                </button>
              ))}
            </div>
          </div>

          {/* Category Chips */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => updateParam('category', '')}
              className={`px-3 py-1.5 rounded-full font-body text-label-md border transition-colors duration-state-change ${
                !categoryParam
                  ? 'bg-light-secondary-container border-light-primary text-light-on-secondary-container'
                  : 'bg-light-surface-container-low border-light-outline-variant text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              {t('All Categories', 'सभी श्रेणियाँ')}
            </button>
            {CATEGORIES.map((cat) => (
              <button
                key={cat.slug}
                type="button"
                onClick={() =>
                  updateParam('category', categoryParam === cat.slug ? '' : cat.slug)
                }
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full font-body text-label-md border transition-colors duration-state-change ${
                  categoryParam === cat.slug
                    ? 'bg-light-secondary-container border-light-primary text-light-on-secondary-container'
                    : 'bg-light-surface-container-low border-light-outline-variant text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                  {cat.icon}
                </span>
                {t(cat.en, cat.hi)}
              </button>
            ))}
          </div>
        </div>

        {/* Results Meta */}
        <div className="flex items-center justify-between gap-4">
          <p className="font-body text-body-md text-light-on-surface-variant">
            {t('Showing', 'दिखाया जा रहा है')}{' '}
            <strong className="text-light-on-surface tabular-nums">
              {filteredSchemes.length}
            </strong>{' '}
            {t('matching schemes', 'उपयुक्त योजनाएँ')}
          </p>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1 font-body text-label-lg text-light-primary hover:underline"
            >
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                filter_alt_off
              </span>
              {t('Clear all filters', 'सभी फ़िल्टर हटाएँ')}
            </button>
          )}
        </div>

        {/* Schemes Grid */}
        {filteredSchemes.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg">
            {filteredSchemes.map((scheme) => (
              <SchemeCard
                key={scheme.id}
                scheme={scheme}
                onSelect={setActiveScheme}
              />
            ))}
          </div>
        ) : (
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-12 text-center space-y-3">
            <span className="material-symbols-outlined text-display-lg text-light-outline" aria-hidden="true">
              search_off
            </span>
            <h2 className="font-headline text-headline-md text-light-on-surface">
              {t('No matching schemes found', 'कोई उपयुक्त योजना नहीं मिली')}
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant max-w-md mx-auto">
              {t(
                'Try clearing one or more filters or searching with broader keywords.',
                'कृपया एक या अधिक फ़िल्टर हटाएँ या अन्य शब्दों से खोजें।'
              )}
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-md bg-light-primary text-light-on-primary font-body text-label-lg hover:bg-light-primary-container transition-colors duration-state-change"
            >
              {t('Reset Filters', 'फ़िल्टर रीसेट करें')}
            </button>
          </div>
        )}
      </div>

      <SchemeDetailModal
        scheme={activeScheme}
        onClose={() => setActiveScheme(null)}
      />
    </div>
  );
}
