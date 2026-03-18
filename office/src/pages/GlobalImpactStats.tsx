import { motion } from 'framer-motion';
import { GraduationCap, MapPin, Briefcase, TrendingUp, type LucideIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

type StatVariant = 'coverage' | 'partners' | 'institutions' | 'career';

type ImpactStat = {
  icon: LucideIcon;
  value: string;
  label: string;
  variant: StatVariant;
};

const statIcons = [MapPin, Briefcase, GraduationCap, TrendingUp] as const;
const statVariants: StatVariant[] = ['coverage', 'partners', 'institutions', 'career'];

const WorldMap = () => (
  <svg viewBox="0 0 1000 450" className="w-full h-full opacity-40 absolute inset-0 pointer-events-none" style={{ color: '#060d3d' }}>
    <defs>
      <pattern id="dot-pattern" x="0" y="0" width="6" height="6" patternUnits="userSpaceOnUse">
        <circle cx="2" cy="2" r="1.2" fill="currentColor" className="opacity-50" />
      </pattern>
      <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation="2" result="blur" />
        <feComposite in="SourceGraphic" in2="blur" operator="over" />
      </filter>
      <mask id="map-mask">
        <g fill="white">
            {/* North America */}
            <path d="M160,70 L220,60 L300,50 L350,80 L380,120 L350,150 L320,140 L280,180 L260,170 L250,210 L220,210 L180,160 L140,140 L100,100 L120,80 L160,70 Z" />
            <path d="M150,60 L100,60 L80,80 L100,90 Z" /> {/* Alaska */}
            <path d="M280,50 L330,40 L340,70 L290,80 Z" /> {/* Arctic Islands */}
            
            {/* South America */}
            <path d="M260,220 L310,220 L350,260 L330,320 L300,400 L280,430 L270,400 L250,300 L240,260 L260,220 Z" />
            
            {/* Europe */}
            <path d="M420,130 L450,100 L480,80 L510,70 L530,80 L520,130 L490,140 L470,150 L450,140 L440,150 L420,145 Z" />
            <path d="M410,100 L430,90 L420,120 Z" /> {/* UK/Ireland approx */}
            
            {/* Africa */}
            <path d="M440,160 L480,160 L520,170 L550,190 L560,230 L540,280 L520,340 L490,350 L470,300 L440,250 L420,200 L440,160 Z" />
            <path d="M570,290 L580,320 L560,310 Z" /> {/* Madagascar */}

            {/* Asia */}
            <path d="M530,80 L600,70 L700,70 L800,80 L880,80 L920,100 L900,140 L850,160 L820,220 L780,240 L750,200 L720,220 L680,200 L650,210 L620,180 L580,170 L550,150 L530,80 Z" />
            <path d="M880,120 L900,120 L890,150 Z" /> {/* Japan */}
            <path d="M760,250 L800,250 L820,280 L780,280 Z" /> {/* Indonesia approx */}
            <path d="M820,290 L850,290 L840,310 Z" /> {/* PNG approx */}

            {/* Australia */}
            <path d="M780,330 L860,320 L880,360 L850,400 L800,400 L780,360 L780,330 Z" />
            <path d="M890,400 L910,410 L900,420 Z" /> {/* NZ */}

            {/* Greenland */}
            <path d="M320,60 L380,50 L400,70 L370,100 L340,90 Z" />
        </g>
      </mask>
    </defs>
    
    {/* Background subtle grid */}
    <path d="M0,100 L1000,100 M0,200 L1000,200 M0,300 L1000,300 M0,400 L1000,400" stroke="currentColor" strokeWidth="0.5" opacity="0.15" />
    <path d="M200,0 L200,500 M400,0 L400,500 M600,0 L600,500 M800,0 L800,500" stroke="currentColor" strokeWidth="0.5" opacity="0.15" />

    {/* The Map Dots */}
    <rect width="100%" height="100%" fill="url(#dot-pattern)" mask="url(#map-mask)" filter="url(#glow)" />
    
    {/* Connecting Lines (Flight paths style) */}
    <path d="M220,150 Q400,50 480,120" fill="none" stroke="url(#line-gradient-1)" strokeWidth="1.5" strokeDasharray="4 4" className="opacity-50">
        <animate attributeName="stroke-dashoffset" from="100" to="0" dur="3s" repeatCount="indefinite" />
    </path>
     <path d="M480,120 Q600,200 780,220" fill="none" stroke="url(#line-gradient-1)" strokeWidth="1.5" strokeDasharray="4 4" className="opacity-50">
        <animate attributeName="stroke-dashoffset" from="100" to="0" dur="4s" repeatCount="indefinite" />
    </path>

    <defs>
        <linearGradient id="line-gradient-1" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="transparent" />
            <stop offset="50%" stopColor="#060d3d" />
            <stop offset="100%" stopColor="transparent" />
        </linearGradient>
    </defs>
    
    {/* Markers */}
    <circle cx="220" cy="150" r="4" fill="#060d3d" className="animate-pulse" style={{ filter: 'drop-shadow(0 0 8px rgba(6, 13, 61, 0.3))' }}> {/* NA */}
       <animate attributeName="r" values="4;8;4" dur="2s" repeatCount="indefinite" />
       <animate attributeName="opacity" values="1;0.5;1" dur="2s" repeatCount="indefinite" />
    </circle>
    <circle cx="480" cy="120" r="4" fill="#060d3d" className="animate-pulse"> {/* Europe */}
        <animate attributeName="r" values="4;8;4" dur="2.5s" repeatCount="indefinite" />
    </circle>
     <circle cx="780" cy="220" r="4" fill="#060d3d" className="animate-pulse"> {/* Asia */}
        <animate attributeName="r" values="4;8;4" dur="1.8s" repeatCount="indefinite" />
    </circle>
    <circle cx="520" cy="280" r="4" fill="#060d3d" className="animate-pulse"> {/* Africa */}
        <animate attributeName="r" values="4;8;4" dur="3s" repeatCount="indefinite" />
    </circle>
     <circle cx="290" cy="300" r="4" fill="#060d3d" className="animate-pulse"> {/* SA */}
        <animate attributeName="r" values="4;8;4" dur="2.2s" repeatCount="indefinite" />
    </circle>
     <circle cx="820" cy="350" r="4" fill="#060d3d" className="animate-pulse"> {/* Aus */}
        <animate attributeName="r" values="4;8;4" dur="2.7s" repeatCount="indefinite" />
    </circle>
  </svg>
);

export function GlobalImpactStats() {
  const { t } = useTranslation();
  const stats = t('home.globalImpact.stats', { returnObjects: true }) as Array<{
    value: string;
    label: string;
  }>;
  const normalizedStats: ImpactStat[] = stats.map((item, index) => ({
    icon: statIcons[index] ?? MapPin,
    value: item.value,
    label: item.label,
    variant: statVariants[index] ?? 'coverage',
  }));

  return (
    <section id="global-impact" className="relative bg-linear-to-b from-blue-50 via-white to-gray-50 py-20 overflow-hidden min-h-[600px] flex flex-col justify-center">
        {/* Background Map */}
        <div className="absolute inset-0 flex items-center justify-center z-0">
           <WorldMap />
        </div>

        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
             <motion.h2 
                initial={{ opacity: 0, y: -20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="text-3xl font-bold text-gray-900 mb-16 tracking-wide"
             >
                {t('home.globalImpact.title')}
             </motion.h2>

             <div className="grid gap-8 grid-cols-2 lg:grid-cols-4">
                {normalizedStats.map((item, index) => (
                  <motion.div
                    key={item.label}
                    initial={{ opacity: 0, scale: 0.9 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1, duration: 0.5 }}
                    className="flex flex-col items-center justify-center p-4"
                  >
                    <p className="text-5xl md:text-6xl font-bold mb-4">
                        {/* Gradient text effect */}
                        <span style={{ color: '#060d3d' }}>
                            {item.value}
                        </span>
                    </p>
                    <p className="text-base text-gray-700 font-semibold tracking-wider">
                      {item.label}
                    </p>
                  </motion.div>
                ))}
             </div>
             
             {/* Decorative decorative bottom grid/glow if needed */}
             <div className="absolute bottom-0 left-0 right-0 h-32 bg-linear-to-t from-gray-50 to-transparent pointer-events-none"></div>
        </div>
    </section>
  );
}


