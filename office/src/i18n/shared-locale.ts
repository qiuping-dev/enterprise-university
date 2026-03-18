export const APP_LOCALES = ["zh-CN", "en-US", "ms-MY"] as const;

export type AppLocale = (typeof APP_LOCALES)[number];

export const DEFAULT_LOCALE: AppLocale = "zh-CN";
export const LOCALE_STORAGE_KEY = "app_locale";
export const LOCALE_CHANGE_EVENT = "locale-change";

type LocaleChangeDetail = {
  locale: AppLocale;
};

const LOCALE_TO_HTML_LANG: Record<AppLocale, string> = {
  "zh-CN": "zh-CN",
  "en-US": "en",
  "ms-MY": "ms",
};

function isLocale(value: unknown): value is AppLocale {
  return typeof value === "string" && APP_LOCALES.includes(value as AppLocale);
}

function normalizeLocale(value: unknown): AppLocale {
  if (!value || typeof value !== "string") {
    return DEFAULT_LOCALE;
  }

  if (isLocale(value)) {
    return value;
  }

  const lower = value.toLowerCase();
  if (lower.startsWith("zh")) return "zh-CN";
  if (lower.startsWith("en")) return "en-US";
  if (lower.startsWith("ms") || lower.startsWith("my")) return "ms-MY";

  return DEFAULT_LOCALE;
}

function canUseWindow() {
  return typeof window !== "undefined";
}

function updateDocumentLang(locale: AppLocale) {
  if (typeof document === "undefined") {
    return;
  }
  document.documentElement.lang = LOCALE_TO_HTML_LANG[locale];
}

function readStoredLocale(): AppLocale {
  if (!canUseWindow()) {
    return DEFAULT_LOCALE;
  }
  return normalizeLocale(window.localStorage.getItem(LOCALE_STORAGE_KEY));
}

export function getLocale(): AppLocale {
  return readStoredLocale();
}

export function setLocale(nextLocale: AppLocale) {
  const locale = normalizeLocale(nextLocale);

  if (!canUseWindow()) {
    updateDocumentLang(locale);
    return;
  }

  window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  updateDocumentLang(locale);
  window.dispatchEvent(
    new CustomEvent<LocaleChangeDetail>(LOCALE_CHANGE_EVENT, {
      detail: { locale },
    }),
  );
}

export function initializeLocale(): AppLocale {
  const locale = readStoredLocale();

  if (canUseWindow()) {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  }
  updateDocumentLang(locale);
  return locale;
}

export function subscribeLocaleChange(
  callback: (locale: AppLocale) => void,
): () => void {
  if (!canUseWindow()) {
    return () => undefined;
  }

  const listener = (event: Event) => {
    const customEvent = event as CustomEvent<LocaleChangeDetail>;
    const localeFromEvent = customEvent.detail?.locale;
    callback(normalizeLocale(localeFromEvent ?? readStoredLocale()));
  };

  window.addEventListener(LOCALE_CHANGE_EVENT, listener);
  return () => window.removeEventListener(LOCALE_CHANGE_EVENT, listener);
}
