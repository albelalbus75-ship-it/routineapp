import React, { createContext, useCallback, useContext, useEffect, useMemo } from 'react';
import {
  AppLanguage,
  TranslationKey,
  TRANSLATIONS,
  applyDocumentLanguage,
  getStoredLanguage,
} from './translations';

interface LanguageContextValue {
  lang: AppLanguage;
  isEn: boolean;
  dir: 'rtl' | 'ltr';
  setLang: (lang: AppLanguage) => void;
  t: (key: TranslationKey) => string;
  tr: (arText: string, enText: string) => string;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: 'ar',
  isEn: false,
  dir: 'rtl',
  setLang: () => {},
  t: (key) => TRANSLATIONS.ar[key],
  tr: (arText) => arText,
});

interface LanguageProviderProps {
  language?: AppLanguage;
  onChangeLanguage?: (lang: AppLanguage) => void;
  children: React.ReactNode;
}

export function LanguageProvider({
  language,
  onChangeLanguage,
  children,
}: LanguageProviderProps) {
  const lang: AppLanguage = language ?? getStoredLanguage();
  const isEn = lang === 'en';
  const dir: 'rtl' | 'ltr' = isEn ? 'ltr' : 'rtl';

  useEffect(() => {
    applyDocumentLanguage(lang);
  }, [lang]);

  const setLang = useCallback(
    (nextLang: AppLanguage) => {
      applyDocumentLanguage(nextLang);
      onChangeLanguage?.(nextLang);
    },
    [onChangeLanguage]
  );

  const t = useCallback(
    (key: TranslationKey) => {
      return TRANSLATIONS[lang][key] ?? TRANSLATIONS.ar[key];
    },
    [lang]
  );

  const tr = useCallback(
    (arText: string, enText: string) => (isEn ? enText : arText),
    [isEn]
  );

  const value = useMemo(
    () => ({
      lang,
      isEn,
      dir,
      setLang,
      t,
      tr,
    }),
    [lang, isEn, dir, setLang, t, tr]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  return useContext(LanguageContext);
}
