import { useState, useEffect, useCallback, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Button } from './ui/button';
import WcuLogo from '../assets/images/logo.svg';
import {
  APP_LOCALES,
  getLocale,
  setLocale,
  subscribeLocaleChange,
  type AppLocale,
} from '../i18n/shared-locale';

type NavLink = {
  id: string;
  labelKey: string;
  target: string;
  type: 'anchor' | 'route';
};

type NavItem = NavLink & {
  children?: NavLink[];
};

const INSIGHTS_SUB_ITEMS: NavLink[] = [
  { id: 'insights-research', labelKey: 'nav.sub.insights.research', target: '/research', type: 'route' },
  { id: 'insights-knowledge', labelKey: 'nav.sub.insights.knowledgeEconomy', target: '/knowledge-economy', type: 'route' },
  { id: 'insights-news', labelKey: 'nav.sub.insights.newsInsights', target: '/news-insights', type: 'route' },
];

const ACCREDITATION_SUB_ITEMS: NavLink[] = [
  { id: 'accreditation-bac', labelKey: 'nav.sub.accreditation.bac', target: '/accreditation', type: 'route' },
  { id: 'accreditation-awards', labelKey: 'nav.sub.accreditation.awards', target: '/awards', type: 'route' },
];

const NAV_ITEMS: NavItem[] = [
  { id: 'home', labelKey: 'nav.menu.home', target: '#home', type: 'anchor' },
  { id: 'ai-library', labelKey: 'nav.menu.aiLibrary', target: '/ai-library', type: 'route' },
  { id: 'ai-classroom', labelKey: 'nav.menu.aiClassroom', target: '/ai-classroom', type: 'route' },
  { id: 'insights', labelKey: 'nav.menu.insights', target: '#insights', type: 'anchor', children: INSIGHTS_SUB_ITEMS },
  { id: 'about', labelKey: 'nav.menu.about', target: '/about', type: 'route' },
  { id: 'accreditation', labelKey: 'nav.menu.accreditation', target: '/accreditation', type: 'route', children: ACCREDITATION_SUB_ITEMS },
];

export function Navigation() {
  const { t } = useTranslation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [currentLocale, setCurrentLocale] = useState<AppLocale>(getLocale());
  const [navBarHeight, setNavBarHeight] = useState(0);
  const navRef = useRef<HTMLElement | null>(null);
  const navBarRef = useRef<HTMLDivElement | null>(null);
  const topBarRef = useRef<HTMLDivElement | null>(null);
  const dropdownCloseTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = subscribeLocaleChange((locale) => {
      setCurrentLocale(locale);
    });
    return unsubscribe;
  }, []);

  const updateNavBarHeight = useCallback(() => {
    const topBarHeight = topBarRef.current?.getBoundingClientRect().height ?? 0;
    const navHeight = navBarRef.current?.getBoundingClientRect().height ?? 0;
    setNavBarHeight(topBarHeight + navHeight + 24); // 24 是 mt-6 的间距
  }, []);

  const clearDropdownCloseTimeout = useCallback(() => {
    if (dropdownCloseTimeout.current !== null) {
      clearTimeout(dropdownCloseTimeout.current);
      dropdownCloseTimeout.current = null;
    }
  }, []);

  const scheduleDropdownClose = useCallback(() => {
    clearDropdownCloseTimeout();
    dropdownCloseTimeout.current = setTimeout(() => {
      setActiveDropdown(null);
      dropdownCloseTimeout.current = null;
    }, 120);
  }, [clearDropdownCloseTimeout]);

  const handleDropdownMouseEnter = useCallback(
    (label: string) => {
      clearDropdownCloseTimeout();
      setActiveDropdown(label);
    },
    [clearDropdownCloseTimeout],
  );

  const handleDropdownMouseLeave = useCallback(() => {
    scheduleDropdownClose();
  }, [scheduleDropdownClose]);

  useEffect(() => {
    if (!isMobileMenuOpen) {
      return;
    }
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setIsMobileMenuOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [isMobileMenuOpen]);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    updateNavBarHeight();
    window.addEventListener('resize', updateNavBarHeight);
    const currentBar = navBarRef.current;
    let resizeObserver: ResizeObserver | null = null;

    const currentTopBar = topBarRef.current;
    if ('ResizeObserver' in window) {
      resizeObserver = new ResizeObserver(updateNavBarHeight);
      if (currentBar) {
        resizeObserver.observe(currentBar);
      }
      if (currentTopBar) {
        resizeObserver.observe(currentTopBar);
      }
    }

    return () => {
      window.removeEventListener('resize', updateNavBarHeight);
      resizeObserver?.disconnect();
    };
  }, [updateNavBarHeight]);

  useEffect(() => {
    return () => {
      clearDropdownCloseTimeout();
    };
  }, [clearDropdownCloseTimeout]);

  const scrollToTarget = useCallback(
    (target: string) => {
      if (typeof window === 'undefined') {
        return;
      }

      const id = target.startsWith('#') ? target.slice(1) : target;
      const element = document.getElementById(id);
      if (element) {
        const headerOffset = navBarHeight || 96;
        const y =
          element.getBoundingClientRect().top +
          window.pageYOffset -
          headerOffset;
        window.scrollTo({ top: y, behavior: 'smooth' });
      }
    },
    [navBarHeight],
  );

  const isPathActive = useCallback(
    (target: string) =>
      location.pathname === target ||
      location.pathname.startsWith(`${target}/`),
    [location.pathname],
  );

  const handleNavClick = useCallback(
    (item: NavLink) => {
      if (item.type === 'route') {
        navigate(item.target);
        setIsMobileMenuOpen(false);
        return;
      }

      if (location.pathname !== '/') {
        navigate({ pathname: '/', hash: item.target });
        setIsMobileMenuOpen(false);
        return;
      }

      scrollToTarget(item.target);
      setIsMobileMenuOpen(false);
    },
    [location.pathname, navigate, scrollToTarget],
  );

  const handleLogoClick = useCallback(() => {
    if (location.pathname !== '/') {
      navigate('/');
      setIsMobileMenuOpen(false);
      return;
    }
    scrollToTarget('#home');
    setIsMobileMenuOpen(false);
  }, [location.pathname, navigate, scrollToTarget]);

  const getDesktopLinkClass = (isActive: boolean) => {
    const baseColor = 'text-gray-600';
    return `text-sm font-medium transition-all duration-300 hover:text-black ${
      isActive ? 'text-black font-semibold' : baseColor
    }`;
  };

  const handleTopBarClick = useCallback(
    (target: string) => {
      if (target.startsWith('#')) {
        if (location.pathname !== '/') {
          navigate({ pathname: '/', hash: target });
          return;
        }
        scrollToTarget(target);
      } else {
        navigate(target);
      }
    },
    [location.pathname, navigate, scrollToTarget],
  );

  const handleLocaleSelect = useCallback((locale: AppLocale) => {
    setLocale(locale);
  }, []);

  const localeOptions = APP_LOCALES.map((locale) => ({
    value: locale,
    label:
      locale === 'zh-CN'
        ? t('nav.language.zh')
        : locale === 'en-US'
          ? t('nav.language.en')
          : t('nav.language.ms'),
  }));
  const localeTrackingClass = currentLocale === 'zh-CN' ? '' : 'tracking-normal';

  return (
    <motion.header
      ref={navRef}
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="fixed top-0 left-0 right-0 z-50 flex flex-col items-center pt-0  pointer-events-none"
    >
      {/* 顶部黑色条 */}
      <div
        ref={topBarRef}
        className="pointer-events-auto w-full bg-black flex items-center justify-center py-3 px-4"
      >
        <div className={`flex items-center justify-between max-w-7xl w-full pl-3 lg:pl-6 gap-3 ${localeTrackingClass}`}>
          <div className="flex items-center gap-3 sm:gap-5 lg:gap-8 min-w-0 overflow-x-auto">
            <button
              onClick={() => handleTopBarClick('/enterprises')}
              className={`text-white text-xs sm:text-sm font-medium transition-colors hover:text-gray-300 whitespace-nowrap ${
                isPathActive('/enterprises') ? 'text-gray-300' : ''
              }`}
            >
              {t('nav.top.enterprise')}
            </button>
            <button
              onClick={() => handleTopBarClick('/professor-platform')}
              className={`text-white text-xs sm:text-sm font-medium transition-colors hover:text-gray-300 whitespace-nowrap ${
                isPathActive('/professor-platform') ? 'text-gray-300' : ''
              }`}
            >
              {t('nav.top.professor')}
            </button>
            <button
              onClick={() => handleTopBarClick('/scholars')}
              className={`text-white text-xs sm:text-sm font-medium transition-colors hover:text-gray-300 whitespace-nowrap ${
                isPathActive('/scholars') ? 'text-gray-300' : ''
              }`}
            >
              {t('nav.top.scholar')}
            </button>
          </div>
          <div className="flex items-center shrink-0 ml-1 sm:ml-3 lg:ml-4">
            <div className="relative w-[104px] sm:w-[132px] lg:w-[188px]">
              <select
                value={currentLocale}
                onChange={(event) => handleLocaleSelect(event.target.value as AppLocale)}
                className="h-8 w-full appearance-none rounded-full border border-white/30 bg-white/10 pl-2.5 lg:pl-3 pr-7 lg:pr-8 text-[10px] font-medium tracking-normal text-white outline-none transition-colors hover:border-white/50 focus:border-white/60"
              >
                {localeOptions.map((option) => (
                  <option key={option.value} value={option.value} className="text-[11px] tracking-normal text-gray-900">
                    {option.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/80" />
            </div>
          </div>
        </div>
      </div>

      <nav
        ref={navBarRef}
        className={`pointer-events-auto relative flex items-center justify-between w-full max-w-7xl bg-white/80 backdrop-blur-md border border-gray-200/50 shadow-lg shadow-black/5 rounded-full px-2 pl-6 pr-2 py-2 transition-all duration-300 ${localeTrackingClass}`}
      >
        <motion.button
          onClick={handleLogoClick}
          className="flex items-center group mr-8"
          whileHover={{ scale: 1.02 }}
        >
          <div className="relative flex items-center justify-center">
            <img
              src={WcuLogo}
              alt={t('brand.wcuAlt')}
              className="h-10 w-auto"
            />
          </div>
        </motion.button>

        <div className="hidden lg:flex items-center justify-center gap-8 flex-1">
          {NAV_ITEMS.map((item) => {
            const isItemRouteActive =
              item.type === 'route' && isPathActive(item.target);
            const isChildActive =
              item.children?.some(
                (child) => child.type === 'route' && isPathActive(child.target),
              ) ?? false;
            const isActive = isItemRouteActive || isChildActive;

            if (item.children?.length) {
              const isDropdownOpen = activeDropdown === item.id;
              return (
                <div
                  key={item.id}
                  className="relative"
                  onMouseEnter={() => handleDropdownMouseEnter(item.id)}
                  onMouseLeave={handleDropdownMouseLeave}
                >
                  <button
                    className={`${getDesktopLinkClass(
                      isActive,
                    )} flex items-center gap-1 whitespace-nowrap px-3 py-2 rounded-full hover:bg-gray-100/50 transition-colors`}
                    onClick={() => handleNavClick(item)}
                  >
                    {t(item.labelKey)}
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform duration-300 ${
                        isDropdownOpen ? 'rotate-180 text-black' : 'text-gray-400'
                      }`}
                    />
                  </button>
                  <div
                    className={`absolute left-1/2 top-full mt-2 -translate-x-1/2 min-w-[180px] rounded-2xl border border-gray-100 bg-white/95 backdrop-blur-xl shadow-xl p-2 z-50 transition-all duration-300 origin-top ${
                      isDropdownOpen
                        ? 'opacity-100 visible scale-100'
                        : 'opacity-0 invisible scale-95'
                    }`}
                  >
                    <div className="flex flex-col gap-1">
                      {item.children.map((child) => {
                        const childActive =
                          child.type === 'route' && isPathActive(child.target);
                        return (
                          <button
                            key={child.id}
                            onClick={() => {
                              setActiveDropdown(null);
                              handleNavClick(child);
                            }}
                            className={`w-full text-left px-4 py-2.5 text-sm rounded-xl transition-colors whitespace-nowrap ${
                              childActive
                                ? 'text-black font-semibold bg-gray-50'
                                : 'text-gray-600 hover:text-black hover:bg-gray-50'
                            }`}
                          >
                            {t(child.labelKey)}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            }

            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item)}
                className={`${getDesktopLinkClass(isActive)} px-3 py-2 rounded-full hover:bg-gray-100/50 transition-colors whitespace-nowrap`}
              >
                {t(item.labelKey)}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3">
          <Button
            className="hidden lg:flex bg-black text-white hover:bg-gray-800 rounded-full px-6 shadow-md hover:shadow-lg transition-all duration-300 h-10"
            onClick={() =>
              handleNavClick({
                id: 'join-us',
                labelKey: 'nav.actions.joinUs',
                target: '/contact',
                type: 'route',
              })
            }
          >
            {t('nav.actions.joinUs')}
          </Button>

          <button
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            className="lg:hidden p-2 text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
            aria-label={t('common.actions.toggleNavigation')}
          >
            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className={`pointer-events-auto lg:hidden mt-2 w-full max-w-5xl bg-white/90 backdrop-blur-xl border border-gray-200/50 shadow-xl rounded-3xl overflow-hidden ${localeTrackingClass}`}
          >
            <div className="p-4 space-y-2">
              {NAV_ITEMS.map((item) => {
                const isItemRouteActive =
                  item.type === 'route' && isPathActive(item.target);
                const isChildActive =
                  item.children?.some(
                    (child) => child.type === 'route' && isPathActive(child.target),
                  ) ?? false;
                const isActive = isItemRouteActive || isChildActive;

                return (
                  <div key={item.id} className="space-y-1">
                    <button
                      onClick={() => handleNavClick(item)}
                      className={`w-full text-left px-4 py-3 rounded-2xl transition-colors ${
                        isActive 
                          ? 'bg-gray-100 text-black font-semibold' 
                          : 'text-gray-600 hover:bg-gray-50 hover:text-black'
                      }`}
                    >
                      {t(item.labelKey)}
                    </button>
                    {item.children && (
                      <div className="pl-4 pr-2 flex flex-wrap gap-2 pb-2">
                        {item.children.map((child) => {
                          const childActive =
                            child.type === 'route' && isPathActive(child.target);
                          return (
                            <button
                              key={child.id}
                              onClick={() => handleNavClick(child)}
                              className={`px-4 py-2 text-sm rounded-full border transition-all ${
                                childActive
                                  ? 'bg-black text-white border-transparent'
                                  : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300 hover:text-black'
                              }`}
                            >
                              {t(child.labelKey)}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
              <div className="pt-2 px-2">
                <label className="mb-3 flex items-center justify-between rounded-2xl border border-gray-200 px-4 py-3 text-sm text-gray-700">
                  <span>{t('nav.language.label')}</span>
                  <select
                    value={currentLocale}
                    onChange={(event) => handleLocaleSelect(event.target.value as AppLocale)}
                    className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-sm text-gray-700 outline-none"
                  >
                    {localeOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </label>
                <Button
                  className="w-full bg-black text-white hover:bg-gray-800 rounded-full h-12 text-base"
                  onClick={() =>
                    handleNavClick({
                      id: 'join-us-mobile',
                      labelKey: 'nav.actions.joinUs',
                      target: '/contact',
                      type: 'route',
                    })
                  }
                >
                  {t('nav.actions.joinUs')}
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
