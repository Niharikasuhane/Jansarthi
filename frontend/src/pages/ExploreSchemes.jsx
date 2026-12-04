import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Link, useSearchParams } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useUser } from '../context/UserContext';
import {
  ALL_SUBCATEGORIES,
  APPLICATION_STATUS_META,
  BENEFICIARY_GROUPS,
  CATEGORIES,
  ELIGIBILITY_FILTER_OPTIONS,
  SCHEMES,
  SCHOLARSHIPS,
  SCHOLARSHIP_EDUCATION_LEVELS,
  STATES_AND_UTS,
} from '../data/schemesData';
import SchemeCard from '../components/SchemeCard';
import SchemeDetailModal from '../components/SchemeDetailModal';
import { FadeUp, SchemeSkeletonGrid, StaggerGrid, StaggerItem } from '../components/MotionPrimitives';
import { useLoadMorePagination } from '../hooks/useLoadMorePagination';
import {
  getGovernmentType,
  getStateInfo,
  isSchemeApplicableToState,
  normalizeStateId,
  sortSchemesForState,
} from '../utils/stateUtils';

const PAGE_SIZE = 9;

/**
 * Full Scheme Directory with State-Aware Applicability & Summary Banner,
 * multi-select Beneficiary filters, State, Government Type, Subcategory, Sector,
 * Education Level, Eligibility, Application Status, Active Filter Chips,
 * Pagination / Load More, error fallback, and empty states.
 */
export default function ExploreSchemes() {
  const { t } = useLanguage();
  const { savedIds } = useUser();
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeScheme, setActiveScheme] = useState(null);

  // URL-synced filters with canonical state normalization ("MP" / "Madhya Pradesh" -> "madhya-pradesh")
  const query = searchParams.get('q') || '';
  const rawStateParam = searchParams.get('state') || 'all';
  const normalizedStateParam = normalizeStateId(rawStateParam);
  const stateFilter =
    !rawStateParam || rawStateParam === 'all'
      ? 'all'
      : normalizedStateParam || rawStateParam;
  const selectedStateInfo = getStateInfo(stateFilter);
  const levelFilter = searchParams.get('level') || 'all';
  const sectorFilter = searchParams.get('sector') || 'all';
  const educationFilter = searchParams.get('education') || 'all';
  const eligibilityFilter = searchParams.get('eligibility') || 'all';
  const statusFilter = searchParams.get('status') || 'all';
  const savedOnly = searchParams.get('saved') === 'true';

  // Multi-beneficiary (?beneficiaries=student,farmer or ?beneficiary=student)
  const selectedBeneficiaries = useMemo(() => {
    const multi = searchParams.get('beneficiaries');
    const single = searchParams.get('beneficiary');
    const raw = multi || single || '';
    return raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }, [searchParams]);

  // Multi-subcategory (?categories=a,b or ?category=a)
  const selectedSubcategories = useMemo(() => {
    const multi = searchParams.get('categories');
    const single = searchParams.get('category');
    const raw = multi || single || '';
    return raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }, [searchParams]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'all' || value === 'false') {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next, { replace: true });
  };

  const toggleBeneficiaryFilter = (id) => {
    const next = new URLSearchParams(searchParams);
    next.delete('beneficiary');
    const updated = selectedBeneficiaries.includes(id)
      ? selectedBeneficiaries.filter((b) => b !== id)
      : [...selectedBeneficiaries, id];
    if (updated.length > 0) {
      next.set('beneficiaries', updated.join(','));
    } else {
      next.delete('beneficiaries');
    }
    setSearchParams(next, { replace: true });
  };

  const toggleSubcategoryChip = (id) => {
    const next = new URLSearchParams(searchParams);
    next.delete('category');
    const updated = selectedSubcategories.includes(id)
      ? selectedSubcategories.filter((s) => s !== id)
      : [...selectedSubcategories, id];
    if (updated.length > 0) {
      next.set('categories', updated.join(','));
    } else {
      next.delete('categories');
    }
    setSearchParams(next, { replace: true });
  };

  const clearAllFilters = () => {
    setSearchParams({}, { replace: true });
  };

  const filteredSchemes = useMemo(() => {
    if (!Array.isArray(SCHEMES)) return [];
    const q = query.trim().toLowerCase();
    return SCHEMES.filter((scheme) => {
      if (!scheme || typeof scheme !== 'object' || !scheme.id) return false;
      if (savedOnly && !savedIds.includes(scheme.id)) return false;
      if (levelFilter !== 'all' && scheme.level !== levelFilter) return false;
      if (sectorFilter !== 'all' && scheme.category !== sectorFilter) return false;
      if (
        educationFilter !== 'all' &&
        scheme.educationLevel &&
        scheme.educationLevel !== 'all' &&
        scheme.educationLevel !== educationFilter
      ) {
        return false;
      }
      if (educationFilter !== 'all' && (!scheme.educationLevel || scheme.educationLevel === 'all')) {
        // When explicitly filtering for an education level, restrict to education-tagged or student schemes
        if (scheme.beneficiaryGroup !== 'student') return false;
      }
      if (
        eligibilityFilter !== 'all' &&
        !(scheme.eligibilityTags || []).includes(eligibilityFilter)
      ) {
        return false;
      }
      if (statusFilter !== 'all' && scheme.applicationStatus !== statusFilter) {
        return false;
      }
      if (
        selectedBeneficiaries.length > 0 &&
        !selectedBeneficiaries.includes(scheme.beneficiaryGroup)
      ) {
        return false;
      }
      if (
        selectedSubcategories.length > 0 &&
        !selectedSubcategories.includes(scheme.subcategory)
      ) {
        return false;
      }
      if (!isSchemeApplicableToState(scheme, stateFilter)) {
        return false;
      }
      if (q) {
        const haystack = [
          scheme.titleEn,
          scheme.titleHi,
          scheme.ministryEn,
          scheme.ministryHi,
          scheme.benefitEn,
          scheme.benefitHi,
          scheme.summaryEn,
          scheme.summaryHi,
          scheme.officialSourceEn,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [
    query,
    stateFilter,
    levelFilter,
    sectorFilter,
    educationFilter,
    eligibilityFilter,
    statusFilter,
    savedOnly,
    savedIds,
    selectedBeneficiaries,
    selectedSubcategories,
  ]);

  const orderedSchemes = useMemo(
    () => sortSchemesForState(filteredSchemes, stateFilter),
    [filteredSchemes, stateFilter]
  );

  // Live Central / State / Scholarships breakdown for selected state
  const stateBreakdown = useMemo(() => {
    const centralCount = orderedSchemes.filter((s) => getGovernmentType(s) === 'central').length;
    const stateCount = orderedSchemes.filter((s) => getGovernmentType(s) === 'state').length;
    const scholarshipsCount = selectedStateInfo
      ? (Array.isArray(SCHOLARSHIPS) ? SCHOLARSHIPS : []).filter((sch) =>
          isSchemeApplicableToState(sch, selectedStateInfo.slug)
        ).length
      : (Array.isArray(SCHOLARSHIPS) ? SCHOLARSHIPS.length : 0);

    return { centralCount, stateCount, scholarshipsCount };
  }, [orderedSchemes, selectedStateInfo]);

  const {
    displayedItems: paginatedSchemes,
    totalCount,
    remainingCount,
    hasMore,
    isLoadingMore,
    error: paginationError,
    loadMore,
    retry,
  } = useLoadMorePagination(orderedSchemes, {
    pageSize: PAGE_SIZE,
    resetKey: `${stateFilter}|${searchParams.toString()}|${savedOnly ? savedIds.join(',') : ''}`,
    dataError: !Array.isArray(SCHEMES)
      ? t('Failed to load government schemes dataset.', 'सरकारी योजनाओं का डेटा लोड करने में त्रुटि हुई।')
      : null,
  });

  // Build readable active filter chips
  const activeChips = (() => {
    const chips = [];
    if (query.trim()) {
      chips.push({
        key: 'q',
        label: `"${query.trim()}"`,
        onRemove: () => updateParam('q', ''),
      });
    }
    selectedBeneficiaries.forEach((bId) => {
      const g = BENEFICIARY_GROUPS.find((item) => item.id === bId);
      chips.push({
        key: `ben-${bId}`,
        label: `${t('Group:', 'वर्ग:')} ${g ? t(g.en, g.hi) : bId}`,
        onRemove: () => toggleBeneficiaryFilter(bId),
      });
    });
    selectedSubcategories.forEach((sId) => {
      const sub = ALL_SUBCATEGORIES.find((item) => item.id === sId);
      chips.push({
        key: `sub-${sId}`,
        label: sub ? t(sub.en, sub.hi) : sId,
        onRemove: () => toggleSubcategoryChip(sId),
      });
    });
    if (stateFilter !== 'all') {
      const st = STATES_AND_UTS.find((item) => item.slug === stateFilter);
      chips.push({
        key: 'state',
        label: `${t('State:', 'राज्य:')} ${st ? t(st.en, st.hi) : stateFilter}`,
        onRemove: () => updateParam('state', 'all'),
      });
    }
    if (levelFilter !== 'all') {
      chips.push({
        key: 'level',
        label: levelFilter === 'central' ? t('Central Govt', 'केंद्र सरकार') : t('State Govt', 'राज्य सरकार'),
        onRemove: () => updateParam('level', 'all'),
      });
    }
    if (sectorFilter !== 'all') {
      const sec = CATEGORIES.find((c) => c.id === sectorFilter);
      chips.push({
        key: 'sector',
        label: sec ? t(sec.en, sec.hi) : sectorFilter,
        onRemove: () => updateParam('sector', 'all'),
      });
    }
    if (educationFilter !== 'all') {
      const edu = SCHOLARSHIP_EDUCATION_LEVELS.find((e) => e.id === educationFilter);
      chips.push({
        key: 'education',
        label: edu ? t(edu.en, edu.hi) : educationFilter,
        onRemove: () => updateParam('education', 'all'),
      });
    }
    if (eligibilityFilter !== 'all') {
      const el = ELIGIBILITY_FILTER_OPTIONS.find((o) => o.id === eligibilityFilter);
      chips.push({
        key: 'eligibility',
        label: el ? t(el.en, el.hi) : eligibilityFilter,
        onRemove: () => updateParam('eligibility', 'all'),
      });
    }
    if (statusFilter !== 'all') {
      const stMeta = APPLICATION_STATUS_META[statusFilter];
      chips.push({
        key: 'status',
        label: `${t('Status:', 'स्थिति:')} ${stMeta ? t(stMeta.en, stMeta.hi) : statusFilter}`,
        onRemove: () => updateParam('status', 'all'),
      });
    }
    if (savedOnly) {
      chips.push({
        key: 'saved',
        label: t('Saved Bookmarks Only', 'केवल सहेजी गई योजनाएँ'),
        onRemove: () => updateParam('saved', 'false'),
      });
    }
    return chips;
  })();

  return (
    <div className="bg-slate-50 py-8 md:py-10 min-h-full">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Page Header / State-Specific Summary Banner */}
        <FadeUp>
          {selectedStateInfo ? (
            <div className="bg-white border border-blue-200/80 rounded-2xl p-6 shadow-card space-y-5">
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-royal-blue font-body text-label-md">
                      <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                        location_on
                      </span>
                      {selectedStateInfo.type === 'ut'
                        ? t('Union Territory', 'केंद्र शासित प्रदेश')
                        : t('State', 'राज्य')}{' '}
                      • {selectedStateInfo.code}
                    </span>
                    <span className="font-body text-xs text-slate-500">
                      {t('Showing State + Applicable Central Schemes', 'राज्य व लागू केंद्रीय योजनाएँ')}
                    </span>
                  </div>
                  <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-slate-900">
                    {t(
                      `Government Schemes in ${selectedStateInfo.en}`,
                      `${selectedStateInfo.hi} में सरकारी योजनाएँ`
                    )}
                  </h1>
                  <p className="font-body text-body-md text-slate-600 max-w-2xl">
                    {t(
                      `Showing verified ${selectedStateInfo.en} state programs alongside applicable all-India Central Government schemes.`,
                      `${selectedStateInfo.hi} की सत्यापित राज्य योजनाओं के साथ लागू केंद्रीय सरकारी योजनाएँ दिखाई जा रही हैं।`
                    )}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => updateParam('state', 'all')}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 font-body text-label-md transition-colors"
                  >
                    <span className="material-symbols-outlined text-[17px]" aria-hidden="true">
                      close
                    </span>
                    <span>{t('Clear State Filter', 'राज्य फ़िल्टर हटाएँ')}</span>
                  </button>
                  <Link
                    to={`/scholarships?state=${selectedStateInfo.slug}`}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-light-primary text-white hover:bg-royal-blue font-body text-label-md transition-colors shadow-sm"
                  >
                    <span className="material-symbols-outlined text-[17px]" aria-hidden="true">
                      school
                    </span>
                    <span>
                      {t(
                        `Scholarships in ${selectedStateInfo.code} (${stateBreakdown.scholarshipsCount})`,
                        `${selectedStateInfo.hi} छात्रवृत्तियाँ (${stateBreakdown.scholarshipsCount})`
                      )}
                    </span>
                  </Link>
                </div>
              </div>

              {/* State Metrics Row */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-4 border-t border-slate-100">
                <div className="rounded-xl bg-slate-50 border border-slate-200/80 px-4 py-3">
                  <p className="font-body text-xs text-slate-500">
                    {t('Total Matching Schemes', 'कुल मिलान योजनाएँ')}
                  </p>
                  <p className="font-headline text-headline-sm text-slate-900 tabular-nums mt-0.5">
                    {totalCount}
                  </p>
                </div>
                <div className="rounded-xl bg-indigo-50/70 border border-indigo-200/70 px-4 py-3">
                  <p className="font-body text-xs text-indigo-700">
                    {t(`${selectedStateInfo.code} State Schemes`, `${selectedStateInfo.hi} राज्य योजनाएँ`)}
                  </p>
                  <p className="font-headline text-headline-sm text-indigo-900 tabular-nums mt-0.5">
                    {stateBreakdown.stateCount}
                  </p>
                </div>
                <div className="rounded-xl bg-blue-50/70 border border-blue-200/70 px-4 py-3">
                  <p className="font-body text-xs text-royal-blue">
                    {t('Central Govt Schemes', 'केंद्रीय सरकारी योजनाएँ')}
                  </p>
                  <p className="font-headline text-headline-sm text-light-primary tabular-nums mt-0.5">
                    {stateBreakdown.centralCount}
                  </p>
                </div>
                <Link
                  to={`/scholarships?state=${selectedStateInfo.slug}`}
                  className="rounded-xl bg-emerald-50/70 border border-emerald-200/70 px-4 py-3 hover:border-emerald-400 transition-colors"
                >
                  <p className="font-body text-xs text-emerald-700">
                    {t('Available Scholarships', 'उपलब्ध छात्रवृत्तियाँ')}
                  </p>
                  <p className="font-headline text-headline-sm text-emerald-900 tabular-nums mt-0.5">
                    {stateBreakdown.scholarshipsCount}
                  </p>
                </Link>
              </div>
            </div>
          ) : (
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="space-y-1.5">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200/80 text-royal-blue font-body text-label-md">
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    travel_explore
                  </span>
                  {t('Central & State Scheme Directory', 'केंद्रीय एवं राज्य योजना निर्देशिका')}
                </span>
                <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-slate-900">
                  {t('Explore Verified Government Schemes', 'सत्यापित सरकारी योजनाएँ खोजें')}
                </h1>
                <p className="font-body text-body-md text-slate-600 max-w-2xl">
                  {t(
                    'Combine beneficiary groups, state availability, education level, eligibility, and application status to find exact official schemes.',
                    'लाभार्थी वर्ग, राज्य, शिक्षा स्तर, पात्रता और आवेदन स्थिति के अनुसार सटीक सरकारी योजनाएँ खोजें।'
                  )}
                </p>
              </div>

              <Link
                to="/scholarships"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-800 hover:border-royal-blue hover:text-royal-blue font-body text-label-md transition-colors shrink-0 shadow-sm"
              >
                <span className="material-symbols-outlined text-[18px] text-royal-blue" aria-hidden="true">
                  school
                </span>
                <span>{t('Dedicated Scholarships Page', 'समर्पित छात्रवृत्ति पृष्ठ देखें')}</span>
              </Link>
            </div>
          )}
        </FadeUp>

        {/* Filter Panel */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-soft space-y-4">
          {/* Search + Multi-Select Beneficiary Pills */}
          <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center">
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
                onChange={(e) => updateParam('q', e.target.value)}
                placeholder={t(
                  'Search by scheme name, ministry, benefit, or portal...',
                  'योजना नाम, मंत्रालय, लाभ या पोर्टल से खोजें...'
                )}
                aria-label={t('Search schemes', 'योजनाएँ खोजें')}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-3 py-2.5 font-body text-body-md text-slate-900 placeholder:text-slate-400 focus:border-royal-blue focus:ring-2 focus:ring-royal-blue/20"
              />
            </div>

            {/* Multi-select Beneficiary Category Toggles */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-body text-xs font-medium text-slate-500 mr-1">
                {t('Beneficiaries:', 'लाभार्थी वर्ग:')}
              </span>
              {BENEFICIARY_GROUPS.map((g) => {
                const active = selectedBeneficiaries.includes(g.id);
                return (
                  <button
                    key={g.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleBeneficiaryFilter(g.id)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border font-body text-label-md transition-all ${
                      active
                        ? 'bg-royal-blue text-white border-royal-blue shadow-sm'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-royal-blue/50'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                      {active ? 'check_circle' : g.icon}
                    </span>
                    <span>{t(g.en, g.hi)}</span>
                  </button>
                );
              })}

              <button
                type="button"
                aria-pressed={savedOnly}
                onClick={() => updateParam('saved', savedOnly ? 'false' : 'true')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border font-body text-label-md transition-colors ${
                  savedOnly
                    ? 'bg-amber-50 border-amber-300 text-amber-800'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  bookmark
                </span>
                <span>{t('Saved', 'सहेजे गए')} ({savedIds.length})</span>
              </button>
            </div>
          </div>

          {/* Detailed Dropdown Filters Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3 pt-2 border-t border-slate-100">
            <select
              value={selectedStateInfo ? selectedStateInfo.slug : stateFilter === 'all' ? 'all' : ''}
              onChange={(e) => updateParam('state', e.target.value)}
              aria-label={t('Filter by State or UT', 'राज्य चुनें')}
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
              onChange={(e) => updateParam('level', e.target.value)}
              aria-label={t('Filter by Government Type', 'सरकार का प्रकार')}
              className="rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 font-body text-body-sm text-slate-800 focus:border-royal-blue focus:ring-2 focus:ring-royal-blue/20"
            >
              <option value="all">{t('Govt: Central & State', 'सरकार: केंद्र व राज्य')}</option>
              <option value="central">{t('Central Government Only', 'केवल केंद्र सरकार')}</option>
              <option value="state">{t('State Government Only', 'केवल राज्य सरकार')}</option>
            </select>

            <select
              value={sectorFilter}
              onChange={(e) => updateParam('sector', e.target.value)}
              aria-label={t('Filter by Policy Sector', 'नीति क्षेत्र चुनें')}
              className="rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 font-body text-body-sm text-slate-800 focus:border-royal-blue focus:ring-2 focus:ring-royal-blue/20"
            >
              <option value="all">{t('Sector: All Sectors', 'क्षेत्र: सभी क्षेत्र')}</option>
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {t(c.en, c.hi)}
                </option>
              ))}
            </select>

            <select
              value={educationFilter}
              onChange={(e) => updateParam('education', e.target.value)}
              aria-label={t('Filter by Education Level', 'शिक्षा स्तर चुनें')}
              className="rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 font-body text-body-sm text-slate-800 focus:border-royal-blue focus:ring-2 focus:ring-royal-blue/20"
            >
              <option value="all">{t('Education: All Levels', 'शिक्षा: सभी स्तर')}</option>
              {SCHOLARSHIP_EDUCATION_LEVELS.map((ed) => (
                <option key={ed.id} value={ed.id}>
                  {t(ed.en, ed.hi)}
                </option>
              ))}
            </select>

            <select
              value={eligibilityFilter}
              onChange={(e) => updateParam('eligibility', e.target.value)}
              aria-label={t('Filter by Eligibility', 'पात्रता चुनें')}
              className="rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 font-body text-body-sm text-slate-800 focus:border-royal-blue focus:ring-2 focus:ring-royal-blue/20"
            >
              {ELIGIBILITY_FILTER_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {t(opt.en, opt.hi)}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => updateParam('status', e.target.value)}
              aria-label={t('Filter by Application Status', 'आवेदन स्थिति चुनें')}
              className="rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 font-body text-body-sm text-slate-800 focus:border-royal-blue focus:ring-2 focus:ring-royal-blue/20"
            >
              <option value="all">{t('Status: All', 'स्थिति: सभी')}</option>
              {Object.values(APPLICATION_STATUS_META).map((st) => (
                <option key={st.key} value={st.key}>
                  {t(st.en, st.hi)}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Active Filter Chips & Total Count Row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-body text-body-sm font-medium text-slate-700 tabular-nums">
              {t('Showing', 'परिणाम:')} <strong>{paginatedSchemes.length}</strong>{' '}
              {t('of', 'में से')} <strong>{totalCount}</strong>{' '}
              {t('verified schemes', 'सत्यापित योजनाएँ')}
            </span>

            {activeChips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={chip.onRemove}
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
              onClick={clearAllFilters}
              className="self-start sm:self-auto px-3.5 py-1.5 rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 font-body text-label-md transition-colors shrink-0"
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
              {t('Unable to Load Schemes', 'योजनाएँ लोड करने में समस्या')}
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
              {paginatedSchemes.map((scheme) => (
                <StaggerItem key={scheme.id}>
                  <SchemeCard scheme={scheme} onSelect={setActiveScheme} />
                </StaggerItem>
              ))}
            </StaggerGrid>

            {isLoadingMore && <SchemeSkeletonGrid count={Math.min(3, remainingCount || 3)} />}

            {/* Pagination / Load More Controls */}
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
                      ? t('Loading more schemes...', 'और योजनाएँ लोड हो रही हैं...')
                      : t(
                          `Load More Schemes (${remainingCount} remaining)`,
                          `और योजनाएँ देखें (${remainingCount} शेष)`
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
                  <span>{t('No More Schemes Available', 'सभी उपलब्ध योजनाएँ दिखाई जा चुकी हैं')}</span>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
              <span className="material-symbols-outlined text-[26px]" aria-hidden="true">
                filter_alt_off
              </span>
            </div>
            <h2 className="font-headline text-headline-sm text-slate-900">
              {t('No Matching Schemes Found', 'कोई मिलती-जुलती योजना नहीं मिली')}
            </h2>
            <p className="font-body text-body-md text-slate-600 max-w-md mx-auto">
              {t(
                'Try clearing one or more active filters, selecting All India, or searching with broader keywords.',
                'कृपया कुछ फ़िल्टर हटाएँ, संपूर्ण भारत चुनें या सामान्य शब्दों से खोजें।'
              )}
            </p>
            <button
              type="button"
              onClick={clearAllFilters}
              className="px-5 py-2.5 rounded-xl bg-light-primary text-white font-body text-label-lg hover:bg-royal-blue transition-colors"
            >
              {t('Clear All Filters', 'सभी फ़िल्टर साफ़ करें')}
            </button>
          </div>
        )}
      </div>

      <SchemeDetailModal scheme={activeScheme} onClose={() => setActiveScheme(null)} />
    </div>
  );
}
