import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import xqVideo from '../assets/images/xq.mp4';
import wcuLogo from '../assets/images/logo.svg';

export function WcuIntro() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <section
      id="wcu-intro"
      className="bg-slate-50/60 py-16 lg:py-24"
      aria-label={t('home.wcuIntro.ariaLabel')}
    >
      <div className="container mx-auto grid gap-10 px-4 lg:grid-cols-2 lg:items-center lg:px-8">
        <div className="space-y-6">
          <div className="flex items-center">
            <img
              src={wcuLogo}
              alt="WCU Logo"
              className="h-16 w-auto"
              loading="lazy"
            />
          </div>
          <div className="space-y-4">
           
            <h2 className="text-3xl font-bold text-slate-900 sm:text-4xl">
              {t('home.wcuIntro.title')}
            </h2>
            <p className="text-base leading-relaxed text-slate-600 lg:text-lg text-justify">
              {t('home.wcuIntro.paragraph1')}
            </p>
            <p className="text-base leading-relaxed text-slate-600 lg:text-lg mt-4 text-justify">
              {t('home.wcuIntro.paragraph2')}
            </p>
          </div>
          <div className="flex flex-wrap gap-4">
            <button
              type="button"
              className="inline-flex items-center justify-center rounded-full bg-[#060d3d] px-8 py-3 text-base font-semibold text-white shadow-lg shadow-red-200 transition hover:bg-[#b80000] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#d90000]"
              onClick={() => navigate('/contact')}
            >
              {t('home.wcuIntro.ctaJoin')}
            </button>
            <button
              type="button"
              className="inline-flex items-center justify-center rounded-full border border-slate-200 px-8 py-3 text-base font-semibold text-slate-900 transition hover:border-slate-300 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
               onClick={() => navigate('/about')}
            >
              {t('home.wcuIntro.ctaLearn')}
            </button>
          </div>
        </div>
        <div className="relative">
          <div className="absolute -left-6 -top-8 hidden h-32 w-32 rounded-full bg-linear-to-br from-indigo-100 to-purple-100 lg:block" />
          <div className="absolute -bottom-10 -right-8 hidden h-32 w-32 rounded-full bg-linear-to-br from-pink-100 to-orange-100 lg:block" />
          <div className="relative overflow-hidden rounded-3xl border border-white/70 bg-slate-900 shadow-[0_25px_80px_-40px_rgba(15,23,42,0.6)]">
            <video
              src={xqVideo}
              controls
              preload="metadata"
              className="h-full w-full object-cover"
              playsInline
              aria-label={t('home.wcuIntro.videoLabel')}
            />
          </div>
        </div>
      </div>
    </section>
  );
}

