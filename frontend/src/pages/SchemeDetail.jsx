import { Link, useParams } from 'react-router-dom'
import { useLanguage } from '../context/LanguageContext'
import { useUser } from '../context/UserContext'
import { CATEGORIES, SCHEMES, STATES_AND_UTS } from '../data/schemesData'

export default function SchemeDetail() {
  const { id } = useParams()
  const { lang, t } = useLanguage()
  const { savedIds, toggleSavedScheme } = useUser()

  const scheme = SCHEMES.find((item) => item.id === id)

  if (!scheme) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center space-y-4">
        <div className="w-14 h-14 mx-auto rounded-full bg-light-error-container text-light-error flex items-center justify-center">
          <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
            error_outline
          </span>
        </div>
        <h1 className="font-headline text-headline-md text-light-on-surface">
          {t('Scheme Not Found', 'योजना नहीं मिली')}
        </h1>
        <p className="font-body text-body-md text-light-on-surface-variant">
          {t(
            'The requested scheme could not be located in our directory.',
            'अनुरोधित योजना हमारी निर्देशिका में नहीं मिल सकी।'
          )}
        </p>
        <Link
          to="/explore"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-light-primary text-light-on-primary font-body text-label-lg"
        >
          <span>{t('Back to Explore Schemes', 'योजनाओं पर वापस जाएं')}</span>
        </Link>
      </div>
    )
  }

  const category = CATEGORIES.find((c) => c.slug === scheme.category)
  const stateObj =
    scheme.state === 'all'
      ? null
      : STATES_AND_UTS.find((s) => s.slug === scheme.state)
  const isSaved = savedIds.includes(scheme.id)
  const eligibility = lang === 'hi' ? scheme.eligibilityHi : scheme.eligibilityEn
  const documents = lang === 'hi' ? scheme.documentsHi : scheme.documentsEn

  return (
    <div className="bg-light-surface">
      {/* Top Breadcrumb & Overview */}
      <section className="bg-light-surface-container-lowest border-b border-light-outline-variant">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
          <nav className="flex items-center gap-2 font-body text-body-sm text-light-on-surface-variant" aria-label="Breadcrumb">
            <Link to="/" className="hover:text-light-primary">
              {t('Home', 'होम')}
            </Link>
            <span>/</span>
            <Link to="/explore" className="hover:text-light-primary">
              {t('Explore Schemes', 'योजनाएँ देखें')}
            </Link>
            <span>/</span>
            <span className="text-light-on-surface truncate">
              {lang === 'hi' ? scheme.titleHi : scheme.titleEn}
            </span>
          </nav>

          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-gutter-lg">
            <div className="space-y-3 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1 px-3 py-1 rounded-full font-body text-label-md ${
                    scheme.level === 'central'
                      ? 'bg-light-tertiary-container text-light-on-tertiary-container'
                      : 'bg-light-secondary-container text-light-on-secondary-container'
                  }`}
                >
                  <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                    {scheme.level === 'central' ? 'account_balance' : 'location_on'}
                  </span>
                  {scheme.level === 'central'
                    ? t('Central Government Scheme', 'केंद्र सरकार की योजना')
                    : stateObj
                      ? t(stateObj.en, stateObj.hi)
                      : t('State Government', 'राज्य सरकार')}
                </span>
                {category && (
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-light-surface-container-low text-light-on-surface-variant border border-light-outline-variant font-body text-label-md">
                    <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                      {category.icon}
                    </span>
                    {lang === 'hi' ? category.hi : category.en}
                  </span>
                )}
              </div>

              <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface text-balance">
                {lang === 'hi' ? scheme.titleHi : scheme.titleEn}
              </h1>

              <p className="font-body text-body-md text-light-on-surface-variant">
                {lang === 'hi' ? scheme.ministryHi : scheme.ministryEn}
              </p>

              <p className="font-body text-body-lg text-light-on-surface pt-1">
                {lang === 'hi' ? scheme.descHi : scheme.descEn}
              </p>
            </div>

            {/* Action Card */}
            <div className="lg:w-72 shrink-0 bg-light-surface-container-low border border-light-outline-variant rounded-lg p-5 space-y-4">
              <div>
                <div className="font-body text-label-md text-light-on-surface-variant uppercase tracking-wide">
                  {t('Key Benefit', 'मुख्य लाभ')}
                </div>
                <div className="font-headline text-headline-sm text-light-primary mt-1">
                  {lang === 'hi' ? scheme.benefitHi : scheme.benefitEn}
                </div>
              </div>

              <div className="flex flex-col gap-2.5">
                <a
                  href={scheme.officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-light-primary text-light-on-primary font-body text-label-lg hover:bg-light-primary-container transition-colors duration-state-change"
                >
                  <span>{t('Visit Official Portal', 'आधिकारिक पोर्टल पर जाएं')}</span>
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    open_in_new
                  </span>
                </a>

                <button
                  type="button"
                  onClick={() => toggleSavedScheme(scheme.id)}
                  className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md border font-body text-label-lg transition-colors duration-state-change ${
                    isSaved
                      ? 'bg-light-secondary-container text-light-on-secondary-container border-light-primary/40'
                      : 'bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant hover:bg-light-surface-container'
                  }`}
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    {isSaved ? 'bookmark_added' : 'bookmark_border'}
                  </span>
                  <span>{isSaved ? t('Saved in Bookmarks', 'बुकमार्क में सहेजा गया') : t('Save Scheme', 'योजना सहेजें')}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Detailed Sections */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
        {/* Eligibility */}
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-md bg-light-tertiary-container text-light-tertiary flex items-center justify-center">
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                fact_check
              </span>
            </div>
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              {t('Eligibility Criteria', 'पात्रता मानदंड')}
            </h2>
          </div>
          <ul className="space-y-2.5 font-body text-body-md text-light-on-surface-variant">
            {eligibility.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="material-symbols-outlined text-title-md text-light-primary shrink-0 mt-0.5" aria-hidden="true">
                  check_circle
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Documents Required */}
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-md bg-warning-container text-on-warning-container flex items-center justify-center">
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                description
              </span>
            </div>
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              {t('Documents Required', 'आवश्यक दस्तावेज़')}
            </h2>
          </div>
          <ul className="space-y-2.5 font-body text-body-md text-light-on-surface-variant">
            {documents.map((doc, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="material-symbols-outlined text-title-md text-warning shrink-0 mt-0.5" aria-hidden="true">
                  task_alt
                </span>
                <span>{doc}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  )
}
