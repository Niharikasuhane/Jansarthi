import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { STATES_AND_UTS } from '../data/schemesData';

/**
 * State & Union Territory directory allowing citizens to jump directly
 * into state-relevant + central schemes.
 */
export default function StateSelection() {
  const { t } = useLanguage();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return STATES_AND_UTS.filter((item) => {
      if (typeFilter !== 'all' && item.type !== typeFilter) return false;
      if (q) {
        return (
          item.en.toLowerCase().includes(q) ||
          item.hi.toLowerCase().includes(q) ||
          item.code.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [search, typeFilter]);

  return (
    <div className="bg-light-surface py-10 min-h-full">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="space-y-2 max-w-2xl">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container font-body text-label-md">
            <span className="material-symbols-outlined text-body-md" aria-hidden="true">
              location_on
            </span>
            {t('28 States & 8 Union Territories', '28 राज्य और 8 केंद्र शासित प्रदेश')}
          </span>
          <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface">
            {t('Select Your State or Union Territory', 'अपना राज्य या केंद्र शासित प्रदेश चुनें')}
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            {t(
              'Choose a region below to view applicable state welfare initiatives alongside all-India Central schemes.',
              'अखिल भारतीय केंद्रीय योजनाओं के साथ संबंधित राज्य की कल्याणकारी योजनाएँ देखने के लिए नीचे अपना क्षेत्र चुनें।'
            )}
          </p>
        </div>

        {/* Search & Type Toggle */}
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1 flex items-center">
            <span
              className="material-symbols-outlined absolute left-3 text-light-on-surface-variant text-title-lg"
              aria-hidden="true"
            >
              search
            </span>
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t(
                'Search state or UT name (e.g. Maharashtra, Delhi)...',
                'राज्य या केंद्र शासित प्रदेश खोजें...'
              )}
              className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low pl-10 pr-3 py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-2 focus:ring-light-primary/20"
            />
          </div>

          <div className="inline-flex rounded-md border border-light-outline-variant bg-light-surface-container-low p-1 shrink-0">
            {[
              { key: 'all', en: 'All (36)', hi: 'सभी (36)' },
              { key: 'state', en: 'States (28)', hi: 'राज्य (28)' },
              { key: 'ut', en: 'UTs (8)', hi: 'केंद्र शासित (8)' },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setTypeFilter(tab.key)}
                className={`px-3 py-1.5 rounded-sm font-body text-label-md transition-colors duration-state-change ${
                  typeFilter === tab.key
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                {t(tab.en, tab.hi)}
              </button>
            ))}
          </div>
        </div>

        {/* States Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-gutter-md">
          {filtered.map((region) => (
            <Link
              key={region.slug}
              to={`/explore?state=${region.slug}`}
              className="group bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-4 hover:border-light-primary hover:shadow-md transition-all duration-state-change flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-md bg-light-secondary-container text-light-on-secondary-container font-mono text-mono-md flex items-center justify-center shrink-0 group-hover:bg-light-primary group-hover:text-light-on-primary transition-colors duration-state-change">
                  {region.code}
                </div>
                <div className="min-w-0">
                  <h2 className="font-title text-title-md text-light-on-surface truncate group-hover:text-light-primary transition-colors duration-state-change">
                    {t(region.en, region.hi)}
                  </h2>
                  <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                    {region.schemesCount}+ {t('Schemes available', 'योजनाएँ उपलब्ध')}
                  </p>
                </div>
              </div>
              <span
                className="material-symbols-outlined text-light-on-surface-variant group-hover:text-light-primary shrink-0"
                aria-hidden="true"
              >
                arrow_forward
              </span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
