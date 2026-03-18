import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import { localeMessages } from "./resources";
import {
  getLocale,
  subscribeLocaleChange,
  type AppLocale,
} from "./shared-locale";

const resources = Object.fromEntries(
  Object.entries(localeMessages).map(([locale, messages]) => [
    locale,
    { translation: messages },
  ]),
);

i18n.use(initReactI18next).init({
  resources,
  lng: getLocale(),
  fallbackLng: "zh-CN",
  interpolation: {
    escapeValue: false,
  },
});

subscribeLocaleChange((locale: AppLocale) => {
  void i18n.changeLanguage(locale);
});

export default i18n;
