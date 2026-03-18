import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { TrendingUp, Users, Award, BookOpen, ArrowUpRight, ArrowDownRight, GraduationCap, Building2 } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

type IconKey = 'bookOpen' | 'award' | 'users' | 'building2';

type StatCard = {
  label: string;
  value: string;
  change: string;
  isUp: boolean;
  icon: IconKey;
  bgGradient: string;
  iconColor: string;
  borderColor: string;
};

type MonthlyDataItem = {
  month: string;
  value: number;
  target: number;
};

type CourseDataItem = {
  name: string;
  value: number;
  color: string;
  lightColor: string;
};

type TrainingDataOverviewContent = {
  title: string;
  lastUpdatedLabel: string;
  lastUpdatedAt: string;
  statsCards: StatCard[];
  monthlyGrowth: {
    title: string;
    description: string;
    annualGrowthLabel: string;
    averageMonthlyLabel: string;
    tooltipLabel: string;
    tooltipSuffix: string;
    data: MonthlyDataItem[];
  };
  courseDistribution: {
    title: string;
    description: string;
    centerLabel: string;
    tooltipSuffix: string;
    data: CourseDataItem[];
  };
};

const iconMap: Record<IconKey, LucideIcon> = {
  bookOpen: BookOpen,
  award: Award,
  users: Users,
  building2: Building2,
};

type CustomTooltipProps = {
  active?: boolean;
  payload?: Array<{
    color?: string;
    value?: number | string;
    name?: string;
  }>;
  label?: string;
  seriesLabel?: string;
  valueSuffix?: string;
};

export default function TrainingDataOverview() {
  const { t, i18n } = useTranslation();
  const content = useMemo(
    () =>
      t('pages.trainingDataOverview', {
        returnObjects: true,
      }) as TrainingDataOverviewContent,
    [i18n.resolvedLanguage, t],
  );

  const statsCards = content.statsCards;
  const monthlyData = content.monthlyGrowth.data;
  const courseData = content.courseDistribution.data;

  // 计算增长趋势
  const totalGrowth = ((monthlyData[11].value - monthlyData[0].value) / monthlyData[0].value * 100).toFixed(1);
  const avgMonthly = Math.round(monthlyData.reduce((sum, item) => sum + item.value, 0) / monthlyData.length);

  // 自定义Tooltip样式
  const CustomTooltip = ({ active, payload, label, seriesLabel, valueSuffix = '' }: CustomTooltipProps) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 rounded-lg shadow-lg border border-gray-100">
          <p className="text-sm font-medium text-gray-700 mb-1">{label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} className="text-sm" style={{ color: entry.color }}>
              {`${seriesLabel || entry.name || ''}: ${entry.value}${valueSuffix}`}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="w-full bg-gradient-to-br from-gray-50 to-blue-50/30 min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* 页面标题 */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-white rounded-lg shadow-sm">
              <GraduationCap className="w-6 h-6 text-blue-500" />
            </div>
            <div>
              <h1 className="text-gray-900 mb-1" style={{ fontSize: '28px', fontWeight: '600' }}>
                {content.title}
              </h1>
              <p className="text-gray-500" style={{ fontSize: '14px' }}>
                {content.lastUpdatedLabel} · {content.lastUpdatedAt}
              </p>
            </div>
          </div>
        </div>

        {/* 顶部统计卡片 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          {statsCards.map((stat, index) => {
            const IconComponent = iconMap[stat.icon];
            return (
              <div 
                key={index} 
                className={`bg-gradient-to-br ${stat.bgGradient} rounded-2xl p-6 border ${stat.borderColor} hover:shadow-lg transition-all duration-300 hover:-translate-y-1 relative overflow-hidden`}
              >
                {/* 装饰性背景元素 */}
                <div className="absolute top-0 right-0 w-24 h-24 opacity-10">
                  <div className={`w-full h-full rounded-full ${stat.iconColor.replace('text-', 'bg-')} blur-2xl`}></div>
                </div>
                
                <div className="relative z-10">
                  <div className="flex items-start justify-between mb-4">
                    <div className={`p-2.5 rounded-xl bg-white/60 backdrop-blur-sm ${stat.iconColor}`}>
                      <IconComponent className="w-5 h-5" />
                    </div>
                    <div className={`flex items-center gap-1 px-2.5 py-1 rounded-full ${stat.isUp ? 'bg-emerald-100/80' : 'bg-rose-100/80'} backdrop-blur-sm`}>
                      {stat.isUp ? (
                        <ArrowUpRight className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <ArrowDownRight className="w-3.5 h-3.5 text-rose-600" />
                      )}
                      <span className={`${stat.isUp ? 'text-emerald-700' : 'text-rose-700'}`} style={{ fontSize: '11px', fontWeight: '600' }}>
                        {stat.change}
                      </span>
                    </div>
                  </div>
                  <p className="text-gray-600 text-sm mb-2 font-medium">{stat.label}</p>
                  <p className="text-gray-900" style={{ fontSize: '36px', fontWeight: '700', letterSpacing: '-1.5px' }}>
                    {stat.value}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* 主要内容区域 */}
        <div className="grid lg:grid-cols-3 gap-6 mb-6">
          {/* 左侧：月度学员增长 */}
          <div className="lg:col-span-2 bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
            <div className="mb-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <TrendingUp className="w-5 h-5 text-blue-500" />
                    <h2 className="text-gray-900" style={{ fontSize: '18px', fontWeight: '600' }}>
                      {content.monthlyGrowth.title}
                    </h2>
                  </div>
                  <p className="text-gray-500 ml-7" style={{ fontSize: '13px' }}>
                    {content.monthlyGrowth.description}
                  </p>
                </div>
                <div className="flex items-center gap-4 text-right">
                  <div>
                    <p className="text-xs text-gray-500 mb-1">{content.monthlyGrowth.annualGrowthLabel}</p>
                    <p className="text-lg font-bold text-emerald-600">+{totalGrowth}%</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 mb-1">{content.monthlyGrowth.averageMonthlyLabel}</p>
                    <p className="text-lg font-bold text-blue-600">{avgMonthly.toLocaleString()}</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyData} margin={{ top: 10, right: 10, left: -10, bottom: 5 }}>
                  <defs>
                    <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#7dd3fc" stopOpacity={0.9} />
                      <stop offset="100%" stopColor="#38bdf8" stopOpacity={0.7} />
                    </linearGradient>
                    <linearGradient id="targetLine" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#94a3b8" stopOpacity={0.3} />
                      <stop offset="100%" stopColor="#94a3b8" stopOpacity={0.1} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} strokeOpacity={0.3} />
                  <XAxis 
                    dataKey="month" 
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#6b7280', fontSize: 12, fontWeight: 500 }}
                    interval={0}
                  />
                  <YAxis 
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#6b7280', fontSize: 12 }}
                  />
                  <Tooltip
                    content={
                      <CustomTooltip
                        seriesLabel={content.monthlyGrowth.tooltipLabel}
                        valueSuffix={content.monthlyGrowth.tooltipSuffix}
                      />
                    }
                    cursor={{ fill: 'rgba(125, 211, 252, 0.1)' }}
                  />
                  <Bar 
                    dataKey="value" 
                    fill="url(#barGradient)"
                    radius={[8, 8, 0, 0]}
                    maxBarSize={50}
                    animationDuration={1500}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* 右侧：课程分布 */}
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
            <div className="mb-6">
              <div className="flex items-center gap-2 mb-2">
                <BookOpen className="w-5 h-5 text-cyan-500" />
                <h2 className="text-gray-900" style={{ fontSize: '18px', fontWeight: '600' }}>
                  {content.courseDistribution.title}
                </h2>
              </div>
              <p className="text-gray-500 ml-7" style={{ fontSize: '13px' }}>
                {content.courseDistribution.description}
              </p>
            </div>
            <div className="h-56 mb-6 flex items-center justify-center relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <defs>
                    {courseData.map((entry, index) => (
                      <linearGradient key={`gradient-${index}`} id={`gradient-${index}`} x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor={entry.color} stopOpacity={0.9} />
                        <stop offset="100%" stopColor={entry.lightColor} stopOpacity={0.7} />
                      </linearGradient>
                    ))}
                  </defs>
                  <Pie
                    data={courseData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={90}
                    paddingAngle={3}
                    dataKey="value"
                    animationDuration={1500}
                  >
                    {courseData.map((entry, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={`url(#gradient-${index})`}
                        stroke="#fff"
                        strokeWidth={2}
                      />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip valueSuffix={content.courseDistribution.tooltipSuffix} />} />
                </PieChart>
              </ResponsiveContainer>
              {/* 中心显示总数 */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="text-center">
                  <p className="text-2xl font-bold text-gray-900">{courseData.reduce((sum, item) => sum + item.value, 0)}%</p>
                  <p className="text-xs text-gray-500 mt-1">{content.courseDistribution.centerLabel}</p>
                </div>
              </div>
            </div>
            <div className="space-y-2.5">
              {courseData.map((item, index) => {
                const maxValue = Math.max(...courseData.map(d => d.value));
                const widthPercent = (item.value / maxValue) * 100;
                return (
                  <div key={index} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <div 
                          className="w-3 h-3 rounded-full shadow-sm" 
                          style={{ 
                            background: `linear-gradient(135deg, ${item.color}, ${item.lightColor})`,
                            boxShadow: `0 1px 3px ${item.color}50`
                          }}
                        ></div>
                        <span className="text-gray-700 font-medium">{item.name}</span>
                      </div>
                      <span className="text-gray-900 font-semibold">{item.value}%</span>
                    </div>
                    <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div 
                        className="h-full rounded-full transition-all duration-500"
                        style={{ 
                          width: `${widthPercent}%`,
                          background: `linear-gradient(90deg, ${item.color}, ${item.lightColor})`
                        }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

