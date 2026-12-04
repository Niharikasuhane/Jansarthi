import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import jansarthiLogo from '../assets/jansarthi logo.png';

/**
 * Clean 4-column JanSarthi footer preserving original branding logo, quick links,
 * beneficiary categories, citizen account links, and clear non-government discovery disclaimer.
 */
export default function Footer() {
  const { t } = useLanguage();

  return (
    <footer id="contact" className="bg-navy-deep text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand Column */}
          <div className="space-y-4">
            <Link to="/" className="inline-flex items-center gap-2.5 group">
              <div className="bg-white rounded-lg p-1 shadow-sm">
                <img
                  src={jansarthiLogo}
                  alt="JanSarthi Logo"
                  className="h-8 w-auto object-contain"
                />
              </div>
              <div className="flex flex-col leading-tight">
                <span className="font-headline font-bold text-lg text-white">
                  {t('JanSarthi', 'जनसारथी')}
                </span>
                <span className="font-body text-[11px] text-slate-400">
                  {t('Citizen Schemes Discovery', 'सरकारी योजना खोज मंच')}
                </span>
              </div>
            </Link>
            <p className="font-body text-body-sm text-slate-400 leading-relaxed">
              {t(
                'Helping students, farmers, and families across India discover verified Central & State welfare programs with honest timelines and direct .gov.in portal links.',
                'भारत भर के छात्रों, किसानों और नागरिकों को सत्यापित केंद्रीय एवं राज्य योजनाओं, सटीक तिथियों और आधिकारिक .gov.in पोर्टल से जोड़ने वाला मंच।'
              )}
            </p>
          </div>

          {/* Navigation Column */}
          <div className="space-y-3">
            <h3 className="font-title text-title-sm text-white">
              {t('Platform Navigation', 'मुख्य पृष्ठ')}
            </h3>
            <ul className="space-y-2 font-body text-body-sm">
              <li>
                <Link to="/" className="hover:text-white transition-colors">
                  {t('Home', 'होम')}
                </Link>
              </li>
              <li>
                <Link to="/explore" className="hover:text-white transition-colors">
                  {t('All Government Schemes', 'सभी सरकारी योजनाएँ')}
                </Link>
              </li>
              <li>
                <Link to="/scholarships" className="hover:text-white transition-colors">
                  {t('Scholarships Portal', 'छात्रवृत्ति पोर्टल')}
                </Link>
              </li>
              <li>
                <Link to="/states" className="hover:text-white transition-colors">
                  {t('Browse by State / UT', 'राज्य एवं केंद्र शासित प्रदेश')}
                </Link>
              </li>
              <li>
                <a href="/#about" className="hover:text-white transition-colors">
                  {t('About JanSarthi', 'जनसारथी के बारे में')}
                </a>
              </li>
            </ul>
          </div>

          {/* Beneficiaries Column */}
          <div className="space-y-3">
            <h3 className="font-title text-title-sm text-white">
              {t('Beneficiary Categories', 'प्रमुख लाभार्थी वर्ग')}
            </h3>
            <ul className="space-y-2 font-body text-body-sm">
              <li>
                <Link to="/explore?beneficiaries=student" className="hover:text-white transition-colors">
                  {t('Students & Higher Education', 'छात्र एवं उच्च शिक्षा')}
                </Link>
              </li>
              <li>
                <Link to="/explore?beneficiaries=farmer" className="hover:text-white transition-colors">
                  {t('Farmers & Agriculture', 'किसान एवं कृषि सहायता')}
                </Link>
              </li>
              <li>
                <Link to="/explore?beneficiaries=citizen" className="hover:text-white transition-colors">
                  {t('Citizens, Women & Seniors', 'नागरिक, महिला व वरिष्ठ जन')}
                </Link>
              </li>
              <li>
                <Link to="/explore?categories=technical-education-scholarships" className="hover:text-white transition-colors">
                  {t('Technical Education Grants', 'तकनीकी शिक्षा अनुदान')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Citizen Access & Help Column */}
          <div className="space-y-3">
            <h3 className="font-title text-title-sm text-white">
              {t('Citizen Access & Support', 'नागरिक सहायता')}
            </h3>
            <ul className="space-y-2 font-body text-body-sm">
              <li>
                <Link to="/login" className="hover:text-white transition-colors">
                  {t('Citizen Login', 'नागरिक लॉगिन')}
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-white transition-colors">
                  {t('Register Free Account', 'निःशुल्क पंजीकरण')}
                </Link>
              </li>
              <li>
                <Link to="/explore?saved=true" className="hover:text-white transition-colors">
                  {t('Saved Schemes Checklist', 'सहेजी गई योजनाएँ')}
                </Link>
              </li>
              <li className="pt-1 text-slate-400">
                {t('Contact Desk:', 'संपर्क ईमेल:')}{' '}
                <a
                  href="mailto:support@jansarthi.in"
                  className="text-slate-200 hover:text-white underline underline-offset-2"
                >
                  support@jansarthi.in
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Prominent Trust & Transparency Disclaimer Banner */}
        <div className="rounded-2xl border border-slate-700/80 bg-slate-900/70 p-4 sm:p-5 flex items-start gap-3">
          <span
            className="material-symbols-outlined text-amber-400 text-[20px] shrink-0 mt-0.5"
            aria-hidden="true"
          >
            info
          </span>
          <p className="font-body text-xs sm:text-body-sm text-slate-300 leading-relaxed">
            <strong className="text-white">
              {t('Public Information Disclaimer:', 'महत्वपूर्ण अस्वीकरण:')}
            </strong>{' '}
            {t(
              'JanSarthi is an independent information discovery platform and is NOT an official Government of India or State Government website. Scheme eligibility criteria, registration dates, and benefit amounts are compiled strictly from official .gov.in / .nic.in sources for citizen convenience. Users should verify latest notifications and submit applications only on official government portals.',
              'जनसारथी एक स्वतंत्र योजना-सूचना खोज मंच है, यह भारत सरकार या किसी राज्य सरकार की आधिकारिक वेबसाइट नहीं है। सभी योजना तिथियाँ, पात्रता और लाभ केवल आधिकारिक .gov.in / .nic.in स्रोतों से संकलित हैं। आवेदन हमेशा आधिकारिक सरकारी पोर्टल पर ही करें।'
            )}
          </p>
        </div>

        {/* Bottom Copyright Row */}
        <div className="pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-body text-slate-400">
          <p>
            © {new Date().getFullYear()} JanSarthi.{' '}
            {t('Independent Citizen Scheme Discovery Portal.', 'स्वतंत्र नागरिक सरकारी योजना सूचना पोर्टल।')}
          </p>
          <p>
            {t('Reference Verification Date: 05 December 2026', 'संदर्भ सत्यापन तिथि: 05 दिसम्बर 2026')}
          </p>
        </div>
      </div>
    </footer>
  );
}
