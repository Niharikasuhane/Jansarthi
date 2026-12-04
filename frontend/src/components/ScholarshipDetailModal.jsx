import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useLanguage } from '../context/LanguageContext';
import { useUser } from '../context/UserContext';
import {
  APPLICATION_STATUS_META,
  SCHOLARSHIP_EDUCATION_LEVELS,
  SCHOLARSHIP_TYPES,
  STATES_AND_UTS,
} from '../data/schemesData';

/**
 * Detailed modal overlay for a Scholarship with verified start date, deadline, status,
 * academic year, documents checklist, official guidelines/portal link, and source attribution.
 */
export default function ScholarshipDetailModal({ scholarship, onClose }) {
  const { t } = useLanguage();
  const { savedIds, toggleSavedScheme } = useUser();

  useEffect(() => {
    if (!scholarship) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [scholarship, onClose]);

  const isSaved = scholarship ? savedIds.includes(scholarship.id) : false;
  const edu = scholarship
    ? SCHOLARSHIP_EDUCATION_LEVELS.find((e) => e.id === scholarship.educationLevel)
    : null;
  const schType = scholarship
    ? SCHOLARSHIP_TYPES.find((item) => item.id === scholarship.type)
    : null;
  const statusMeta = scholarship
    ? APPLICATION_STATUS_META[scholarship.applicationStatus] || APPLICATION_STATUS_META.not_announced
    : APPLICATION_STATUS_META.not_announced;

  const stateNames = scholarship
    ? scholarship.states.includes('all')
      ? t('All India', 'संपूर्ण भारत')
      : scholarship.states
          .map((slug) => {
            const st = STATES_AND_UTS.find((item) => item.slug === slug);
            return st ? t(st.en, st.hi) : slug;
          })
          .join(', ')
    : '';

  return (
    <AnimatePresence>
      {scholarship && (
        <motion.div
          key="scholarship-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="scholarship-modal-title"
        >
          <motion.div
            key={scholarship.id}
            initial={{ opacity: 0, scale: 0.96, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-2xl bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="px-6 py-5 border-b border-slate-200 flex items-start justify-between gap-4 bg-slate-50/70">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  {edu && (
                    <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-royal-blue border border-blue-200 font-body text-label-sm">
                      {t(edu.en, edu.hi)}
                    </span>
                  )}
                  {schType && (
                    <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 font-body text-label-sm">
                      {t(schType.en, schType.hi)}
                    </span>
                  )}
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border font-body text-label-sm font-medium ${statusMeta.badgeClass}`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${statusMeta.dotClass}`} aria-hidden="true" />
                    {t(statusMeta.en, statusMeta.hi)}
                  </span>
                </div>
                <h2 id="scholarship-modal-title" className="font-headline text-headline-md text-slate-900">
                  {t(scholarship.titleEn, scholarship.titleHi)}
                </h2>
                <p className="font-body text-body-sm text-slate-500">
                  {t(scholarship.providerEn, scholarship.providerHi)} • {stateNames}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={t('Close modal', 'बंद करें')}
                className="w-9 h-9 rounded-lg border border-slate-200 bg-white text-slate-500 hover:text-slate-900 hover:bg-slate-100 flex items-center justify-center shrink-0 transition-colors"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            {/* Body */}
            <div className="p-6 overflow-y-auto space-y-5">
              {/* Dates Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-body-sm">
                <div>
                  <p className="text-xs text-slate-500">{t('Registration Start', 'पंजीकरण आरंभ')}</p>
                  <p className="font-semibold text-slate-900">
                    {t(
                      scholarship.registrationStartDateEn || 'Not Announced',
                      scholarship.registrationStartDateHi || 'तिथि घोषित नहीं'
                    )}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">{t('Last Date to Apply', 'अंतिम तिथि')}</p>
                  <p className="font-semibold text-slate-900">
                    {t(
                      scholarship.lastDateToApplyEn || scholarship.deadlineEn || 'Not Announced',
                      scholarship.lastDateToApplyHi || scholarship.deadlineHi || 'तिथि घोषित नहीं'
                    )}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">{t('Academic Year & Verified', 'शैक्षणिक वर्ष')}</p>
                  <p className="font-semibold text-slate-900">
                    {scholarship.academicYear || 'AY 2026–27'} ({t(scholarship.lastVerifiedEn, scholarship.lastVerifiedHi)})
                  </p>
                </div>
              </div>

              {/* Award Amount */}
              <div className="rounded-xl bg-blue-50/80 border border-blue-200/70 p-4 flex items-start gap-3">
                <div className="w-10 h-10 rounded-lg bg-white text-royal-blue flex items-center justify-center shrink-0 shadow-sm">
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    school
                  </span>
                </div>
                <div>
                  <p className="font-body text-label-sm text-royal-blue">
                    {t('Scholarship Award & Financial Support', 'छात्रवृत्ति राशि एवं सहायता')}
                  </p>
                  <p className="font-title text-title-md text-light-primary">
                    {t(scholarship.amountEn, scholarship.amountHi)}
                  </p>
                </div>
              </div>

              {/* Eligibility */}
              <div className="space-y-1.5">
                <h3 className="font-title text-title-sm text-slate-900">
                  {t('Eligibility Criteria', 'पात्रता मानदंड')}
                </h3>
                <p className="font-body text-body-md text-slate-700 leading-relaxed">
                  {t(scholarship.eligibilityEn, scholarship.eligibilityHi)}
                </p>
              </div>

              {/* Documents */}
              <div className="space-y-2">
                <h3 className="font-title text-title-sm text-slate-900">
                  {t('Required Documents', 'आवश्यक दस्तावेज़')}
                </h3>
                <div className="flex flex-wrap gap-2">
                  {(t(scholarship.documentsEn, scholarship.documentsHi) || []).map((doc, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 text-slate-800 font-body text-body-sm"
                    >
                      <span className="material-symbols-outlined text-[15px] text-slate-500" aria-hidden="true">
                        description
                      </span>
                      {doc}
                    </span>
                  ))}
                </div>
              </div>

              {/* Source & Disclaimer */}
              <p className="text-xs font-body text-slate-500 border-t border-slate-100 pt-3">
                {t('Source:', 'स्रोत:')} {t(scholarship.officialSourceEn, scholarship.officialSourceHi)} •{' '}
                {t(
                  'Always confirm live portal cutoffs and institute verification dates on the official scholarship website.',
                  'कृपया आवेदन से पहले आधिकारिक छात्रवृत्ति पोर्टल पर अंतिम तिथियों की पुष्टि अवश्य करें।'
                )}
              </p>
            </div>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-slate-200 bg-slate-50/70 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => toggleSavedScheme(scholarship.id)}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border font-body text-label-md transition-colors ${
                  isSaved
                    ? 'bg-amber-50 border-amber-200 text-amber-700'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  {isSaved ? 'bookmark_added' : 'bookmark_add'}
                </span>
                <span>{isSaved ? t('Saved', 'सहेजा गया') : t('Save Scholarship', 'छात्रवृत्ति सहेजें')}</span>
              </button>

              <div className="flex flex-wrap items-center gap-2.5">
                {scholarship.officialGuidelinesUrl && (
                  <a
                    href={scholarship.officialGuidelinesUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 bg-white text-slate-800 font-body text-label-md hover:bg-slate-100 transition-colors"
                  >
                    <span>{t('Guidelines', 'दिशानिर्देश')}</span>
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                      article
                    </span>
                  </a>
                )}
                <a
                  href={scholarship.officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-light-primary text-white font-body text-label-md hover:bg-royal-blue transition-colors shadow-sm"
                >
                  <span>{t('Visit Official Website', 'आधिकारिक वेबसाइट')}</span>
                  <span className="material-symbols-outlined text-[17px]" aria-hidden="true">
                    open_in_new
                  </span>
                </a>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
