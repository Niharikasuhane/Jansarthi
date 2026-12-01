import { useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useUser } from '../context/UserContext';
import { CATEGORIES, STATES_AND_UTS } from '../data/schemesData';

/**
 * Accessible dialog displaying full scheme eligibility, documents, and official portal link.
 */
export default function SchemeDetailModal({ scheme, onClose }) {
  const { lang, t } = useLanguage();
  const { savedIds, toggleSavedScheme } = useUser();

  useEffect(() => {
    if (!scheme) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [scheme, onClose]);

  if (!scheme) return null;

  const isSaved = savedIds.includes(scheme.id);
  const category = CATEGORIES.find((c) => c.slug === scheme.category);
  const stateObj =
    scheme.state === 'all'
      ? null
      : STATES_AND_UTS.find((s) => s.slug === scheme.state);
  const eligibility = lang === 'hi' ? scheme.eligibilityHi : scheme.eligibilityEn;
  const documents = lang === 'hi' ? scheme.documentsHi : scheme.documentsEn;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-light-on-surface/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="scheme-modal-title"
      onClick={onClose}
    >
      <div
        className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 bg-light-surface-container-lowest border-b border-light-outline-variant px-6 py-4 flex items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-body text-label-md">
                {scheme.level === 'central'
                  ? t('Central Government', 'केंद्र सरकार')
                  : stateObj
                    ? t(stateObj.en, stateObj.hi)
                    : t('State Government', 'राज्य सरकार')}
              </span>
              {category && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-light-surface-container-low border border-light-outline-variant font-body text-label-md text-light-on-surface-variant">
                  {t(category.en, category.hi)}
                </span>
              )}
            </div>
            <h2
              id="scheme-modal-title"
              className="font-headline text-headline-md text-light-on-surface"
            >
              {t(scheme.titleEn, scheme.titleHi)}
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              {t(scheme.ministryEn, scheme.ministryHi)}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t('Close details', 'विवरण बंद करें')}
            className="w-9 h-9 rounded-md border border-light-outline-variant flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container-low shrink-0"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6">
          {/* Benefit Highlight */}
          <div className="p-4 rounded-lg bg-success-container/50 border border-light-primary/20 flex items-center gap-3">
            <div className="w-10 h-10 rounded-md bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                payments
              </span>
            </div>
            <div>
              <div className="font-body text-label-md text-on-success-container uppercase tracking-wide">
                {t('Key Benefit', 'मुख्य लाभ')}
              </div>
              <div className="font-headline text-headline-sm text-on-success-container">
                {t(scheme.benefitEn, scheme.benefitHi)}
              </div>
            </div>
          </div>

          {/* Overview */}
          <div>
            <h3 className="font-title text-title-md text-light-on-surface mb-1.5">
              {t('Scheme Overview', 'योजना का विवरण')}
            </h3>
            <p className="font-body text-body-md text-light-on-surface-variant">
              {t(scheme.descEn, scheme.descHi)}
            </p>
          </div>

          {/* Eligibility */}
          <div>
            <h3 className="font-title text-title-md text-light-on-surface mb-2">
              {t('Eligibility Criteria', 'पात्रता मानदंड')}
            </h3>
            <ul className="space-y-2">
              {eligibility.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2 font-body text-body-md text-light-on-surface-variant">
                  <span className="material-symbols-outlined text-light-primary text-title-md mt-0.5 shrink-0" aria-hidden="true">
                    check_circle
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Documents */}
          <div>
            <h3 className="font-title text-title-md text-light-on-surface mb-2">
              {t('Documents Required', 'आवश्यक दस्तावेज़')}
            </h3>
            <div className="flex flex-wrap gap-2">
              {documents.map((doc, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-light-surface-container-low border border-light-outline-variant font-body text-body-sm text-light-on-surface"
                >
                  <span className="material-symbols-outlined text-light-secondary text-body-md" aria-hidden="true">
                    description
                  </span>
                  {doc}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="border-t border-light-outline-variant px-6 py-4 bg-light-surface-container-low flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => toggleSavedScheme(scheme.id)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-body text-label-lg hover:bg-light-surface-container transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">
              {isSaved ? 'bookmark_added' : 'bookmark_border'}
            </span>
            {isSaved ? t('Saved in Bookmarks', 'बुकमार्क में सहेजा गया') : t('Save Scheme', 'योजना सहेजें')}
          </button>

          <a
            href={scheme.officialUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-light-primary text-light-on-primary font-body text-label-lg shadow-sm hover:bg-light-primary-container transition-colors duration-state-change"
          >
            <span>{t('Visit Official Portal', 'आधिकारिक पोर्टल पर जाएँ')}</span>
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              open_in_new
            </span>
          </a>
        </div>
      </div>
    </div>
  );
}
