import { useLanguage } from '../context/LanguageContext';
import { useUser } from '../context/UserContext';
import { CATEGORIES, STATES_AND_UTS } from '../data/schemesData';

/**
 * Reusable bilingual card presenting a government scheme summary and quick actions.
 */
export default function SchemeCard({ scheme, onSelect }) {
  const { t } = useLanguage();
  const { savedIds, toggleSavedScheme } = useUser();

  const isSaved = savedIds.includes(scheme.id);
  const category = CATEGORIES.find((c) => c.slug === scheme.category);
  const stateObj =
    scheme.state === 'all'
      ? null
      : STATES_AND_UTS.find((s) => s.slug === scheme.state);

  return (
    <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 flex flex-col justify-between gap-gutter-md hover:border-light-primary transition-colors duration-state-change shadow-sm">
      <div className="space-y-3">
        {/* Top Meta Badges */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-body text-label-md ${
                scheme.level === 'central'
                  ? 'bg-light-tertiary-container text-light-on-tertiary-container'
                  : 'bg-light-secondary-container text-light-on-secondary-container'
              }`}
            >
              <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                {scheme.level === 'central' ? 'public' : 'location_on'}
              </span>
              {scheme.level === 'central'
                ? t('Central Scheme', 'केंद्रीय योजना')
                : stateObj
                  ? t(stateObj.en, stateObj.hi)
                  : t('State Scheme', 'राज्य योजना')}
            </span>

            {scheme.verified && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-success-container text-on-success-container font-body text-label-md">
                <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                  verified
                </span>
                {t('Verified', 'सत्यापित')}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => toggleSavedScheme(scheme.id)}
            aria-label={
              isSaved
                ? t('Remove bookmark', 'बुकमार्क हटाएँ')
                : t('Save scheme', 'योजना सहेजें')
            }
            aria-pressed={isSaved}
            className={`w-8 h-8 rounded-full inline-flex items-center justify-center border transition-colors duration-state-change shrink-0 ${
              isSaved
                ? 'bg-light-secondary-container border-light-primary text-light-primary'
                : 'bg-light-surface-container-low border-light-outline-variant text-light-on-surface-variant hover:text-light-primary'
            }`}
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              {isSaved ? 'bookmark_added' : 'bookmark_border'}
            </span>
          </button>
        </div>

        {/* Title & Ministry */}
        <div>
          <h3 className="font-headline text-headline-sm text-light-on-surface leading-snug">
            {t(scheme.titleEn, scheme.titleHi)}
          </h3>
          <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
            {t(scheme.ministryEn, scheme.ministryHi)}
          </p>
        </div>

        {/* Benefit Callout */}
        <div className="px-3 py-2 rounded-md bg-light-surface-container-low border border-light-outline-variant/60 flex items-center gap-2">
          <span className="material-symbols-outlined text-light-primary text-title-lg shrink-0" aria-hidden="true">
            payments
          </span>
          <span className="font-body text-label-lg text-light-primary">
            {t(scheme.benefitEn, scheme.benefitHi)}
          </span>
        </div>

        {/* Description */}
        <p className="font-body text-body-md text-light-on-surface-variant line-clamp-3">
          {t(scheme.descEn, scheme.descHi)}
        </p>
      </div>

      {/* Card Footer */}
      <div className="pt-3 border-t border-light-outline-variant/70 flex items-center justify-between gap-2">
        {category && (
          <span className="inline-flex items-center gap-1.5 font-body text-label-md text-light-on-surface-variant">
            <span className="material-symbols-outlined text-body-md text-light-secondary" aria-hidden="true">
              {category.icon}
            </span>
            {t(category.en, category.hi)}
          </span>
        )}

        <button
          type="button"
          onClick={() => onSelect(scheme)}
          className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-md bg-light-primary text-light-on-primary font-body text-label-lg hover:bg-light-primary-container transition-colors duration-state-change ml-auto"
        >
          <span>{t('View Details', 'विवरण देखें')}</span>
          <span className="material-symbols-outlined text-body-md" aria-hidden="true">
            arrow_forward
          </span>
        </button>
      </div>
    </article>
  );
}
