import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';

/**
 * Portal footer with quick navigation, bilingual note, and official source disclaimer.
 */
export default function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="bg-light-surface-container-lowest border-t border-light-outline-variant mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter-xl">
          <div className="md:col-span-5 space-y-gutter-sm">
            <Link to="/" className="inline-flex items-center gap-gutter-sm">
              <div className="w-9 h-9 rounded-md bg-light-primary text-light-on-primary flex items-center justify-center">
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  account_balance
                </span>
              </div>
              <div className="flex flex-col">
                <span className="font-headline text-headline-sm text-light-on-surface leading-none">
                  {t('Jansarthi', 'जनसारथी')}
                </span>
                <span className="font-body text-label-md text-light-on-surface-variant leading-none mt-0.5">
                  {t('Citizen Scheme Portal', 'नागरिक योजना पोर्टल')}
                </span>
              </div>
            </Link>
            <p className="font-body text-body-md text-light-on-surface-variant max-w-md pt-2">
              {t(
                'Empowering Indian citizens with verified, bilingual information on Central and State government welfare schemes, eligibility criteria, and official application links.',
                'भारतीय नागरिकों को केंद्र और राज्य सरकार की कल्याणकारी योजनाओं, पात्रता मानदंडों और आधिकारिक आवेदन लिंक की सत्यापित, द्विभाषी जानकारी प्रदान करने वाला पोर्टल।'
              )}
            </p>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="font-title text-title-md text-light-on-surface">
              {t('Portal Navigation', 'पोर्टल नेविगेशन')}
            </h3>
            <ul className="space-y-2 font-body text-body-md text-light-on-surface-variant">
              <li>
                <Link to="/explore" className="hover:text-light-primary transition-colors duration-state-change">
                  {t('Explore All Schemes', 'सभी योजनाएँ देखें')}
                </Link>
              </li>
              <li>
                <Link to="/states" className="hover:text-light-primary transition-colors duration-state-change">
                  {t('Browse by State & UT', 'राज्य एवं केंद्र शासित प्रदेश')}
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-light-primary transition-colors duration-state-change">
                  {t('Citizen Login', 'नागरिक लॉगिन')}
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-light-primary transition-colors duration-state-change">
                  {t('Create Account', 'खाता बनाएँ')}
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <h3 className="font-title text-title-md text-light-on-surface">
              {t('Popular Categories', 'प्रमुख श्रेणियाँ')}
            </h3>
            <div className="flex flex-wrap gap-2">
              {[
                { slug: 'agriculture', en: 'Agriculture', hi: 'कृषि' },
                { slug: 'education', en: 'Education', hi: 'शिक्षा' },
                { slug: 'healthcare', en: 'Healthcare', hi: 'स्वास्थ्य' },
                { slug: 'women-child', en: 'Women & Child', hi: 'महिला एवं बाल' },
                { slug: 'housing', en: 'Housing', hi: 'आवास' },
                { slug: 'financial', en: 'Financial', hi: 'वित्तीय' },
              ].map((cat) => (
                <Link
                  key={cat.slug}
                  to={`/explore?category=${cat.slug}`}
                  className="px-3 py-1 rounded-full border border-light-outline-variant bg-light-surface-container-low font-body text-body-sm text-light-on-surface-variant hover:bg-light-secondary-container hover:text-light-on-secondary-container transition-colors duration-state-change"
                >
                  {t(cat.en, cat.hi)}
                </Link>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-light-outline-variant flex flex-col sm:flex-row items-start sm:items-center justify-between gap-gutter-md font-body text-body-sm text-light-on-surface-variant">
          <p>
            {t(
              '© 2026 Jansarthi Citizen Information Portal. Reference links lead directly to official .gov.in / .nic.in portals.',
              '© 2026 जनसारथी नागरिक सूचना पोर्टल। सभी संदर्भ लिंक सीधे आधिकारिक .gov.in / .nic.in पोर्टल पर जाते हैं।'
            )}
          </p>
          <span className="inline-flex items-center gap-1.5 text-light-primary font-label text-label-md">
            <span className="material-symbols-outlined text-body-md" aria-hidden="true">
              verified_user
            </span>
            {t('Public Information Initiative', 'जन सूचना पहल')}
          </span>
        </div>
      </div>
    </footer>
  );
}
