import { motion } from 'framer-motion';
import { useLanguage } from '../context/LanguageContext';
import { useUser } from '../context/UserContext';
import {
  APPLICATION_STATUS_META,
  SCHOLARSHIP_EDUCATION_LEVELS,
  SCHOLARSHIP_TYPES,
  STATES_AND_UTS,
} from '../data/schemesData';

/**
 * Redesigned Scholarship Card displaying education level, provider, award, eligibility,
 * verified registration start date, last date, color-coded application status, and actions.
 */
export default function ScholarshipCard({ scholarship, onSelect }) {
  const { t } = useLanguage();
  const { savedIds, toggleSavedScheme } = useUser();

  if (!scholarship || !scholarship.id) return null;

  const isSaved = savedIds.includes(scholarship.id);
  const eduLevel = SCHOLARSHIP_EDUCATION_LEVELS.find((e) => e.id === scholarship.educationLevel);
  const schType = SCHOLARSHIP_TYPES.find((item) => item.id === scholarship.type);
  const isCentral = scholarship.level === 'central';
  const statusMeta =
    APPLICATION_STATUS_META[scholarship.applicationStatus] || APPLICATION_STATUS_META.not_announced;
  const statesList = Array.isArray(scholarship.states) ? scholarship.states : ['all'];

  const stateNames = statesList.includes('all')
    ? t('All India', 'संपूर्ण भारत')
    : statesList
        .map((slug) => {
          const found = STATES_AND_UTS.find((s) => s.slug === slug);
          return found ? t(found.en, found.hi) : slug;
        })
        .join(', ');

  return (
    <motion.article
      whileHover={{ y: -3 }}
      transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
      className="group bg-white border border-slate-200/90 rounded-2xl p-5 shadow-card hover:shadow-card-hover hover:border-royal-blue/40 transition-all duration-200 flex flex-col justify-between gap-4 h-full"
    >
      <div className="space-y-3.5">
        {/* Top Badges & Bookmark */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {eduLevel && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-blue-50 text-royal-blue border border-blue-100 font-body text-[11px] font-medium">
                {t(eduLevel.en, eduLevel.hi)}
              </span>
            )}
            <span
              className={`px-2.5 py-0.5 rounded-full font-body text-[11px] font-medium border ${
                isCentral
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-indigo-50 text-indigo-700 border-indigo-200'
              }`}
            >
              {isCentral ? t('Central', 'केंद्र') : t('State', 'राज्य')}
            </span>
          </div>

          <button
            type="button"
            onClick={() => toggleSavedScheme(scholarship.id)}
            aria-label={isSaved ? t('Remove bookmark', 'बुकमार्क हटाएँ') : t('Bookmark scholarship', 'छात्रवृत्ति सहेजें')}
            aria-pressed={isSaved}
            className={`w-8 h-8 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
              isSaved
                ? 'bg-amber-50 border-amber-200 text-amber-600'
                : 'bg-white border-slate-200 text-slate-400 hover:text-royal-blue hover:border-royal-blue/40'
            }`}
          >
            <span
              className="material-symbols-outlined text-[17px]"
              style={{ fontVariationSettings: isSaved ? "'FILL' 1" : "'FILL' 0" }}
              aria-hidden="true"
            >
              bookmark
            </span>
          </button>
        </div>

        {/* Title & Provider */}
        <div className="space-y-1">
          <h3 className="font-title text-title-lg text-slate-900 group-hover:text-royal-blue transition-colors line-clamp-2">
            {t(scholarship.titleEn, scholarship.titleHi)}
          </h3>
          <p className="font-body text-body-sm text-slate-500 line-clamp-1">
            {t(scholarship.providerEn, scholarship.providerHi)}
          </p>
        </div>

        {/* State & Type Row */}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-body text-slate-600">
          <span className="inline-flex items-center gap-1">
            <span className="material-symbols-outlined text-[14px] text-slate-400" aria-hidden="true">
              location_on
            </span>
            {stateNames}
          </span>
          {schType && (
            <span className="inline-flex items-center gap-1">
              <span className="material-symbols-outlined text-[14px] text-slate-400" aria-hidden="true">
                workspace_premium
              </span>
              {t(schType.en, schType.hi)}
            </span>
          )}
        </div>

        {/* Award Callout */}
        <div className="rounded-xl bg-blue-50/75 border border-blue-100 px-3.5 py-2.5">
          <p className="font-body text-[11px] font-medium uppercase tracking-wide text-royal-blue/80">
            {t('Scholarship Award', 'छात्रवृत्ति राशि')}
          </p>
          <p className="font-body text-body-sm font-semibold text-light-primary leading-snug mt-0.5">
            {t(scholarship.amountEn, scholarship.amountHi)}
          </p>
        </div>

        {/* Eligibility */}
        <p className="font-body text-body-sm text-slate-600 line-clamp-2">
          <span className="font-semibold text-slate-800">{t('Eligibility:', 'पात्रता:')} </span>
          {t(scholarship.eligibilityEn, scholarship.eligibilityHi)}
        </p>

        {/* Dedicated Registration Dates & Status Box */}
        <div className="rounded-xl border border-slate-200/90 bg-slate-50/80 p-3 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[11px] font-semibold ${statusMeta.badgeClass}`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${statusMeta.dotClass}`} aria-hidden="true" />
              {t(statusMeta.en, statusMeta.hi)}
            </span>
            <span className="font-mono text-[11px] font-medium text-slate-500">
              {scholarship.academicYear || 'AY 2026–27'}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-200/70 text-[11px] font-body">
            <div>
              <p className="text-slate-400">{t('Registration Start', 'पंजीकरण आरंभ')}</p>
              <p className="font-medium text-slate-800 truncate">
                {t(
                  scholarship.registrationStartDateEn || 'Not Announced',
                  scholarship.registrationStartDateHi || 'तिथि घोषित नहीं'
                )}
              </p>
            </div>
            <div>
              <p className="text-slate-400">{t('Last Date to Apply', 'अंतिम तिथि')}</p>
              <p className="font-medium text-slate-800 truncate">
                {t(
                  scholarship.lastDateToApplyEn || scholarship.deadlineEn || 'Not Announced',
                  scholarship.lastDateToApplyHi || scholarship.deadlineHi || 'तिथि घोषित नहीं'
                )}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Actions & Last Verified */}
      <div className="pt-3 border-t border-slate-100 space-y-2.5">
        <div className="flex items-center justify-between gap-2 text-[11px] font-body text-slate-500">
          <span className="truncate">{t(scholarship.officialSourceEn, scholarship.officialSourceHi)}</span>
          <span className="shrink-0 tabular-nums">
            {t('Verified:', 'सत्यापित:')} {t(scholarship.lastVerifiedEn, scholarship.lastVerifiedHi)}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onSelect?.(scholarship)}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white text-slate-800 hover:border-royal-blue hover:text-royal-blue font-body text-label-md transition-colors"
          >
            <span>{t('View Details', 'विवरण देखें')}</span>
          </button>
          <a
            href={scholarship.officialUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl bg-light-primary text-white hover:bg-royal-blue font-body text-label-md transition-colors"
          >
            <span className="truncate">{t('Visit Official Site', 'आधिकारिक वेबसाइट')}</span>
            <span className="material-symbols-outlined text-[15px] shrink-0" aria-hidden="true">
              open_in_new
            </span>
          </a>
        </div>
      </div>
    </motion.article>
  );
}
