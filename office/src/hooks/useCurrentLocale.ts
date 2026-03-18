import { useEffect, useState } from 'react';
import {
  getLocale,
  subscribeLocaleChange,
  type AppLocale,
} from '../i18n/shared-locale';

export function useCurrentLocale(): AppLocale {
  const [locale, setLocale] = useState<AppLocale>(getLocale());

  useEffect(() => {
    setLocale(getLocale());
    return subscribeLocaleChange(setLocale);
  }, []);

  return locale;
}
