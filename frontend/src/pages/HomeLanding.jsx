import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import heroIllustration from '../assets/jansathi-hero.jpg'
import { useLanguage } from '../context/LanguageContext'
import { CATEGORIES, SCHEMES, STATES_AND_UTS } from '../data/schemesData'
import SchemeCard from '../components/SchemeCard'
import SchemeDetailModal from '../components/SchemeDetailModal'

export default function HomeLanding() {
  const { lang, t } = useLanguage()
  const navigate = useNavigate()
  const location = useLocation()

  const [keyword, setKeyword] = useState('')
  const [selectedState, setSelectedState] = useState('')
  const [activeScheme, setActiveScheme] = useState(null)

  useEffect(() => {
    if (location.hash) {
      const targetId = location.hash.replace('#', '')
      const el = document.getElementById(targetId)
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' })
      }
    }
  }, [location.hash])

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    const params = new URLSearchParams()
    if (keyword.trim()) params.set('q', keyword.trim())
    if (selectedState) params.set('state', selectedState)
    const qs = params.toString()
    navigate(qs ? `/explore?${qs}` : '/explore')
  }

  const featuredSchemes = SCHEMES.filter((s) => s.featured).slice(0, 6)

  const whyPillars = [
    {
      icon: 'verified_user',
      titleEn: 'Verified Official Links',
      titleHi: 'सत्यापित आधिकारिक पोर्टल लिंक',
      descEn:
        'Every scheme points directly to authentic .gov.in portals so you never get misled by third-party sites.',
      descHi:
        'प्रत्येक योजना सीधे आधिकारिक .gov.in पोर्टल से जुड़ी है ताकि आप किसी अनधिकृत वेबसाइट से भ्रमित न हों।',
    },
    {
      icon: 'translate',
      titleEn: 'Bilingual EN / हिंदी Support',
      titleHi: 'द्विभाषी अंग्रेज़ी / हिंदी सुविधा',
      descEn:
        'Switch instantaneously between English and Hindi across scheme summaries, eligibility, and steps.',
      descHi:
        'योजना के सारांश, पात्रता और आवेदन चरणों के लिए अंग्रेज़ी और हिंदी के बीच तुरंत भाषा बदलें।',
    },
    {
      icon: 'location_on',
      titleEn: 'State & Central Coverage',
      titleHi: 'केंद्र और राज्य स्तरीय कवरेज',
      descEn:
        'Filter schemes across all 28 States, 8 Union Territories, and Central Ministries in one place.',
      descHi:
        'सभी 28 राज्यों, 8 केंद्र शासित प्रदेशों और केंद्रीय मंत्रालयों की योजनाएँ एक ही स्थान पर खोजें।',
    },
    {
      icon: 'checklist',
      titleEn: 'Clear Document Checklists',
      titleHi: 'स्पष्ट दस्तावेज़ और पात्रता सूची',
      descEn:
        'Know exact eligibility rules and required documents before you start your application.',
      descHi:
        'आवेदन शुरू करने से पहले सटीक पात्रता नियम और आवश्यक दस्तावेजों की पूरी जानकारी पाएं।',
    },
  ]

  return (
    <>
      {/* Hero Section */}
      <section className="bg-light-surface-container-lowest border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
            <div className="lg:col-span-7 flex flex-col gap-gutter-lg">
              <div className="inline-flex items-center gap-gutter-xs self-start px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container">
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                  verified
                </span>
                <span className="font-body text-label-md">
                  {t(
                    '28 States & 8 Union Territories Covered',
                    '28 राज्य और 8 केंद्र शासित प्रदेश शामिल'
                  )}
                </span>
              </div>

              <h1 className="font-headline text-display-lg-mobile md:text-display-lg text-light-on-surface text-balance">
                {t(
                  'Government Schemes, Made Accessible to Everyone.',
                  'सरकारी योजनाएँ, अब हर नागरिक के लिए सुलभ।'
                )}
              </h1>

              <p className="font-body text-body-lg text-light-on-surface-variant max-w-prose text-pretty">
                {t(
                  'Discover government schemes designed for you. Explore benefits, eligibility, and application information across Indian states — all in one place.',
                  'अपने लिए बनी सरकारी योजनाएँ खोजें। सभी भारतीय राज्यों की योजनाओं के लाभ, पात्रता और आवेदन की जानकारी एक ही स्थान पर प्राप्त करें।'
                )}
              </p>

              {/* Search & State Filter Bar */}
              <form
                onSubmit={handleSearchSubmit}
                className="bg-light-surface-container-low border border-light-outline-variant rounded-lg p-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-2 shadow-sm"
              >
                <div className="flex-1 relative flex items-center">
                  <span
                    className="material-symbols-outlined absolute left-3 text-light-on-surface-variant text-title-lg"
                    aria-hidden="true"
                  >
                    search
                  </span>
                  <input
                    type="search"
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value)}
                    placeholder={t(
                      'Search schemes, benefits or keywords...',
                      'योजनाएँ, लाभ या कीवर्ड खोजें...'
                    )}
                    className="w-full rounded-md border-0 bg-light-surface-container-lowest pl-10 pr-3 py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:ring-2 focus:ring-light-primary/20"
                  />
                </div>
                <div className="sm:w-48">
                  <select
                    aria-label={t('Select State', 'राज्य चुनें')}
                    value={selectedState}
                    onChange={(e) => setSelectedState(e.target.value)}
                    className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20"
                  >
                    <option value="">{t('Select State', 'राज्य चुनें')}</option>
                    {STATES_AND_UTS.map((st) => (
                      <option key={st.slug} value={st.slug}>
                        {lang === 'hi' ? st.hi : st.en}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-gutter-sm px-5 py-2.5 rounded-md bg-light-primary text-light-on-primary font-body text-label-lg hover:bg-light-primary-container transition-colors duration-state-change shrink-0"
                >
                  <span>{t('Explore Schemes', 'योजनाएँ देखें')}</span>
                </button>
              </form>

              {/* Trust Stats */}
              <div className="flex flex-wrap items-center gap-gutter-xl pt-2">
                <div className="flex flex-col">
                  <span className="font-headline text-headline-md text-light-primary tabular-nums">
                    1,450+
                  </span>
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    {t('Verified Schemes', 'सत्यापित योजनाएँ')}
                  </span>
                </div>
                <div className="h-8 w-px bg-light-outline-variant" />
                <div className="flex flex-col">
                  <span className="font-headline text-headline-md text-light-primary tabular-nums">
                    36
                  </span>
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    {t('States & UTs', 'राज्य और केंद्र शासित प्रदेश')}
                  </span>
                </div>
                <div className="h-8 w-px bg-light-outline-variant" />
                <div className="flex flex-col">
                  <span className="font-headline text-headline-md text-light-primary">
                    {t('100% Free', '100% निःशुल्क')}
                  </span>
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    {t('Official Portal Links', 'आधिकारिक पोर्टल लिंक')}
                  </span>
                </div>
              </div>
            </div>

            {/* Hero Illustration */}
            <div className="lg:col-span-5">
              <div className="rounded-xl overflow-hidden border border-light-outline-variant bg-light-surface-container-low p-3">
                <img
                  src={heroIllustration}
                  alt={t(
                    'Illustration of Indian citizens accessing government schemes on Jansarthi portal',
                    'जनसारथी पोर्टल पर सरकारी योजनाओं का लाभ उठाते भारतीय नागरिकों का चित्रण'
                  )}
                  className="w-full h-auto rounded-lg object-cover aspect-[4/3]"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section id="categories" className="py-14 bg-light-surface border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <span className="font-body text-label-md text-light-primary uppercase tracking-wider">
                {t('Browse by Sector', 'क्षेत्र के अनुसार खोजें')}
              </span>
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface">
                {t('Scheme Categories', 'योजना श्रेणियाँ')}
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant max-w-2xl">
                {t(
                  'Select a welfare category to explore targeted schemes, subsidies, and citizen benefits.',
                  'लक्षित योजनाओं, सब्सिडी और नागरिक लाभों को देखने के लिए एक कल्याण श्रेणी चुनें।'
                )}
              </p>
            </div>
            <Link
              to="/explore"
              className="inline-flex items-center gap-1.5 font-body text-label-lg text-light-primary hover:underline shrink-0"
            >
              <span>{t('View all schemes', 'सभी योजनाएँ देखें')}</span>
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                arrow_forward
              </span>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
            {CATEGORIES.map((cat) => (
              <Link
                key={cat.slug}
                to={`/explore?category=${cat.slug}`}
                className="group bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 flex flex-col justify-between gap-4 hover:border-light-primary hover:shadow-md transition-all duration-state-change"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="w-11 h-11 rounded-md bg-light-secondary-container text-light-primary flex items-center justify-center group-hover:bg-light-primary group-hover:text-light-on-primary transition-colors duration-state-change">
                    <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
                      {cat.icon}
                    </span>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-light-surface-container-low border border-light-outline-variant font-body text-label-md text-light-on-surface-variant tabular-nums">
                    {cat.count}+
                  </span>
                </div>

                <div>
                  <h3 className="font-headline text-title-lg text-light-on-surface group-hover:text-light-primary transition-colors duration-state-change">
                    {lang === 'hi' ? cat.hi : cat.en}
                  </h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
                    {lang === 'hi' ? cat.descHi : cat.descEn}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Schemes Section */}
      <section className="py-14 bg-light-surface-container-low border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <span className="font-body text-label-md text-light-primary uppercase tracking-wider">
                {t('Citizen Highlights', 'प्रमुख योजनाएँ')}
              </span>
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface">
                {t('Popular & Featured Schemes', 'लोकप्रिय एवं प्रमुख सरकारी योजनाएँ')}
              </h2>
            </div>

            <Link
              to="/explore"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md bg-light-primary text-light-on-primary font-body text-label-lg hover:bg-light-primary-container transition-colors duration-state-change self-start sm:self-auto"
            >
              <span>{t('Explore All Schemes', 'सभी योजनाएँ देखें')}</span>
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                arrow_forward
              </span>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg">
            {featuredSchemes.map((scheme) => (
              <SchemeCard
                key={scheme.id}
                scheme={scheme}
                onSelect={(selected) => setActiveScheme(selected)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Why Jansathi Section */}
      <section id="why-jansathi" className="py-14 bg-light-surface-container-lowest">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="font-body text-label-md text-light-primary uppercase tracking-wider">
              {t('About Jansarthi', 'जनसारथी के बारे में')}
            </span>
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface">
              {t('Why Citizens Trust Jansarthi', 'नागरिक जनसारथी पर भरोसा क्यों करते हैं')}
            </h2>
            <p className="font-body text-body-lg text-light-on-surface-variant">
              {t(
                'Designed to simplify public welfare discovery with clarity, accuracy, and direct official links.',
                'स्पष्टता, सटीकता और सीधे आधिकारिक लिंक के साथ जन-कल्याण योजनाओं की खोज को सरल बनाने के लिए निर्मित।'
              )}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
            {whyPillars.map((pillar) => (
              <div
                key={pillar.icon}
                className="bg-light-surface-container-low border border-light-outline-variant rounded-lg p-6 space-y-3"
              >
                <div className="w-11 h-11 rounded-md bg-light-primary text-light-on-primary flex items-center justify-center">
                  <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
                    {pillar.icon}
                  </span>
                </div>
                <h3 className="font-headline text-title-lg text-light-on-surface">
                  {lang === 'hi' ? pillar.titleHi : pillar.titleEn}
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  {lang === 'hi' ? pillar.descHi : pillar.descEn}
                </p>
              </div>
            ))}
          </div>

          {/* CTA Banner */}
          <div className="bg-light-primary text-light-on-primary rounded-xl p-8 sm:p-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <h2 className="font-headline text-headline-md text-light-on-primary">
                {t(
                  'Find schemes tailored to your State or Union Territory',
                  'अपने राज्य या केंद्र शासित प्रदेश के अनुसार योजनाएँ खोजें'
                )}
              </h2>
              <p className="font-body text-body-lg text-light-on-primary-container">
                {t(
                  'Choose from 28 States and 8 Union Territories to check regional and central welfare benefits.',
                  'क्षेत्रीय और केंद्रीय कल्याणकारी लाभों की जांच के लिए 28 राज्यों और 8 केंद्र शासित प्रदेशों में से चुनें।'
                )}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                to="/states"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-light-surface-container-lowest text-light-primary font-body text-label-lg hover:bg-light-secondary-container transition-colors duration-state-change"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  map
                </span>
                <span>{t('Select State', 'राज्य चुनें')}</span>
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-light-primary-container text-light-on-primary border border-light-on-primary/30 font-body text-label-lg hover:bg-light-tertiary transition-colors duration-state-change"
              >
                <span>{t('Create Free Account', 'निःशुल्क खाता बनाएं')}</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <SchemeDetailModal
        scheme={activeScheme}
        onClose={() => setActiveScheme(null)}
      />
    </>
  )
}
