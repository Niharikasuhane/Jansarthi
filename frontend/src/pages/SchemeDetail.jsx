import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useLanguage } from '../context/LanguageContext';
import { useUser } from '../context/UserContext';
import {
  ALL_SUBCATEGORIES,
  APPLICATION_STATUS_META,
  CATEGORIES,
  SCHEMES,
  STATES_AND_UTS,
} from '../data/schemesData';
import SchemeCard from '../components/SchemeCard';
import SchemeDetailModal from '../components/SchemeDetailModal';

/**
 * Complete 2-Column Scheme Details Page displaying all 15 required sections:
 * Overview, Objectives, Eligibility, Beneficiary Categories, Benefits, Documents,
 * Application Process, Dates, Status, Department, State Availability, Guidelines,
 * Official Website CTA, Official Source & Last Verified, and Trust Disclaimer.
 */
export default function SchemeDetail() {
  const { id } = useParams();
  const { t } = useLanguage();
  const { savedIds, toggleSavedScheme } = useUser();
  const [modalScheme, setModalScheme] = useState(null);

  const scheme = SCHEMES.find((s) => s.id === id);

  if (!scheme) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-5">
        <div className="w-14 h-14 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
          <span className="material-symbols-outlined text-[28px]" aria-hidden="true">
            search_off
          </span>
        </div>
        <h1 className="font-headline text-headline-lg text-slate-900">
          {t('Scheme Not Found', 'योजना नहीं मिली')}
        </h1>
        <p className="font-body text-body-md text-slate-600">
          {t(
            'The requested scheme record may have moved or does not exist. Explore verified schemes below.',
            'अनुरोधित योजना उपलब्ध नहीं है। नीचे दी गई सत्यापित योजनाओं को देखें।'
          )}
        </p>
        <Link
          to="/explore"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-light-primary text-white font-body text-label-lg hover:bg-royal-blue transition-colors"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            arrow_back
          </span>
          <span>{t('Back to Explore Schemes', 'योजनाएँ खोजने पर वापस जाएँ')}</span>
        </Link>
      </div>
    );
  }

  const isSaved = savedIds.includes(scheme.id);
  const sub = ALL_SUBCATEGORIES.find((item) => item.id === scheme.subcategory);
  const sector = CATEGORIES.find((c) => c.id === scheme.category);
  const statusMeta =
    APPLICATION_STATUS_META[scheme.applicationStatus] || APPLICATION_STATUS_META.not_announced;

  const stateDisplay = scheme.states.includes('all')
    ? t('All India (28 States & 8 Union Territories)', 'संपूर्ण भारत (28 राज्य व 8 केंद्र शासित प्रदेश)')
    : scheme.states
        .map((slug) => {
          const st = STATES_AND_UTS.find((item) => item.slug === slug);
          return st ? t(st.en, st.hi) : slug;
        })
        .join(', ');

  const related = SCHEMES.filter(
    (item) =>
      item.id !== scheme.id &&
      (item.beneficiaryGroup === scheme.beneficiaryGroup || item.category === scheme.category)
  ).slice(0, 3);

  const objectives = t(scheme.objectivesEn, scheme.objectivesHi) || [];
  const eligibility = t(scheme.eligibilityEn, scheme.eligibilityHi) || [];
  const documents = t(scheme.documentsEn, scheme.documentsHi) || [];
  const steps = t(scheme.applicationProcessEn, scheme.applicationProcessHi) || [];

  return (
    <div className="bg-slate-50 py-8 md:py-10 min-h-full">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Breadcrumb */}
        <nav aria-label={t('Breadcrumb', 'नेविगेशन पथ')} className="flex flex-wrap items-center gap-2 font-body text-body-sm text-slate-500">
          <Link to="/" className="hover:text-royal-blue transition-colors">
            {t('Home', 'होम')}
          </Link>
          <span aria-hidden="true">/</span>
          <Link to="/explore" className="hover:text-royal-blue transition-colors">
            {t('Schemes', 'योजनाएँ')}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-slate-900 font-medium line-clamp-1">
            {t(scheme.titleEn, scheme.titleHi)}
          </span>
        </nav>

        {/* Top Header Card */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-card space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {sub && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-royal-blue border border-blue-200/80 font-body text-label-md">
                  <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                    {sub.icon}
                  </span>
                  {t(sub.groupEn, sub.groupHi)} • {t(sub.en, sub.hi)}
                </span>
              )}
              <span
                className={`px-3 py-1 rounded-full border font-body text-label-md ${
                  scheme.level === 'central'
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-indigo-50 text-indigo-700 border-indigo-200'
                }`}
              >
                {scheme.level === 'central' ? t('Central Govt', 'केंद्र सरकार') : t('State Govt', 'राज्य सरकार')}
              </span>
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border font-body text-label-md font-semibold ${statusMeta.badgeClass}`}
              >
                <span className={`w-2 h-2 rounded-full ${statusMeta.dotClass}`} aria-hidden="true" />
                {t(statusMeta.en, statusMeta.hi)}
              </span>
            </div>

            <button
              type="button"
              onClick={() => toggleSavedScheme(scheme.id)}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border font-body text-label-md transition-colors ${
                isSaved
                  ? 'bg-amber-50 border-amber-200 text-amber-700'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                {isSaved ? 'bookmark_added' : 'bookmark_add'}
              </span>
              <span>{isSaved ? t('Saved', 'सहेजा गया') : t('Save Scheme', 'योजना सहेजें')}</span>
            </button>
          </div>

          <div className="space-y-2">
            <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-slate-900">
              {t(scheme.titleEn, scheme.titleHi)}
            </h1>
            <p className="font-body text-body-md text-slate-600">
              {t(scheme.ministryEn, scheme.ministryHi)}
            </p>
          </div>
        </motion.div>

        {/* Main 2-Column Content Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT COLUMN (8 Cols): Overview, Objectives, Benefits, Eligibility, Categories, Documents, Process */}
          <div className="lg:col-span-8 space-y-6">
            {/* 1. Overview & 5. Benefits Highlight */}
            <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-soft space-y-5">
              <div className="space-y-2">
                <h2 className="font-headline text-headline-sm text-slate-900 flex items-center gap-2">
                  <span className="material-symbols-outlined text-royal-blue text-[22px]" aria-hidden="true">
                    info
                  </span>
                  {t('1. Overview', '1. योजना का सारांश')}
                </h2>
                <p className="font-body text-body-md text-slate-700 leading-relaxed">
                  {t(scheme.summaryEn, scheme.summaryHi)}
                </p>
              </div>

              <div className="rounded-xl bg-blue-50/85 border border-blue-200 p-4 space-y-1">
                <p className="font-body text-label-md text-royal-blue flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    payments
                  </span>
                  {t('Benefits & Financial Assistance', 'योजना के प्रमुख लाभ')}
                </p>
                <p className="font-title text-title-md text-light-primary">
                  {t(scheme.benefitEn, scheme.benefitHi)}
                </p>
              </div>
            </section>

            {/* 2. Scheme Objectives */}
            {objectives.length > 0 && (
              <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-soft space-y-3">
                <h2 className="font-headline text-headline-sm text-slate-900 flex items-center gap-2">
                  <span className="material-symbols-outlined text-royal-blue text-[22px]" aria-hidden="true">
                    target
                  </span>
                  {t('2. Objectives', '2. प्रमुख उद्देश्य')}
                </h2>
                <ul className="space-y-2.5">
                  {objectives.map((obj, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 font-body text-body-md text-slate-700">
                      <span className="material-symbols-outlined text-royal-blue text-[18px] mt-0.5 shrink-0" aria-hidden="true">
                        arrow_right_alt
                      </span>
                      <span>{obj}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* 3. Eligibility Criteria & 4. Beneficiary Categories */}
            <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-soft space-y-5">
              <div className="space-y-3">
                <h2 className="font-headline text-headline-sm text-slate-900 flex items-center gap-2">
                  <span className="material-symbols-outlined text-emerald-600 text-[22px]" aria-hidden="true">
                    verified
                  </span>
                  {t('3. Eligibility Criteria', '3. पात्रता मानदंड')}
                </h2>
                <ul className="space-y-2.5">
                  {eligibility.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 font-body text-body-md text-slate-700">
                      <span className="material-symbols-outlined text-emerald-600 text-[18px] mt-0.5 shrink-0" aria-hidden="true">
                        check_circle
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-4 border-t border-slate-100 space-y-2">
                <h3 className="font-title text-title-sm text-slate-900">
                  {t('4. Beneficiary Categories & Policy Sector', '4. लाभार्थी श्रेणी एवं नीति क्षेत्र')}
                </h3>
                <div className="flex flex-wrap gap-2">
                  {sub && (
                    <>
                      <span className="px-3 py-1.5 rounded-lg bg-blue-50 text-royal-blue border border-blue-100 font-body text-label-md">
                        {t('Beneficiary Group:', 'लाभार्थी वर्ग:')} {t(sub.groupEn, sub.groupHi)}
                      </span>
                      <span className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-800 font-body text-label-md">
                        {t('Subcategory:', 'उप-श्रेणी:')} {t(sub.en, sub.hi)}
                      </span>
                    </>
                  )}
                  {sector && (
                    <span className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-800 font-body text-label-md">
                      {t('Sector:', 'क्षेत्र:')} {t(sector.en, sector.hi)}
                    </span>
                  )}
                </div>
              </div>
            </section>

            {/* 6. Required Documents */}
            <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-soft space-y-3">
              <h2 className="font-headline text-headline-sm text-slate-900 flex items-center gap-2">
                <span className="material-symbols-outlined text-royal-blue text-[22px]" aria-hidden="true">
                  folder_open
                </span>
                {t('5. Required Documents', '5. आवश्यक दस्तावेज़')}
              </h2>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {documents.map((doc, idx) => (
                  <li
                    key={idx}
                    className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200/80 font-body text-body-sm text-slate-800"
                  >
                    <span className="material-symbols-outlined text-royal-blue text-[18px] shrink-0" aria-hidden="true">
                      description
                    </span>
                    <span>{doc}</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* 7. Step-by-Step Application Process */}
            {steps.length > 0 && (
              <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-soft space-y-4">
                <h2 className="font-headline text-headline-sm text-slate-900 flex items-center gap-2">
                  <span className="material-symbols-outlined text-royal-blue text-[22px]" aria-hidden="true">
                    format_list_numbered
                  </span>
                  {t('6. Application Process', '6. आवेदन प्रक्रिया')}
                </h2>
                <ol className="space-y-3">
                  {steps.map((step, idx) => (
                    <li key={idx} className="flex items-start gap-3.5">
                      <span className="w-7 h-7 rounded-full bg-light-primary text-white font-mono text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <p className="font-body text-body-md text-slate-700 leading-relaxed pt-0.5">
                        {step}
                      </p>
                    </li>
                  ))}
                </ol>
              </section>
            )}
          </div>

          {/* RIGHT COLUMN (4 Cols Sticky Sidebar): Dates, Status, Dept, State, Official Links, Verified & Disclaimer */}
          <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
            {/* Dates & Live Application Status Card */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-card space-y-4">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <h2 className="font-title text-title-md text-slate-900">
                  {t('Key Dates & Status', 'प्रमुख तिथियाँ एवं स्थिति')}
                </h2>
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-xs font-semibold ${statusMeta.badgeClass}`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${statusMeta.dotClass}`} aria-hidden="true" />
                  {t(statusMeta.en, statusMeta.hi)}
                </span>
              </div>

              <dl className="space-y-3 text-body-sm">
                <div className="flex justify-between gap-3">
                  <dt className="text-slate-500">{t('Registration Start', 'पंजीकरण आरंभ')}</dt>
                  <dd className="font-semibold text-slate-900 text-right">
                    {t(scheme.registrationStartDateEn || 'Not Announced', scheme.registrationStartDateHi || 'तिथि घोषित नहीं')}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-slate-500">{t('Application Start', 'आवेदन आरंभ')}</dt>
                  <dd className="font-semibold text-slate-900 text-right">
                    {t(scheme.applicationStartDateEn || scheme.registrationStartDateEn || 'Not Announced', scheme.applicationStartDateHi || scheme.registrationStartDateHi || 'तिथि घोषित नहीं')}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-slate-500">{t('Last Date to Apply', 'अंतिम तिथि')}</dt>
                  <dd className="font-semibold text-slate-900 text-right">
                    {t(scheme.lastDateToApplyEn || 'Not Announced', scheme.lastDateToApplyHi || 'तिथि घोषित नहीं')}
                  </dd>
                </div>
                <div className="flex justify-between gap-3 pt-2 border-t border-slate-100">
                  <dt className="text-slate-500">{t('Scheme / Academic Year', 'योजना वर्ष')}</dt>
                  <dd className="font-mono font-semibold text-slate-900 text-right">
                    {scheme.schemeYear || 'FY 2026–27'}
                  </dd>
                </div>
              </dl>

              {/* Official Action Buttons */}
              <div className="pt-2 space-y-2.5">
                <a
                  href={scheme.officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-light-primary text-white font-body text-label-lg hover:bg-royal-blue transition-colors shadow-sm"
                >
                  <span>{t('Visit Official Application Website', 'आधिकारिक आवेदन पोर्टल खोलें')}</span>
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    open_in_new
                  </span>
                </a>
                {scheme.officialGuidelinesUrl && (
                  <a
                    href={scheme.officialGuidelinesUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100 font-body text-label-md transition-colors"
                  >
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      article
                    </span>
                    <span>{t('Official Notification & Guidelines', 'आधिकारिक अधिसूचना / दिशानिर्देश')}</span>
                  </a>
                )}
              </div>
            </div>

            {/* Department, State Coverage & Verification Source Card */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-soft space-y-3.5">
              <h2 className="font-title text-title-md text-slate-900">
                {t('Department & Verification', 'विभाग एवं सत्यापन विवरण')}
              </h2>
              <dl className="space-y-3 text-body-sm">
                <div>
                  <dt className="text-xs text-slate-500">{t('Government Department / Ministry', 'मंत्रालय / विभाग')}</dt>
                  <dd className="font-medium text-slate-900 mt-0.5">
                    {t(scheme.ministryEn, scheme.ministryHi)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">{t('State Availability', 'राज्य उपलब्धता')}</dt>
                  <dd className="font-medium text-slate-900 mt-0.5">{stateDisplay}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">{t('Official Source & Portal', 'आधिकारिक स्रोत')}</dt>
                  <dd className="font-medium text-royal-blue mt-0.5">
                    {t(scheme.officialSourceEn, scheme.officialSourceHi)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">{t('Last Verified Date', 'अंतिम सत्यापन तिथि')}</dt>
                  <dd className="font-medium text-slate-900 mt-0.5">
                    {t(scheme.lastVerifiedEn, scheme.lastVerifiedHi)}
                  </dd>
                </div>
              </dl>

              {/* Citizen Trust Disclaimer */}
              <div className="rounded-xl bg-amber-50/70 border border-amber-200/80 p-3.5 text-xs font-body text-amber-900 leading-relaxed flex items-start gap-2">
                <span className="material-symbols-outlined text-[17px] text-amber-700 shrink-0 mt-0.5" aria-hidden="true">
                  gavel
                </span>
                <span>
                  {t(
                    'JanSarthi is an information discovery platform, not an official government website. Please verify latest rules and submit applications only on the official .gov.in portal above.',
                    'जनसारथी केवल एक सूचना खोज मंच है, आधिकारिक सरकारी वेबसाइट नहीं। आवेदन केवल ऊपर दिए गए आधिकारिक .gov.in पोर्टल पर ही करें।'
                  )}
                </span>
              </div>
            </div>
          </aside>
        </div>

        {/* Related Schemes */}
        {related.length > 0 && (
          <section className="space-y-5 pt-4">
            <h2 className="font-headline text-headline-md text-slate-900">
              {t('Related Government Schemes', 'संबंधित सरकारी योजनाएँ')}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {related.map((rel) => (
                <SchemeCard key={rel.id} scheme={rel} onSelect={setModalScheme} />
              ))}
            </div>
          </section>
        )}
      </div>

      <SchemeDetailModal scheme={modalScheme} onClose={() => setModalScheme(null)} />
    </div>
  );
}
