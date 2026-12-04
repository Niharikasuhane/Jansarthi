import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useUser } from '../context/UserContext';
import {
  ALL_SUBCATEGORIES,
  APPLICATION_STATUS_META,
  STATES_AND_UTS,
} from '../data/schemesData';

/**
 * Redesigned JanSarthi Scheme Card displaying ministry, applicability, benefit highlight,
 * eligibility preview, dedicated verified date & status box, official source, and dual actions.
 */
export default function SchemeCard({ scheme, onSelect }) {
  const { t } = useLanguage();
  const { savedIds, toggleSavedScheme } = useUser();

  if (!scheme || !scheme.id) return null;

  const isSaved = savedIds.includes(scheme.id);
  const sub = ALL_SUBCATEGORIES.find((item) => item.id === scheme.subcategory);
  const isCentral = scheme.level === 'central';
  const statusMeta =
    APPLICATION_STATUS_META[scheme.applicationStatus] || APPLICATION_STATUS_META.not_announced;
  const statesList = Array.isArray(scheme.states) ? scheme.states : ['all'];

  const stateNames = statesList.includes('all')
    ? t('All India (28 States & 8 UTs)', 'संपूर्ण भारत (सभी राज्य व केंद्र शासित प्रदेश)')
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
        {/* Top Metadata Badges & Bookmark */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {sub && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 font-body text-[11px] font-medium">
                {t(sub.groupEn, sub.groupHi)}
              </span>
            )}
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-body text-[11px] font-medium border ${
                isCentral
                  ? 'bg-blue-50 text-royal-blue border-blue-200'
                  : 'bg-indigo-50 text-indigo-700 border-indigo-200'
              }`}
            >
              {isCentral ? t('Central Govt', 'केंद्र सरकार') : t('State Govt', 'राज्य सरकार')}
            </span>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {onSelect && (
              <button
                type="button"
                onClick={() => onSelect(scheme)}
                title={t('Quick Preview', 'त्वरित पूर्वावलोकन')}
                aria-label={t('Quick Preview', 'त्वरित पूर्वावलोकन')}
                className="w-8 h-8 rounded-full border border-slate-200 text-slate-400 hover:border-royal-blue/50 hover:text-royal-blue flex items-center justify-center transition-colors"
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  visibility
                </span>
              </button>
            )}
            <button
              type="button"
              onClick={() => toggleSavedScheme(scheme.id)}
              aria-label={isSaved ? t('Remove bookmark', 'बुकमार्क हटाएँ') : t('Bookmark scheme', 'योजना सहेजें')}
              aria-pressed={isSaved}
              className={`w-8 h-8 rounded-full border flex items-center justify-center transition-colors ${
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
        </div>

        {/* Title & Department */}
        <div className="space-y-1">
          <Link to={`/schemes/${scheme.id}`} className="block">
            <h3 className="font-title text-title-lg text-slate-900 group-hover:text-royal-blue transition-colors line-clamp-2">
              {t(scheme.titleEn, scheme.titleHi)}
            </h3>
          </Link>
          <p className="font-body text-body-sm text-slate-500 line-clamp-1">
            {t(scheme.ministryEn, scheme.ministryHi)}
          </p>
        </div>

        {/* State Applicability */}
        <div className="flex items-center gap-1.5 font-body text-xs text-slate-600">
          <span className="material-symbols-outlined text-[15px] text-slate-400 shrink-0" aria-hidden="true">
            location_on
          </span>
          <span className="truncate">{stateNames}</span>
        </div>

        {/* Benefit Highlight */}
        <div className="rounded-xl bg-blue-50/75 border border-blue-100 px-3.5 py-2.5">
          <p className="font-body text-[11px] font-medium uppercase tracking-wide text-royal-blue/80">
            {t('Key Benefit', 'मुख्य लाभ')}
          </p>
          <p className="font-body text-body-sm font-semibold text-light-primary leading-snug line-clamp-2 mt-0.5">
            {t(scheme.benefitEn, scheme.benefitHi)}
          </p>
        </div>

        {/* Short Eligibility Summary */}
        <p className="font-body text-body-sm text-slate-600 line-clamp-2">
          <span className="font-semibold text-slate-800">{t('Eligibility:', 'पात्रता:')} </span>
          {t(scheme.eligibilityEn?.[0] || scheme.summaryEn, scheme.eligibilityHi?.[0] || scheme.summaryHi)}
        </p>

        {/* Dedicated Registration Dates & Status Section */}
        <div className="rounded-xl border border-slate-200/90 bg-slate-50/80 p-3 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[11px] font-semibold ${statusMeta.badgeClass}`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${statusMeta.dotClass}`} aria-hidden="true" />
              {t(statusMeta.en, statusMeta.hi)}
            </span>
            <span className="font-mono text-[11px] font-medium text-slate-500">
              {scheme.schemeYear || 'FY 2026–27'}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-200/70 text-[11px] font-body">
            <div>
              <p className="text-slate-400">{t('Registration Start', 'पंजीकरण आरंभ')}</p>
              <p className="font-medium text-slate-800 truncate">
                {t(scheme.registrationStartDateEn || 'Not Announced', scheme.registrationStartDateHi || 'तिथि घोषित नहीं')}
              </p>
            </div>
            <div>
              <p className="text-slate-400">{t('Last Date to Apply', 'अंतिम तिथि')}</p>
              <p className="font-medium text-slate-800 truncate">
                {t(scheme.lastDateToApplyEn || 'Not Announced', scheme.lastDateToApplyHi || 'तिथि घोषित नहीं')}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Footer: Verified Metadata & Primary Actions */}
      <div className="pt-3 border-t border-slate-100 space-y-2.5">
        <div className="flex items-center justify-between gap-2 text-[11px] font-body text-slate-500">
          <span className="truncate">{t(scheme.officialSourceEn, scheme.officialSourceHi)}</span>
          <span className="shrink-0 tabular-nums">
            {t('Verified:', 'सत्यापित:')} {t(scheme.lastVerifiedEn, scheme.lastVerifiedHi)}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to={`/schemes/${scheme.id}`}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white text-slate-800 hover:border-royal-blue hover:text-royal-blue font-body text-label-md transition-colors"
          >
            <span>{t('View Details', 'विवरण देखें')}</span>
          </Link>
          <a
            href={scheme.officialUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl bg-light-primary text-white hover:bg-royal-blue font-body text-label-md transition-colors"
          >
            <span className="truncate">{t('Official Website', 'आधिकारिक वेबसाइट')}</span>
            <span className="material-symbols-outlined text-[15px] shrink-0" aria-hidden="true">
              open_in_new
            </span>
          </a>
        </div>
      </div>
    </motion.article>
  );
}
