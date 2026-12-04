import { useCallback, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Link, useSearchParams } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useUser } from '../context/UserContext';
import {
  APPLICATION_STATUS_META,
  SCHOLARSHIP_EDUCATION_LEVELS,
  SCHOLARSHIP_TYPES,
  SCHOLARSHIPS,
  STATES_AND_UTS,
} from '../data/schemesData';
import ScholarshipCard from '../components/ScholarshipCard';
import ScholarshipDetailModal from '../components/ScholarshipDetailModal';
import { FadeUp, SchemeSkeletonGrid, StaggerGrid, StaggerItem } from '../components/MotionPrimitives';
import { useLoadMorePagination } from '../hooks/useLoadMorePagination';
import {
  getGovernmentType,
  getStateInfo,
  isSchemeApplicableToState,
  normalizeStateId,
  sortSchemesForState,
} from '../utils/stateUtils';
import campusPhoto from '../assets/photos/university-campus.jpg';

const PAGE_SIZE = 6;

/**
 * Dedicated Student & Technical Scholarships Page featuring NSP, AICTE Pragati/Saksham/Swanath,
 * INSPIRE, and State scholarship portals with verified start dates, cutoffs, URL state syncing,
 * and live status filters.
 */
export default function Scholarships() {
  const { t } = useLanguage();
  const { savedIds } = useUser();
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState('');
  const [educationFilter, setEducationFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [levelFilter, setLevelFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [savedOnly, setSavedOnly] = useState(false);
  const [activeScholarship, setActiveScholarship] = useState(null);

  const rawStateParam = searchParams.get('state') || 'all';
  const normalizedStateParam = normalizeStateId(rawStateParam);
  const stateFilter =
    !rawStateParam || rawStateParam === 'all'
      ? 'all'
      : normalizedStateParam || rawStateParam;
  const selectedStateInfo = getStateInfo(stateFilter);

  const setStateFilter = useCallback(
    (nextState) => {
      const next = new URLSearchParams(searchParams);
      if (!nextState || nextState === 'all') {
        next.delete('state');
      } else {
        next.set('state', normalizeStateId(nextState) || nextState);
      }
      setSearchParams(next, { replace: true });
    },
    [searchParams, setSearchParams]
  );

  const resetFilters = () => {
    setQuery('');
    setEducationFilter('all');
    setTypeFilter('all');
    setLevelFilter('all');
    setStatusFilter('all');
    setSavedOnly(false);
    if (searchParams.has('state')) {
      const next = new URLSearchParams(searchParams);
      next.delete('state');
      setSearchParams(next, { replace: true });
    }
  };

  const filtered = useMemo(() => {
    if (!Array.isArray(SCHOLARSHIPS)) return [];
    const q = query.trim().toLowerCase();
    return SCHOLARSHIPS.filter((sch) => {
      if (!sch || typeof sch !== 'object' || !sch.id) return false;
      if (savedOnly && !savedIds.includes(sch.id)) return false;
      if (educationFilter !== 'all' && sch.educationLevel !== educationFilter) return false;
      if (typeFilter !== 'all' && sch.type !== typeFilter) return false;
      if (levelFilter !== 'all' && sch.level !== levelFilter) return false;
      if (statusFilter !== 'all' && sch.applicationStatus !== statusFilter) return false;
      if (!isSchemeApplicableToState(sch, stateFilter)) return false;
      if (q) {
        const text = [
          sch.titleEn,
          sch.titleHi,
          sch.providerEn,
          sch.providerHi,
          sch.amountEn,
          sch.eligibilityEn,
          sch.officialSourceEn,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!text.includes(q)) return false;
      }
      return true;
    });
  }, [query, educationFilter, typeFilter, stateFilter, levelFilter, statusFilter, savedOnly, savedIds]);

  const orderedScholarships = useMemo(
    () => sortSchemesForState(filtered, stateFilter),
    [filtered, stateFilter]
  );

  const stateScholarshipCounts = useMemo(() => {
    const centralCount = orderedScholarships.filter((s) => getGovernmentType(s) === 'central').length;
    const stateCount = orderedScholarships.filter((s) => getGovernmentType(s) === 'state').length;
    return { centralCount, stateCount };
  }, [orderedScholarships]);

  const {
    displayedItems: paginated,
    totalCount,
    remainingCount,
    hasMore,
    isLoadingMore,
    error: paginationError,
    loadMore,
    retry,
  } = useLoadMorePagination(orderedScholarships, {
    pageSize: PAGE_SIZE,
    resetKey: [
      query,
      educationFilter,
      typeFilter,
      stateFilter,
      levelFilter,
      statusFilter,
      savedOnly ? savedIds.join(',') : 'all',
    ].join('|'),
    dataError: !Array.isArray(SCHOLARSHIPS)
      ? t('Failed to load scholarships dataset.', 'छात्रवृत्ति डेटा लोड करने में त्रुटि हुई।')
      : null,
  });

  const activeChips = (() => {
    const chips = [];
    if (query.trim()) {
      chips.push({ key: 'q', label: `"${query.trim()}"`, clear: () => setQuery('') });
    }
    if (educationFilter !== 'all') {
      const ed = SCHOLARSHIP_EDUCATION_LEVELS.find((e) => e.id === educationFilter);
      chips.push({ key: 'edu', label: ed ? t(ed.en, ed.hi) : educationFilter, clear: () => setEducationFilter('all') });
    }
    if (typeFilter !== 'all') {
      const tp = SCHOLARSHIP_TYPES.find((item) => item.id === typeFilter);
      chips.push({ key: 'type', label: tp ? t(tp.en, tp.hi) : typeFilter, clear: () => setTypeFilter('all') });
    }
    if (stateFilter !== 'all') {
      const st = selectedStateInfo || STATES_AND_UTS.find((item) => item.slug === stateFilter);
      chips.push({ key: 'state', label: st ? t(st.en, st.hi) : stateFilter, clear: () => setStateFilter('all') });
    }
    if (levelFilter !== 'all') {
      chips.push({
        key: 'level',
        label: levelFilter === 'central' ? t('Central', 'केंद्र') : t('State', 'राज्य'),
        clear: () => setLevelFilter('all'),
      });
    }
    if (statusFilter !== 'all') {
      const stMeta = APPLICATION_STATUS_META[statusFilter];
      chips.push({
        key: 'status',
        label: stMeta ? t(stMeta.en, stMeta.hi) : statusFilter,
        clear: () => setStatusFilter('all'),
      });
    }
    if (savedOnly) {
      chips.push({ key: 'saved', label: t('Saved Only', 'केवल सहेजी गई'), clear: () => setSavedOnly(false) });
    }
    return chips;
  })();

  return (
    <div className="bg-slate-50 py-8 md:py-10 min-h-full">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Hero Header / State-Aware Scholarship Summary */}
        <FadeUp>
          <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-soft grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-8 space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200/80 text-royal-blue font-body text-label-md">
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    school
                  </span>
                  {selectedStateInfo
                    ? `${t(selectedStateInfo.en, selectedStateInfo.hi)} • ${selectedStateInfo.code}`
                    : t('AY 2026–27 Verified Scholarships & Technical Grants', 'शैक्षणिक वर्ष 2026–27 सत्यापित छात्रवृत्तियाँ')}
                </span>
                {selectedStateInfo && (
                  <button
                    type="button"
                    onClick={() => setStateFilter('all')}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 font-body text-xs font-medium transition-colors"
                  >
                    <span>{t('Clear State Filter', 'राज्य फ़िल्टर हटाएँ')}</span>
                    <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                      close
                    </span>
                  </button>
                )}
              </div>

              <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-slate-900">
                {selectedStateInfo
                  ? t(
                      `Scholarships in ${selectedStateInfo.en}`,
                      `${selectedStateInfo.hi} में उपलब्ध छात्रवृत्तियाँ`
                    )
                  : t('Government Scholarships Portal', 'सरकारी छात्रवृत्ति एवं तकनीकी अनुदान पोर्टल')}
              </h1>
              <p className="font-body text-body-md text-slate-600 max-w-2xl leading-relaxed">
                {selectedStateInfo
                  ? t(
                      `Showing ${totalCount} matching scholarships (${stateScholarshipCounts.stateCount} ${selectedStateInfo.en} state • ${stateScholarshipCounts.centralCount} Central Govt applicable).`,
                      `${totalCount} मिलान छात्रवृत्तियाँ (${stateScholarshipCounts.stateCount} राज्य • ${stateScholarshipCounts.centralCount} केंद्रीय सरकार)।`
                    )
                  : t(
                      'Track live open, closing soon, and closed 2026–27 student windows across National Scholarship Portal (NSP), AICTE Pragati & Saksham, INSPIRE, and State portals.',
                      'एनएसपी, एआईसीटीई प्रगति एवं सक्षम, इंस्पायर और राज्य पोर्टलों की 2026–27 सक्रिय, शीघ्र बंद होने वाली और समाप्त आवेदन तिथियाँ एक साथ देखें।'
                    )}
              </p>

              {selectedStateInfo && (
                <div className="pt-1">
                  <Link
                    to={`/explore?state=${selectedStateInfo.slug}`}
                    className="inline-flex items-center gap-1.5 font-body text-label-md text-royal-blue hover:underline"
                  >
                    <span>
                      {t(
                        `View All Government Schemes in ${selectedStateInfo.en}`,
                        `${selectedStateInfo.hi} की सभी सरकारी योजनाएँ देखें`
                      )}
                    </span>
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                      arrow_forward
                    </span>
                  </Link>
                </div>
              )}
            </div>
            <div className="lg:col-span-4 rounded-2xl overflow-hidden aspect-[16/10] border border-slate-200 bg-slate-200">
              <img
                src={campusPhoto}
                alt={t('Indian university campus courtyard', 'भारतीय विश्वविद्यालय परिसर')}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </FadeUp>

        {/* Combined Filter Bar */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-soft space-y-4">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1 flex items-center">
              <span
                className="material-symbols-outlined absolute left-3.5 text-slate-400 text-[20px]"
                aria-hidden="true"
              >
                search
              </span>
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t(
                  'Search scholarships (e.g. AICTE Pragati, INSPIRE, SSP Karnataka, UP)...',
                  'छात्रवृत्ति खोजें (जैसे एआईसीटीई प्रगति, इंस्पायर, एसएसपी)...'
                )}
                aria-label={t('Search scholarships', 'छात्रवृत्तियाँ खोजें')}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-3 py-2.5 font-body text-body-md text-slate-900 placeholder:text-slate-400 focus:border-royal-blue focus:ring-2 focus:ring-royal-blue/20"
              />
            </div>

            <button
              type="button"
              aria-pressed={savedOnly}
              onClick={() => setSavedOnly((v) => !v)}
              className={`inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border font-body text-label-md transition-colors shrink-0 ${
                savedOnly
                  ? 'bg-amber-50 border-amber-300 text-amber-800'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                bookmark
              </span>
              <span>{t('Bookmarked Only', 'केवल सहेजी गई')}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-2 border-t border-slate-100">
            <select
              value={educationFilter}
              onChange={(e) => setEducationFilter(e.target.value)}
              aria-label={t('Filter by Education Level', 'शिक्षा स्तर')}
              className="rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 font-body text-body-sm text-slate-800 focus:border-royal-blue focus:ring-2 focus:ring-royal-blue/20"
            >
              <option value="all">{t('Level: All Education', 'स्तर: सभी शिक्षा स्तर')}</option>
              {SCHOLARSHIP_EDUCATION_LEVELS.map((ed) => (
                <option key={ed.id} value={ed.id}>
                  {t(ed.en, ed.hi)}
                </option>
              ))}
            </select>

            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              aria-label={t('Filter by Scholarship Type', 'छात्रवृत्ति प्रकार')}
              className="rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 font-body text-body-sm text-slate-800 focus:border-royal-blue focus:ring-2 focus:ring-royal-blue/20"
            >
              <option value="all">{t('Type: All Categories', 'प्रकार: सभी श्रेणियाँ')}</option>
              {SCHOLARSHIP_TYPES.map((tp) => (
                <option key={tp.id} value={tp.id}>
                  {t(tp.en, tp.hi)}
                </option>
              ))}
            </select>

            <select
              value={selectedStateInfo ? selectedStateInfo.slug : stateFilter === 'all' ? 'all' : ''}
              onChange={(e) => setStateFilter(e.target.value)}
              aria-label={t('Filter by State', 'राज्य चुनें')}
              className="rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 font-body text-body-sm text-slate-800 focus:border-royal-blue focus:ring-2 focus:ring-royal-blue/20"
            >
              <option value="all">{t('State: All India', 'राज्य: संपूर्ण भारत')}</option>
              {stateFilter !== 'all' && !selectedStateInfo && (
                <option value="">{stateFilter}</option>
              )}
              {STATES_AND_UTS.map((st) => (
                <option key={st.slug} value={st.slug}>
                  {t(st.en, st.hi)}
                </option>
              ))}
            </select>

            <select
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value)}
              aria-label={t('Filter by Government Type', 'सरकार का प्रकार')}
              className="rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 font-body text-body-sm text-slate-800 focus:border-royal-blue focus:ring-2 focus:ring-royal-blue/20"
            >
              <option value="all">{t('Govt: Central & State', 'सरकार: केंद्र व राज्य')}</option>
              <option value="central">{t('Central Govt Schemes', 'केंद्रीय छात्रवृत्तियाँ')}</option>
              <option value="state">{t('State Govt Schemes', 'राज्य छात्रवृत्तियाँ')}</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label={t('Filter by Application Status', 'आवेदन स्थिति')}
              className="rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 font-body text-body-sm text-slate-800 focus:border-royal-blue focus:ring-2 focus:ring-royal-blue/20"
            >
              <option value="all">{t('Status: All Windows', 'स्थिति: सभी')}</option>
              {Object.values(APPLICATION_STATUS_META).map((st) => (
                <option key={st.key} value={st.key}>
                  {t(st.en, st.hi)}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Active Chips & Count */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-body text-body-sm font-medium text-slate-700 tabular-nums">
              {t('Showing', 'दिखाए गए:')} <strong>{paginated.length}</strong>{' '}
              {t('of', 'में से')} <strong>{totalCount}</strong>{' '}
              {t('verified scholarships', 'सत्यापित छात्रवृत्तियाँ')}
            </span>

            {activeChips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={chip.clear}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-blue-50 border border-blue-200 text-royal-blue font-body text-xs font-medium hover:bg-blue-100 transition-colors"
              >
                <span>{chip.label}</span>
                <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                  close
                </span>
              </button>
            ))}
          </div>

          {activeChips.length > 0 && (
            <button
              type="button"
              onClick={resetFilters}
              className="self-start sm:self-auto px-3.5 py-1.5 rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 font-body text-label-md transition-colors"
            >
              {t('Clear All Filters', 'सभी फ़िल्टर साफ़ करें')}
            </button>
          )}
        </div>

        {/* Error State, Results Grid, or Empty State */}
        {paginationError ? (
          <div className="bg-white border border-red-200 rounded-2xl p-10 text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto">
              <span className="material-symbols-outlined text-[26px]" aria-hidden="true">
                error_outline
              </span>
            </div>
            <h2 className="font-headline text-headline-sm text-slate-900">
              {t('Unable to Load Scholarships', 'छात्रवृत्तियाँ लोड करने में समस्या')}
            </h2>
            <p className="font-body text-body-md text-slate-600 max-w-md mx-auto">
              {paginationError}
            </p>
            <button
              type="button"
              onClick={retry}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-light-primary text-white font-body text-label-lg hover:bg-royal-blue transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                refresh
              </span>
              <span>{t('Retry', 'पुनः प्रयास करें')}</span>
            </button>
          </div>
        ) : totalCount > 0 ? (
          <div className="space-y-8">
            <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {paginated.map((sch) => (
                <StaggerItem key={sch.id}>
                  <ScholarshipCard scholarship={sch} onSelect={setActiveScholarship} />
                </StaggerItem>
              ))}
            </StaggerGrid>

            {isLoadingMore && <SchemeSkeletonGrid count={Math.min(3, remainingCount || 3)} />}

            <div className="flex flex-col items-center justify-center gap-3 pt-2">
              {hasMore ? (
                <motion.button
                  whileTap={!isLoadingMore ? { scale: 0.98 } : undefined}
                  type="button"
                  disabled={isLoadingMore}
                  aria-busy={isLoadingMore}
                  onClick={loadMore}
                  className={`inline-flex items-center gap-2 px-6 py-3 rounded-xl border font-body text-label-lg shadow-sm transition-colors ${
                    isLoadingMore
                      ? 'border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed'
                      : 'border-slate-200 bg-white text-light-primary hover:border-royal-blue hover:bg-blue-50/50'
                  }`}
                >
                  <span>
                    {isLoadingMore
                      ? t('Loading more scholarships...', 'और छात्रवृत्तियाँ लोड हो रही हैं...')
                      : t(
                          `Load More Scholarships (${remainingCount} remaining)`,
                          `और छात्रवृत्तियाँ देखें (${remainingCount} शेष)`
                        )}
                  </span>
                  <span
                    className={`material-symbols-outlined text-[18px] ${
                      isLoadingMore ? 'animate-spin' : ''
                    }`}
                    aria-hidden="true"
                  >
                    {isLoadingMore ? 'progress_activity' : 'expand_more'}
                  </span>
                </motion.button>
              ) : (
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-100 border border-slate-200 text-slate-600 font-body text-label-md">
                  <span className="material-symbols-outlined text-[17px] text-emerald-600" aria-hidden="true">
                    check_circle
                  </span>
                  <span>{t('No More Scholarships Available', 'सभी उपलब्ध छात्रवृत्तियाँ दिखाई जा चुकी हैं')}</span>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
              <span className="material-symbols-outlined text-[26px]" aria-hidden="true">
                school
              </span>
            </div>
            <h2 className="font-headline text-headline-sm text-slate-900">
              {t('No Matching Scholarships Found', 'कोई मिलती-जुलती छात्रवृत्ति नहीं मिली')}
            </h2>
            <p className="font-body text-body-md text-slate-600 max-w-md mx-auto">
              {t(
                'Adjust your education level, status filter, or state selection to browse all 2026–27 scholarships.',
                'सभी 2026–27 छात्रवृत्तियाँ देखने के लिए शिक्षा स्तर, स्थिति या राज्य फ़िल्टर बदलें।'
              )}
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="px-5 py-2.5 rounded-xl bg-light-primary text-white font-body text-label-lg hover:bg-royal-blue transition-colors"
            >
              {t('Clear All Filters', 'सभी फ़िल्टर साफ़ करें')}
            </button>
          </div>
        )}
      </div>

      <ScholarshipDetailModal
        scholarship={activeScholarship}
        onClose={() => setActiveScholarship(null)}
      />
    </div>
  );
}
