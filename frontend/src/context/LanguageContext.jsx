import { createContext, useContext, useEffect, useState } from 'react';

const LanguageContext = createContext(null);

/**
 * Provides active bilingual state ('en' | 'hi') across the Jansathi portal.
 */
export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => {
    try {
      return localStorage.getItem('jansathi_lang') === 'hi' ? 'hi' : 'en';
    } catch {
      return 'en';
    }
  });

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem('jansathi_lang', lang);
    } catch {
      // Ignore storage write failures in restricted environments
    }
  }, [lang]);

  const t = (en, hi) => (lang === 'hi' && hi ? hi : en);

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

/**
 * Returns { lang, setLang, t } from LanguageContext.
 */
// eslint-disable-next-line react-refresh/only-export-components
export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return ctx;
}
