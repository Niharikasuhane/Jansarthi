import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { SCHEMES, SCHOLARSHIPS, STATES_AND_UTS } from '../data/schemesData';
import { getGovernmentType, isSchemeApplicableToState } from '../utils/stateUtils';

/**
 * State & Union Territory directory allowing citizens to jump directly
 * into state-relevant + central schemes with real live counts.
 */
export default function StateSelection() {
  const { t } = useLanguage();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');

  const countsBySlug = useMemo(() => {
    const map = {};
    for (const region of STATES_AND_UTS) {
      const matchingSchemes = SCHEMES.filter((s) => isSchemeApplicableToState(s, region.slug));
      const stateSpecificCount = matchingSchemes.filter((s) => getGovernmentType(s) === 'state').length;
      const scholarshipCount = SCHOLARSHIPS.filter((s) => isSchemeApplicableToState(s, region.slug)).length;
      map[region.slug] = {
        total: matchingSchemes.length,
        stateSpecific: stateSpecificCount,
        scholarships: scholarshipCount,
      };
    }
    return map;
  }, []);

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
    <div className="bg-slate-50 py-10 min-h-full">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="space-y-2 max-w-2xl">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200/80 text-royal-blue font-body text-label-md">
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              location_on
            </span>
            {t('28 States & 8 Union Territories', '28 राज्य और 8 केंद्र शासित प्रदेश')}
          </span>
          <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-slate-900">
            {t('Select Your State or Union Territory', 'अपना राज्य या केंद्र शासित प्रदेश चुनें')}
          </h1>
          <p className="font-body text-body-md text-slate-600">
            {t(
              'Choose a region below to view applicable state welfare initiatives alongside all-India Central schemes.',
              'अखिल भारतीय केंद्रीय योजनाओं के साथ संबंधित राज्य की कल्याणकारी योजनाएँ देखने के लिए नीचे अपना क्षेत्र चुनें।'
            )}
          </p>
        </div>

        {/* Search & Type Toggle */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 shadow-soft">
          <div className="relative flex-1 flex items-center">
            <span
              className="material-symbols-outlined absolute left-3.5 text-slate-400 text-[20px]"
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
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-3 py-2.5 font-body text-body-md text-slate-900 placeholder:text-slate-400 focus:border-royal-blue focus:ring-2 focus:ring-royal-blue/20"
            />
          </div>

          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100/80 p-1 shrink-0">
            {[
              { key: 'all', en: 'All (36)', hi: 'सभी (36)' },
              { key: 'state', en: 'States (28)', hi: 'राज्य (28)' },
              { key: 'ut', en: 'UTs (8)', hi: 'केंद्र शासित (8)' },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setTypeFilter(tab.key)}
                className={`px-3.5 py-1.5 rounded-lg font-body text-label-md transition-all ${
                  typeFilter === tab.key
                    ? 'bg-white text-light-primary shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t(tab.en, tab.hi)}
              </button>
            ))}
          </div>
        </div>

        {/* States Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((region) => (
            <motion.div
              key={region.slug}
              whileHover={{ y: -3 }}
              transition={{ duration: 0.16 }}
            >
              <Link
                to={`/explore?state=${region.slug}`}
                className="group bg-white border border-slate-200/90 rounded-2xl p-4 hover:border-royal-blue/50 hover:shadow-card transition-all flex items-center justify-between gap-3 h-full"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-royal-blue font-mono text-mono-md flex items-center justify-center shrink-0 group-hover:bg-royal-blue group-hover:text-white transition-colors">
                    {region.code}
                  </div>
                  <div className="min-w-0">
                    <h2 className="font-title text-title-md text-slate-900 truncate group-hover:text-royal-blue transition-colors">
                      {t(region.en, region.hi)}
                    </h2>
                    <p className="font-body text-body-sm text-slate-500 tabular-nums">
                      {(countsBySlug[region.slug]?.total || 0)} {t('schemes', 'योजनाएँ')} •{' '}
                      {(countsBySlug[region.slug]?.stateSpecific || 0)} {t('state', 'राज्य')} •{' '}
                      {(countsBySlug[region.slug]?.scholarships || 0)} {t('scholarships', 'छात्रवृत्ति')}
                    </p>
                  </div>
                </div>
                <span
                  className="material-symbols-outlined text-slate-400 group-hover:text-royal-blue shrink-0"
                  aria-hidden="true"
                >
                  arrow_forward
                </span>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
