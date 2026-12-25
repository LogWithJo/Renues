import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './locales/en.json';
import ar from './locales/ar.json';

const arabic = ar satisfies typeof en; // يطلع error لو فيه key ناقص

i18n.on('languageChanged', (lng) => {
  document.documentElement.lang = lng;
  document.documentElement.dir = i18n.dir(lng);
  localStorage.setItem('lang', lng);
});

void i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, ar: { translation: arabic } },
  lng: localStorage.getItem('lang') ?? 'en',
  fallbackLng: 'en',
  supportedLngs: ['en', 'ar'],
  interpolation: { escapeValue: false },
});

export default i18n;
