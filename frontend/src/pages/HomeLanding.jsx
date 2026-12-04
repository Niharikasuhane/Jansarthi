import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import {
  BENEFICIARY_GROUPS,
  ALL_SUBCATEGORIES,
  CATEGORIES,
  STATES_AND_UTS,
  SCHEMES,
  SCHOLARSHIPS,
} from '../data/schemesData';
import SchemeCard from '../components/SchemeCard';
import ScholarshipCard from '../components/ScholarshipCard';
import SchemeDetailModal from '../components/SchemeDetailModal';
import ScholarshipDetailModal from '../components/ScholarshipDetailModal';
import { FadeUp, StaggerGrid, StaggerItem } from '../components/MotionPrimitives';
import { isSchemeApplicableToState } from '../utils/stateUtils';

import studentLibraryPhoto from '../assets/photos/iitd-library.jpg';
import collegeClassroomPhoto from '../assets/photos/college-students.jpg';
import campusPhoto from '../assets/photos/university-campus.jpg';
import farmerFieldPhoto from '../assets/photos/farmer-india.jpg';
import womenShgPhoto from '../assets/photos/women-shg.jpg';
import seniorCitizenPhoto from '../assets/photos/senior-citizen.jpg';
import solarIndiaPhoto from '../assets/photos/solar-india.jpg';

const QUICK_STATES = STATES_AND_UTS.filter((s) =>
  [
    'maharashtra',
    'uttar-pradesh',
    'madhya-pradesh',
    'rajasthan',
    'karnataka',
    'tamil-nadu',
    'gujarat',
    'bihar',
    'west-bengal',
    'odisha',
    'kerala',
    'delhi',
  ].includes(s.slug)
);

const BENEFICIARY_PHOTO_MAP = {
  student: {
    src: studentLibraryPhoto,
    altEn: 'Indian university students studying inside a central college library',
    altHi: 'केंद्रीय कॉलेज पुस्तकालय में अध्ययन करते भारतीय छात्र',
  },
  farmer: {
    src: farmerFieldPhoto,
    altEn: 'Indian farmer inspecting harvest crops in an agricultural field',
    altHi: 'कृषि खेत में फसल की देखभाल करते भारतीय किसान',
  },
  citizen: {
    src: womenShgPhoto,
    altEn: 'Indian women participating in a community self-help group meeting',
    altHi: 'सामुदायिक स्वयं सहायता समूह की बैठक में भारतीय महिलाएँ',
  },
};

function PhotoWithFallback({ src, alt, className = '', loading = 'eager' }) {
  const [errored, setErrored] = useState(false);

  if (errored) {
    return (
      <div
        className={`flex items-center justify-center bg-gradient-to-br from-blue-50 via-slate-100 to-blue-100 text-light-primary/60 ${className}`}
        role="img"
        aria-label={alt}
      >
        <span className="material-symbols-outlined text-[36px]" aria-hidden="true">
          photo_library
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      onError={() => setErrored(true)}
      className={className}
    />
  );
}

/**
 * JanSarthi Homepage: Trustworthy real-life photography, Search + State quick picker,
 * Multi-Select Beneficiary Cards (Student / Farmer / Citizen), Scholarships Spotlight,
 * Verified Featured Schemes, Recently Added Schemes, Explore by State & Category, and Trust Pillars.
 */
export default function HomeLanding() {
  const { t } = useLanguage();
  const navigate = useNavigate();

  // Hero search & state filter
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedState, setSelectedState] = useState('all');

  // Primary Multi-Select Beneficiary Cards (Student / Farmer / Citizen) — NEVER auto-navigates
  const [selectedBeneficiaries, setSelectedBeneficiaries] = useState([]);

  // Secondary Multi-Select Subcategories — NEVER auto-navigates
  const [categoryGroupFilter, setCategoryGroupFilter] = useState('all');
  const [selectedSubcategories, setSelectedSubcategories] = useState([]);

  // Detail modal states
  const [activeScheme, setActiveScheme] = useState(null);
  const [activeScholarship, setActiveScholarship] = useState(null);

  const toggleBeneficiary = (id) => {
    setSelectedBeneficiaries((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleProceedBeneficiaries = () => {
    if (selectedBeneficiaries.length === 0) return;
    const params = new URLSearchParams();
    params.set('beneficiaries', selectedBeneficiaries.join(','));
    if (selectedState !== 'all') params.set('state', selectedState);
    navigate(`/explore?${params.toString()}`);
  };

  const toggleSubcategory = (id) => {
    setSelectedSubcategories((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleProceedSubcategories = () => {
    if (selectedSubcategories.length === 0) return;
    const params = new URLSearchParams();
    params.set('categories', selectedSubcategories.join(','));
    if (selectedState !== 'all') params.set('state', selectedState);
    navigate(`/explore?${params.toString()}`);
  };

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set('q', searchQuery.trim());
    if (selectedState !== 'all') params.set('state', selectedState);
    if (selectedBeneficiaries.length > 0) {
      params.set('beneficiaries', selectedBeneficiaries.join(','));
    }
    const qs = params.toString();
    navigate(qs ? `/explore?${qs}` : '/explore');
  };

  const featuredSchemes = useMemo(
    () => SCHEMES.filter((s) => s.featured).slice(0, 6),
    []
  );
  const recentSchemes = useMemo(
    () => SCHEMES.filter((s) => s.recentlyAdded).slice(0, 3),
    []
  );
  const featuredScholarships = useMemo(
    () => SCHOLARSHIPS.filter((s) => s.featured).slice(0, 4),
    []
  );

  const visibleSubcategories = useMemo(() => {
    if (categoryGroupFilter === 'all') return ALL_SUBCATEGORIES;
    return ALL_SUBCATEGORIES.filter((sub) => sub.groupId === categoryGroupFilter);
  }, [categoryGroupFilter]);

  const subcategoryCounts = useMemo(() => {
    const map = {};
    SCHEMES.forEach((s) => {
      map[s.subcategory] = (map[s.subcategory] || 0) + 1;
    });
    return map;
  }, []);

  const beneficiaryCounts = useMemo(() => {
    const map = { student: 0, farmer: 0, citizen: 0 };
    SCHEMES.forEach((s) => {
      if (map[s.beneficiaryGroup] !== undefined) map[s.beneficiaryGroup] += 1;
    });
    // Include verified scholarships under student discovery count
    map.student += SCHOLARSHIPS.length;
    return map;
  }, []);

  const selectedBeneficiaryNames = useMemo(() => {
    return selectedBeneficiaries
      .map((id) => {
        const g = BENEFICIARY_GROUPS.find((item) => item.id === id);
        return g ? t(g.en, g.hi) : id;
      })
      .join(', ');
  }, [selectedBeneficiaries, t]);

  return (
    <div className="bg-slate-50">
      {/* 1. HERO SECTION WITH AUTHENTIC INDIAN REAL-LIFE PHOTOGRAPHY */}
      <section className="relative bg-white border-b border-slate-200/80 overflow-hidden">
        <div
          className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#FF9933] via-white to-[#138808]"
          aria-hidden="true"
        />
        <div
          className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-blue-50/70 blur-3xl pointer-events-none"
          aria-hidden="true"
        />
        <div
          className="absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-amber-50/50 blur-3xl pointer-events-none"
          aria-hidden="true"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Column: Heading, Subtext, Search + State Bar */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-7 space-y-6"
            >
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200/80 text-royal-blue font-body text-label-md">
                <span className="w-2 h-2 rounded-full bg-tiranga-green" aria-hidden="true" />
                <span>
                  {t(
                    'Official-Source Citizen Information Portal • 28 States & 8 UTs',
                    'आधिकारिक-स्रोत नागरिक सूचना पोर्टल • 28 राज्य और 8 केंद्र शासित प्रदेश'
                  )}
                </span>
              </div>

              <h1 className="font-headline text-display-lg-mobile md:text-display-lg text-slate-900 text-balance tracking-tight">
                {t(
                  'Find the Right Government Scheme for You.',
                  'अपने लिए सही सरकारी योजना खोजें।'
                )}
              </h1>

              <p className="font-body text-body-lg text-slate-600 max-w-2xl leading-relaxed">
                {t(
                  'Discover verified Central and State welfare schemes, technical scholarships, registration timelines, eligibility checks, and direct links to official .gov.in portals.',
                  'सत्यापित केंद्रीय और राज्य कल्याणकारी योजनाएँ, तकनीकी छात्रवृत्तियाँ, आवेदन तिथियाँ, पात्रता और आधिकारिक .gov.in पोर्टल लिंक एक ही स्थान पर प्राप्त करें।'
                )}
              </p>

              {/* Unified Search & State Bar */}
              <form
                onSubmit={handleHeroSearch}
                className="bg-white border border-slate-200 rounded-2xl p-2 shadow-card flex flex-col sm:flex-row items-stretch sm:items-center gap-2"
              >
                <div className="relative flex-1 flex items-center">
                  <span
                    className="material-symbols-outlined absolute left-3.5 text-slate-400 text-[20px] pointer-events-none"
                    aria-hidden="true"
                  >
                    search
                  </span>
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t(
                      'Search scheme or scholarship (e.g. PM-KISAN, AICTE Pragati, Ayushman)...',
                      'योजना या छात्रवृत्ति खोजें (जैसे पीएम-किसान, प्रगति, आयुष्मान)...'
                    )}
                    aria-label={t('Search schemes or scholarships', 'योजनाएँ या छात्रवृत्तियाँ खोजें')}
                    className="w-full rounded-xl border-0 bg-transparent pl-11 pr-3 py-3 font-body text-body-md text-slate-900 placeholder:text-slate-400 focus:ring-0"
                  />
                </div>

                <div className="h-px sm:h-8 w-full sm:w-px bg-slate-200 shrink-0" />

                <div className="relative sm:w-52 flex items-center">
                  <span
                    className="material-symbols-outlined absolute left-3 text-slate-400 text-[18px] pointer-events-none"
                    aria-hidden="true"
                  >
                    location_on
                  </span>
                  <select
                    value={selectedState}
                    onChange={(e) => setSelectedState(e.target.value)}
                    aria-label={t('Select State or UT', 'राज्य चुनें')}
                    className="w-full rounded-xl border-0 bg-transparent pl-9 pr-8 py-3 font-body text-body-md text-slate-800 focus:ring-0 cursor-pointer"
                  >
                    <option value="all">{t('All States & UTs', 'सभी राज्य और केंद्र शासित प्रदेश')}</option>
                    {STATES_AND_UTS.map((st) => (
                      <option key={st.slug} value={st.slug}>
                        {t(st.en, st.hi)}
                      </option>
                    ))}
                  </select>
                </div>

                <motion.button
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-light-primary text-white font-body text-label-lg shadow-sm hover:bg-royal-blue transition-colors shrink-0"
                >
                  <span>{t('Search Schemes', 'योजनाएँ खोजें')}</span>
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    arrow_forward
                  </span>
                </motion.button>
              </form>

              {/* Quick Trust KPIs */}
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5 pt-1">
                <div className="inline-flex items-center gap-2 font-body text-body-sm text-slate-600">
                  <span className="material-symbols-outlined text-emerald-600 text-[18px]" aria-hidden="true">
                    verified
                  </span>
                  <span>
                    <strong className="text-slate-900 font-semibold">{SCHEMES.length + SCHOLARSHIPS.length}+</strong>{' '}
                    {t('Verified Schemes & Scholarships', 'सत्यापित योजनाएँ व छात्रवृत्तियाँ')}
                  </span>
                </div>
                <div className="inline-flex items-center gap-2 font-body text-body-sm text-slate-600">
                  <span className="material-symbols-outlined text-royal-blue text-[18px]" aria-hidden="true">
                    event_available
                  </span>
                  <span>
                    <strong className="text-slate-900 font-semibold">
                      {t('Honest Dates', 'सटीक तिथियाँ')}
                    </strong>{' '}
                    {t('• Updated Dec 2026', '• दिसम्बर 2026 अद्यतन')}
                  </span>
                </div>
                <div className="inline-flex items-center gap-2 font-body text-body-sm text-slate-600">
                  <span className="material-symbols-outlined text-amber-600 text-[18px]" aria-hidden="true">
                    public
                  </span>
                  <span>{t('Direct .gov.in Portals Only', 'केवल आधिकारिक .gov.in लिंक')}</span>
                </div>
              </div>
            </motion.div>

            {/* Right Column: Authentic Editorial Real-Life Citizen Photo Collage */}
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.36, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-5"
            >
              <div className="grid grid-cols-12 gap-3 bg-slate-100/80 border border-slate-200/90 rounded-3xl p-3 shadow-card">
                {/* Large feature photo: Indian University Students */}
                <div className="col-span-12 relative rounded-2xl overflow-hidden aspect-[16/10] bg-slate-200">
                  <PhotoWithFallback
                    src={studentLibraryPhoto}
                    alt={t(
                      'Indian university students studying inside a library reading room',
                      'केंद्रीय पुस्तकालय में अध्ययन करते भारतीय विश्वविद्यालय छात्र'
                    )}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/75 via-slate-900/15 to-transparent" />
                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
                    <div className="text-white">
                      <span className="inline-block px-2 py-0.5 rounded-md bg-white/20 backdrop-blur-sm text-[11px] font-medium mb-1">
                        {t('Students & Technical Aid', 'छात्र एवं तकनीकी सहायता')}
                      </span>
                      <p className="font-title text-sm font-semibold leading-snug">
                        {t('Higher Education, NSP & AICTE Fellowships', 'उच्च शिक्षा, एनएसपी व एआईसीटीई छात्रवृत्तियाँ')}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Bottom Left Photo: Indian Farmer in Field */}
                <div className="col-span-6 relative rounded-2xl overflow-hidden aspect-[4/3] bg-slate-200">
                  <PhotoWithFallback
                    src={farmerFieldPhoto}
                    alt={t(
                      'Indian farmer examining crops in a sunlit farm field',
                      'खेत में फसल की देखभाल करते भारतीय किसान'
                    )}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/75 via-transparent to-transparent" />
                  <p className="absolute bottom-2.5 left-2.5 right-2.5 text-white font-body text-xs font-medium">
                    {t('Farmers & Kisan Schemes', 'किसान एवं कृषि योजनाएँ')}
                  </p>
                </div>

                {/* Bottom Right Photo: Women Self-Help Citizens */}
                <div className="col-span-6 relative rounded-2xl overflow-hidden aspect-[4/3] bg-slate-200">
                  <PhotoWithFallback
                    src={womenShgPhoto}
                    alt={t(
                      'Indian rural women self-help community gathering',
                      'ग्रामीण महिला स्वयं सहायता समूह सभा'
                    )}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/75 via-transparent to-transparent" />
                  <p className="absolute bottom-2.5 left-2.5 right-2.5 text-white font-body text-xs font-medium">
                    {t('Women, Health & Citizen Aid', 'महिला, स्वास्थ्य व नागरिक सहायता')}
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. MULTI-SELECT BENEFICIARY CATEGORY CARDS (Student / Farmer / Citizen) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-6">
        <FadeUp>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-1.5 max-w-2xl">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200/80 text-royal-blue font-body text-label-md">
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  checklist
                </span>
                {t('Step 1 • Select One or Multiple Categories', 'चरण 1 • एक या अधिक श्रेणियाँ चुनें')}
              </span>
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-slate-900">
                {t('Who Are You Looking Schemes For?', 'आप किसके लिए योजनाएँ खोज रहे हैं?')}
              </h2>
              <p className="font-body text-body-md text-slate-600">
                {t(
                  'Click any combination of Student, Farmer, and Citizen cards below, then press “Select & Proceed” to view matching programs.',
                  'नीचे छात्र, किसान और नागरिक कार्ड में से एक या अधिक चुनें, फिर आगे बढ़ने के लिए “Select & Proceed” दबाएँ।'
                )}
              </p>
            </div>

            {/* Selected count, Clear Selection & Select & Proceed action bar */}
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <span
                className={`px-3 py-1.5 rounded-lg border font-body text-label-md tabular-nums ${
                  selectedBeneficiaries.length > 0
                    ? 'bg-blue-50 border-blue-200 text-royal-blue'
                    : 'bg-white border-slate-200 text-slate-500'
                }`}
              >
                {selectedBeneficiaries.length > 0 ? (
                  <>
                    <strong>{selectedBeneficiaries.length}</strong>{' '}
                    {t(
                      selectedBeneficiaries.length === 1 ? 'category selected' : 'categories selected',
                      'श्रेणियाँ चयनित'
                    )}{' '}
                    ({selectedBeneficiaryNames})
                  </>
                ) : (
                  t('0 categories selected', '0 श्रेणी चयनित')
                )}
              </span>

              {selectedBeneficiaries.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSelectedBeneficiaries([])}
                  className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 font-body text-label-md transition-colors"
                >
                  {t('Clear Selection', 'चयन साफ़ करें')}
                </button>
              )}

              <motion.button
                type="button"
                whileTap={selectedBeneficiaries.length > 0 ? { scale: 0.98 } : undefined}
                disabled={selectedBeneficiaries.length === 0}
                onClick={handleProceedBeneficiaries}
                className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-body text-label-lg transition-all ${
                  selectedBeneficiaries.length > 0
                    ? 'bg-light-primary text-white hover:bg-royal-blue shadow-sm'
                    : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                }`}
              >
                <span>{t('Select & Proceed', 'चयन करें और आगे बढ़ें')}</span>
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  arrow_forward
                </span>
              </motion.button>
            </div>
          </div>
        </FadeUp>

        {/* Three Interactive Multi-Selectable Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {BENEFICIARY_GROUPS.map((group) => {
            const isSelected = selectedBeneficiaries.includes(group.id);
            const photoMeta = BENEFICIARY_PHOTO_MAP[group.id];
            return (
              <motion.button
                key={group.id}
                type="button"
                aria-pressed={isSelected}
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.99 }}
                transition={{ duration: 0.16 }}
                onClick={() => toggleBeneficiary(group.id)}
                className={`group text-left rounded-2xl border-2 overflow-hidden transition-all flex flex-col justify-between bg-white ${
                  isSelected
                    ? 'border-royal-blue ring-4 ring-royal-blue/10 shadow-card-hover'
                    : 'border-slate-200 hover:border-slate-300 shadow-card'
                }`}
              >
                {/* Authentic Real-Life Photograph Banner */}
                <div className="relative h-44 w-full overflow-hidden bg-slate-200">
                  <PhotoWithFallback
                    src={photoMeta.src}
                    alt={t(photoMeta.altEn, photoMeta.altHi)}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/65 via-slate-900/15 to-transparent" />

                  {/* Top-Right Selection Checkbox Pill */}
                  <div
                    className={`absolute top-3 right-3 w-7 h-7 rounded-full border-2 flex items-center justify-center transition-all shadow-sm ${
                      isSelected
                        ? 'bg-royal-blue border-royal-blue text-white scale-105'
                        : 'bg-white/90 border-white text-transparent'
                    }`}
                    aria-hidden="true"
                  >
                    <span className="material-symbols-outlined text-[16px]">check</span>
                  </div>

                  {/* Bottom-Left Program Count Badge */}
                  <div className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-sm text-slate-800 font-body text-label-sm shadow-sm">
                    <span className={`material-symbols-outlined text-[15px] ${group.accentText}`} aria-hidden="true">
                      {group.icon}
                    </span>
                    <span className="tabular-nums font-medium">
                      {beneficiaryCounts[group.id]} {t('Programs', 'योजनाएँ')}
                    </span>
                  </div>
                </div>

                {/* Card Content */}
                <div className={`p-5 flex-1 flex flex-col justify-between gap-4 ${isSelected ? 'bg-blue-50/40' : 'bg-white'}`}>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-headline text-headline-sm text-slate-900">
                        {t(group.en, group.hi)}
                      </h3>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${
                          isSelected
                            ? 'bg-royal-blue text-white border-royal-blue'
                            : 'bg-slate-100 text-slate-600 border-slate-200'
                        }`}
                      >
                        {isSelected ? t('Selected', 'चयनित') : t('Click to Select', 'चुनने के लिए क्लिक करें')}
                      </span>
                    </div>
                    <p className="font-body text-body-sm text-slate-600 leading-relaxed">
                      {t(group.taglineEn, group.taglineHi)}
                    </p>
                  </div>

                  {/* Preview tags of key subcategories */}
                  <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-100">
                    {group.subcategories.slice(0, 3).map((sub) => (
                      <span
                        key={sub.id}
                        className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-body text-[11px]"
                      >
                        {t(sub.en, sub.hi)}
                      </span>
                    ))}
                    <span className="px-2 py-0.5 rounded-md bg-blue-50 text-royal-blue font-body text-[11px] font-medium">
                      +{group.subcategories.length - 3} {t('more', 'अन्य')}
                    </span>
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      </section>

      {/* 3. FEATURED SCHEMES */}
      <section className="bg-white border-y border-slate-200/80 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <FadeUp>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-1.5">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200/80 text-amber-800 font-body text-label-md">
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    star
                  </span>
                  {t('Flagship Programs', 'प्रमुख सरकारी योजनाएँ')}
                </span>
                <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-slate-900">
                  {t('Featured Government Schemes', 'प्रमुख केंद्रीय एवं राज्य योजनाएँ')}
                </h2>
              </div>
              <Link
                to="/explore"
                className="inline-flex items-center gap-1.5 font-body text-label-lg text-royal-blue hover:underline"
              >
                <span>{t('Explore All Schemes', 'सभी योजनाएँ देखें')}</span>
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  arrow_forward
                </span>
              </Link>
            </div>
          </FadeUp>

          <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {featuredSchemes.map((scheme) => (
              <StaggerItem key={scheme.id}>
                <SchemeCard scheme={scheme} onSelect={setActiveScheme} />
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* 4. DEDICATED POPULAR SCHOLARSHIPS SPOTLIGHT */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-8">
        <FadeUp>
          <div className="bg-gradient-to-br from-[#0F2B5B] via-[#133A7C] to-[#1D4ED8] rounded-3xl p-6 md:p-10 text-white shadow-card overflow-hidden relative">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 space-y-4">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 border border-white/25 text-white font-body text-label-md">
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    school
                  </span>
                  {t('Academic Year 2026–27 Verification', 'शैक्षणिक सत्र 2026–27 सत्यापित छात्रवृत्तियाँ')}
                </span>
                <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-white">
                  {t('Popular Student & Technical Scholarships', 'लोकप्रिय छात्र एवं तकनीकी शिक्षा छात्रवृत्तियाँ')}
                </h2>
                <p className="font-body text-body-md text-blue-100 max-w-2xl leading-relaxed">
                  {t(
                    'Compare NSP, AICTE Pragati & Saksham Technical Scholarships, DST INSPIRE, Karnataka SSP, and state grants with real verified registration start dates, closing deadlines, and live portal links.',
                    'एनएसपी, एआईसीटीई प्रगति एवं सक्षम तकनीकी छात्रवृत्ति, डीएसटी इंस्पायर और राज्य छात्रवृत्तियों की सटीक आवेदन तिथियाँ व आधिकारिक पोर्टल लिंक देखें।'
                  )}
                </p>
                <div className="flex flex-wrap gap-3 pt-1">
                  <Link
                    to="/scholarships"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-light-primary font-body text-label-lg hover:bg-blue-50 transition-colors shadow-sm"
                  >
                    <span>{t('Browse All Scholarships', 'सभी छात्रवृत्तियाँ देखें')}</span>
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      arrow_forward
                    </span>
                  </Link>
                  <Link
                    to="/explore?beneficiaries=student"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/15 border border-white/25 text-white font-body text-label-lg hover:bg-white/25 transition-colors"
                  >
                    <span>{t('All Student Schemes', 'सभी छात्र योजनाएँ')}</span>
                  </Link>
                </div>
              </div>

              {/* Authentic University Campus Real-Life Photography */}
              <div className="lg:col-span-5 grid grid-cols-2 gap-3">
                <div className="rounded-2xl overflow-hidden aspect-[4/3] border border-white/20 shadow-lg bg-slate-800">
                  <PhotoWithFallback
                    src={campusPhoto}
                    alt={t('Indian university campus courtyard at sunrise', 'भारतीय विश्वविद्यालय परिसर')}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="rounded-2xl overflow-hidden aspect-[4/3] border border-white/20 shadow-lg bg-slate-800">
                  <PhotoWithFallback
                    src={collegeClassroomPhoto}
                    alt={t('Indian college students seated in a lecture classroom', 'भारतीय कॉलेज कक्षा में अध्ययनरत छात्र')}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </FadeUp>

        <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {featuredScholarships.map((sch) => (
            <StaggerItem key={sch.id}>
              <ScholarshipCard scholarship={sch} onSelect={setActiveScholarship} />
            </StaggerItem>
          ))}
        </StaggerGrid>
      </section>

      {/* 5. RECENTLY ADDED SCHEMES */}
      <section className="bg-white border-y border-slate-200/80 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <FadeUp>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-1.5">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 font-body text-label-md">
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    new_releases
                  </span>
                  {t('Recently Verified & Updated', 'नवीनतम सत्यापित एवं अद्यतन')}
                </span>
                <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-slate-900">
                  {t('Recently Added Schemes', 'हाल ही में जोड़ी गई योजनाएँ')}
                </h2>
              </div>
              <Link
                to="/explore"
                className="inline-flex items-center gap-1.5 font-body text-label-lg text-royal-blue hover:underline"
              >
                <span>{t('View Complete Directory', 'पूरी सूची देखें')}</span>
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  arrow_forward
                </span>
              </Link>
            </div>
          </FadeUp>

          <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {recentSchemes.map((scheme) => (
              <StaggerItem key={scheme.id}>
                <SchemeCard scheme={scheme} onSelect={setActiveScheme} />
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* 6. EXPLORE BY SPECIFIC SUBCATEGORIES (STRICT MULTI-SELECT: NEVER AUTO-NAVIGATES) */}
      <section id="categories" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-6">
        <FadeUp>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-1.5 max-w-2xl">
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-slate-900">
                {t('Explore by Specific Subcategories', 'विशिष्ट उप-श्रेणियों द्वारा खोजें')}
              </h2>
              <p className="font-body text-body-md text-slate-600">
                {t(
                  'Select one or multiple subcategories (e.g. Technical Education Scholarships, Crop Insurance, Women Empowerment) and press “Select & Proceed”.',
                  'एक या अधिक उप-श्रेणियाँ चुनें और परिणाम देखने के लिए “Select & Proceed” पर क्लिक करें।'
                )}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <span className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 font-body text-label-md text-slate-700 tabular-nums">
                {t('Selected:', 'चयनित:')}{' '}
                <strong className="text-royal-blue">{selectedSubcategories.length}</strong>
              </span>
              {selectedSubcategories.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSelectedSubcategories([])}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 font-body text-label-md transition-colors"
                >
                  {t('Clear Selection', 'चयन साफ़ करें')}
                </button>
              )}
              <motion.button
                type="button"
                whileTap={selectedSubcategories.length > 0 ? { scale: 0.98 } : undefined}
                disabled={selectedSubcategories.length === 0}
                onClick={handleProceedSubcategories}
                className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-body text-label-lg transition-all ${
                  selectedSubcategories.length > 0
                    ? 'bg-light-primary text-white hover:bg-royal-blue shadow-sm'
                    : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                }`}
              >
                <span>{t('Select & Proceed', 'चयन करें और आगे बढ़ें')}</span>
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  arrow_forward
                </span>
              </motion.button>
            </div>
          </div>
        </FadeUp>

        {/* Subcategory Group Filter Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'all', en: 'All Groups (27)', hi: 'सभी श्रेणियाँ (27)' },
            ...BENEFICIARY_GROUPS.map((g) => ({
              id: g.id,
              en: `${g.en} (${g.subcategories.length})`,
              hi: `${g.hi} (${g.subcategories.length})`,
            })),
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setCategoryGroupFilter(tab.id)}
              className={`px-3.5 py-2 rounded-xl font-body text-label-md border transition-colors ${
                categoryGroupFilter === tab.id
                  ? 'bg-light-primary text-white border-light-primary'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {t(tab.en, tab.hi)}
            </button>
          ))}
        </div>

        {/* Multi-Select Subcategory Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {visibleSubcategories.map((sub) => {
            const isSelected = selectedSubcategories.includes(sub.id);
            const count = subcategoryCounts[sub.id] || 0;
            return (
              <motion.button
                key={sub.id}
                type="button"
                whileTap={{ scale: 0.99 }}
                onClick={() => toggleSubcategory(sub.id)}
                aria-pressed={isSelected}
                className={`text-left rounded-2xl border p-4 transition-all flex items-center justify-between gap-3 ${
                  isSelected
                    ? 'bg-blue-50/70 border-royal-blue ring-2 ring-royal-blue/15 shadow-sm'
                    : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                      isSelected ? 'bg-royal-blue text-white' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                      {sub.icon}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <p className="font-title text-title-sm text-slate-900 truncate">
                      {t(sub.en, sub.hi)}
                    </p>
                    <p className="font-body text-body-sm text-slate-500">
                      {t(sub.groupEn, sub.groupHi)}
                      {count > 0 ? ` • ${count} ${t('schemes', 'योजनाएँ')}` : ''}
                    </p>
                  </div>
                </div>
                <span
                  className={`w-6 h-6 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                    isSelected
                      ? 'bg-royal-blue border-royal-blue text-white'
                      : 'bg-white border-slate-300 text-transparent'
                  }`}
                  aria-hidden="true"
                >
                  <span className="material-symbols-outlined text-[15px]">check</span>
                </span>
              </motion.button>
            );
          })}
        </div>
      </section>

      {/* 7. EXPLORE BY SECTOR & STATE */}
      <section className="bg-white border-t border-slate-200/80 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {/* Quick Sectors Grid */}
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div className="space-y-1">
                <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-slate-900">
                  {t('Explore by Policy Sector', 'प्रमुख क्षेत्रवार योजनाएँ')}
                </h2>
                <p className="font-body text-body-md text-slate-600">
                  {t(
                    'Jump directly into key public sectors for welfare, enterprise, health, and education.',
                    'कल्याण, उद्यमिता, स्वास्थ्य और शिक्षा के प्रमुख क्षेत्रों में सीधे प्रवेश करें।'
                  )}
                </p>
              </div>
              <Link
                to="/explore"
                className="inline-flex items-center gap-1.5 font-body text-label-lg text-royal-blue hover:underline"
              >
                <span>{t('Open Directory', 'निर्देशिका खोलें')}</span>
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  arrow_forward
                </span>
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {CATEGORIES.map((cat) => (
                <Link
                  key={cat.id}
                  to={`/explore?sector=${cat.id}`}
                  className="group rounded-2xl border border-slate-200 bg-slate-50/70 hover:bg-white hover:border-royal-blue/50 hover:shadow-card p-5 transition-all space-y-2.5"
                >
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-royal-blue flex items-center justify-center group-hover:bg-royal-blue group-hover:text-white transition-colors">
                    <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                      {cat.icon}
                    </span>
                  </div>
                  <h3 className="font-title text-title-md text-slate-900 group-hover:text-royal-blue transition-colors">
                    {t(cat.en, cat.hi)}
                  </h3>
                  <p className="font-body text-body-sm text-slate-600 leading-relaxed">
                    {t(cat.descEn, cat.descHi)}
                  </p>
                </Link>
              ))}
            </div>
          </div>

          {/* Explore by State */}
          <div className="space-y-6 pt-4 border-t border-slate-200/80">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-1">
                <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-slate-900">
                  {t('Explore Schemes by State & UT', 'राज्य और केंद्र शासित प्रदेश के अनुसार खोजें')}
                </h2>
                <p className="font-body text-body-md text-slate-600">
                  {t(
                    'Choose your state to browse applicable regional schemes alongside Central Government benefits.',
                    'केंद्रीय योजनाओं के साथ-साथ अपने राज्य की योजनाएँ देखने के लिए अपना राज्य चुनें।'
                  )}
                </p>
              </div>
              <Link
                to="/states"
                className="inline-flex items-center gap-1.5 font-body text-label-lg text-royal-blue hover:underline"
              >
                <span>{t('View All 36 States & UTs', 'सभी 36 राज्य व केंद्र शासित प्रदेश देखें')}</span>
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  arrow_forward
                </span>
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {QUICK_STATES.map((st) => {
                const count = SCHEMES.filter((s) => isSchemeApplicableToState(s, st.slug)).length;
                return (
                  <Link
                    key={st.slug}
                    to={`/explore?state=${st.slug}`}
                    className="group bg-white border border-slate-200 rounded-xl p-3.5 hover:border-royal-blue/50 hover:shadow-card transition-all flex items-center gap-3"
                  >
                    <div className="w-9 h-9 rounded-lg bg-blue-50 text-royal-blue font-mono text-xs font-semibold flex items-center justify-center shrink-0 group-hover:bg-royal-blue group-hover:text-white transition-colors">
                      {st.code}
                    </div>
                    <div className="min-w-0">
                      <p className="font-body text-label-md text-slate-900 truncate group-hover:text-royal-blue transition-colors">
                        {t(st.en, st.hi)}
                      </p>
                      <p className="font-body text-[11px] text-slate-500 tabular-nums">
                        {count} {t('schemes', 'योजनाएँ')}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 8. WHY CHOOSE JANSARTHI + SENIOR / CLEAN ENERGY PHOTO HIGHLIGHT */}
      <section id="about" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-8">
        <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-soft grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 font-body text-label-md">
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                shield
              </span>
              {t('Transparent Citizen Guidance', 'पारदर्शी नागरिक मार्गदर्शन')}
            </span>
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-slate-900">
              {t('Why Citizens Trust JanSarthi', 'नागरिक जनसारथी पर भरोसा क्यों करते हैं')}
            </h2>
            <p className="font-body text-body-md text-slate-600 leading-relaxed">
              {t(
                'JanSarthi is an independent scheme information discovery platform designed to make public welfare easier to understand—with zero middlemen, zero paid agents, and direct official links.',
                'जनसारथी एक स्वतंत्र योजना-सूचना खोज मंच है जो बिना किसी बिचौलिए के नागरिकों को सही पात्रता और आधिकारिक सरकारी लिंक तक पहुँचाने में मदद करता है।'
              )}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
              {[
                {
                  icon: 'verified_user',
                  titleEn: 'Official .gov.in Sources',
                  titleHi: 'आधिकारिक .gov.in स्रोत',
                  descEn: 'Every listing links directly to verified Central & State portals.',
                  descHi: 'प्रत्येक योजना सीधे सत्यापित सरकारी पोर्टल से जुड़ी है।',
                },
                {
                  icon: 'event_note',
                  titleEn: 'No Guessed Deadlines',
                  titleHi: 'अनुमानित तिथियाँ नहीं',
                  descEn: 'Unconfirmed or unavailable dates are clearly marked “Not Announced”.',
                  descHi: 'अघोषित तिथियों को स्पष्ट रूप से “तिथि घोषित नहीं” दिखाया जाता है।',
                },
                {
                  icon: 'translate',
                  titleEn: 'Bilingual EN / हिंदी',
                  titleHi: 'द्विभाषी अंग्रेज़ी व हिंदी',
                  descEn: 'Full scheme overviews, objectives & steps in English and Hindi.',
                  descHi: 'सभी उद्देश्य, पात्रता व आवेदन चरण दोनों भाषाओं में।',
                },
                {
                  icon: 'bookmark_added',
                  titleEn: 'Save Checklists',
                  titleHi: 'चेकलिस्ट सहेजें',
                  descEn: 'Bookmark relevant schemes and track required documents.',
                  descHi: 'जरूरी योजनाओं और दस्तावेज़ों की सूची तैयार रखें।',
                },
              ].map((pillar) => (
                <div
                  key={pillar.titleEn}
                  className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 space-y-1.5"
                >
                  <div className="w-9 h-9 rounded-lg bg-blue-50 text-royal-blue flex items-center justify-center">
                    <span className="material-symbols-outlined text-[19px]" aria-hidden="true">
                      {pillar.icon}
                    </span>
                  </div>
                  <h3 className="font-title text-title-sm text-slate-900">
                    {t(pillar.titleEn, pillar.titleHi)}
                  </h3>
                  <p className="font-body text-body-sm text-slate-600">
                    {t(pillar.descEn, pillar.descHi)}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Two Crisp Documentary Indian Photos (Senior Citizens & Rural Clean Energy) */}
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-2xl overflow-hidden border border-slate-200 bg-white shadow-soft">
              <div className="aspect-[4/3] overflow-hidden bg-slate-200">
                <PhotoWithFallback
                  src={seniorCitizenPhoto}
                  alt={t(
                    'Elderly Indian citizen portrait outdoors in rural Madhya Pradesh',
                    'ग्रामीण मध्य प्रदेश में वरिष्ठ भारतीय नागरिक'
                  )}
                  loading="lazy"
                  className="w-full h-full object-cover object-top"
                />
              </div>
              <div className="p-3.5 space-y-0.5">
                <p className="font-title text-sm font-semibold text-slate-900">
                  {t('Senior Care & Pension Shield', 'वरिष्ठ नागरिक स्वास्थ्य एवं पेंशन')}
                </p>
                <p className="font-body text-xs text-slate-500">
                  {t('Ayushman Vaya Vandana (70+) & Atal Pension Yojana', 'आयुष्मान वय वंदना (70+) व अटल पेंशन')}
                </p>
              </div>
            </div>

            <div className="rounded-2xl overflow-hidden border border-slate-200 bg-white shadow-soft">
              <div className="aspect-[4/3] overflow-hidden bg-slate-200">
                <PhotoWithFallback
                  src={solarIndiaPhoto}
                  alt={t(
                    'Solar photovoltaic panels installed on agricultural farmland in India',
                    'भारतीय कृषि क्षेत्र में स्थापित सौर ऊर्जा पैनल'
                  )}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-3.5 space-y-0.5">
                <p className="font-title text-sm font-semibold text-slate-900">
                  {t('Clean Energy & Rural Subsidies', 'स्वच्छ ऊर्जा और ग्रामीण सब्सिडी')}
                </p>
                <p className="font-body text-xs text-slate-500">
                  {t('PM Surya Ghar Rooftop & PM-KUSUM Solar Pumps', 'पीएम सूर्य घर एवं पीएम-कुसुम सोलर पंप')}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <SchemeDetailModal scheme={activeScheme} onClose={() => setActiveScheme(null)} />
      <ScholarshipDetailModal
        scholarship={activeScholarship}
        onClose={() => setActiveScholarship(null)}
      />
    </div>
  );
}
