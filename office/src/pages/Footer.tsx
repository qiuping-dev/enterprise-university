import { useCallback } from 'react';
import { motion } from 'framer-motion';
import { Mail, Linkedin, Twitter, Facebook, Instagram, Youtube } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import WcuLogo from '../assets/images/logo.svg';

type FooterLink = {
  label: string;
  target: string;
  type: 'anchor' | 'route' | 'external';
};

const FOOTER_TARGETS: FooterLink[][] = [
  [
    { label: '', target: '#home', type: 'anchor' },
    { label: '', target: '/about', type: 'route' },
    { label: '', target: '/course-library', type: 'route' },
    { label: '', target: '#research', type: 'anchor' },
  ],
  [
    { label: '', target: '/enterprises', type: 'route' },
    { label: '', target: '/scholars', type: 'route' },
    { label: '', target: '#knowledge-economy', type: 'anchor' },
    { label: '', target: '#accreditation', type: 'anchor' },
  ],
  [
    { label: '', target: '#document-library', type: 'anchor' },
    { label: '', target: '#news', type: 'anchor' },
    { label: '', target: '#contact', type: 'anchor' },
    { label: '', target: '#contact', type: 'anchor' },
  ],
];

export function Footer() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const sections = t('footer.sections', { returnObjects: true }) as Array<{
    title: string;
    links: string[];
  }>;

  const scrollToTarget = useCallback((target: string) => {
    const id = target.startsWith('#') ? target.slice(1) : target;
    const element = document.getElementById(id);
    if (element) {
      const yOffset = -96;
      const y =
        element.getBoundingClientRect().top + window.scrollY + yOffset;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  }, []);

  const handleLinkClick = useCallback(
    (link: FooterLink) => {
      if (link.type === 'external') {
        if (link.target && link.target !== '#') {
          window.open(link.target, '_blank', 'noopener,noreferrer');
        }
        return;
      }

      if (link.type === 'route') {
        navigate(link.target);
        window.scrollTo(0, 0);
        return;
      }

      if (location.pathname !== '/') {
        navigate({ pathname: '/', hash: link.target });
        return;
      }

      scrollToTarget(link.target);
    },
    [location.pathname, navigate, scrollToTarget],
  );

  const socialLinks = [
    { icon: Linkedin, href: '#', label: 'LinkedIn' },
    { icon: Twitter, href: '#', label: 'Twitter' },
    { icon: Facebook, href: '#', label: 'Facebook' },
    { icon: Instagram, href: '#', label: 'Instagram' },
    { icon: Youtube, href: '#', label: 'YouTube' },
  ];

  return (
    <footer className="bg-[#0F1115] text-gray-400 pt-20 pb-10 border-t border-white/5 font-sans">
      <div className="container mx-auto px-6 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 mb-16">
          {/* Brand Section */}
          <div className="lg:col-span-4 space-y-6">
            <div className="inline-block bg-white p-3 rounded shadow-sm">
              <img
                src={WcuLogo}
                alt="世界企业大学 World Corporate University"
                className="h-10 w-auto"
              />
            </div>
            <p className="text-gray-400 leading-relaxed max-w-sm">
              {t('footer.intro')}
            </p>
            <div className="flex items-center gap-3 pt-2">
              <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-white/80">
                <Mail className="w-4 h-4" />
              </div>
              <a
                href="mailto:info@worldcorporateuniversity.org"
                className="text-sm hover:text-white transition-colors duration-300"
              >
                info@worldcorporateuniversity.org
              </a>
            </div>
          </div>

          {/* Links Sections */}
          <div className="lg:col-span-8 grid grid-cols-2 md:grid-cols-4 gap-8">
            {sections.map((section, sectionIndex) => (
              <div key={section.title} className="space-y-4">
                <h3 className="text-white font-medium text-sm uppercase tracking-wider opacity-90">
                  {section.title}
                </h3>
                <ul className="space-y-3">
                  {section.links.map((label, linkIndex) => {
                    const link = FOOTER_TARGETS[sectionIndex]?.[linkIndex];
                    if (!link) {
                      return null;
                    }
                    return (
                    <li key={`${section.title}-${label}`}>
                      <button
                        type="button"
                        onClick={() => handleLinkClick(link)}
                        className="text-sm transition-all duration-300 text-left hover:text-white hover:translate-x-1 inline-block text-gray-500"
                      >
                        {label}
                      </button>
                    </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="text-xs text-gray-600 flex items-center gap-12 flex-wrap">
            <span>© {new Date().getFullYear()} {t('footer.rights')}</span>
            <span>{t('footer.icp')}</span>
          </div>

          <div className="flex items-center gap-4">
            {socialLinks.map((social) => (
              <a
                key={social.label}
                href={social.href}
                className="text-gray-500 hover:text-white transition-colors duration-300 p-2 hover:bg-white/5 rounded-full"
                aria-label={social.label}
              >
                <social.icon className="w-4 h-4" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
