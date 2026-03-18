import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

const RESOURCE_META = [
  {
    id: 1,
    type: "report",
    format: "PDF",
    size: "12.5 MB",
    pages: 86,
    date: "2025-11-20",
    views: "2.3w",
    cover: "https://picsum.photos/id/28/600/400",
  },
  {
    id: 2,
    type: "strategy",
    format: "PDF",
    size: "8.2 MB",
    pages: 45,
    date: "2025-11-18",
    views: "1.8w",
    cover: "https://picsum.photos/id/42/600/400",
  },
  {
    id: 3,
    type: "case",
    format: "PPT",
    size: "24.1 MB",
    pages: 32,
    date: "2025-11-15",
    views: "3.1w",
    cover: "https://picsum.photos/id/65/600/400",
  },
  {
    id: 4,
    type: "report",
    format: "PDF",
    size: "15.8 MB",
    pages: 120,
    date: "2025-11-10",
    views: "4.5w",
    cover: "https://picsum.photos/id/180/600/400",
  },
  {
    id: 5,
    type: "report",
    format: "PDF",
    size: "9.4 MB",
    pages: 68,
    date: "2025-11-05",
    views: "1.2w",
    cover: "https://picsum.photos/id/119/600/400",
  },
  {
    id: 6,
    type: "case",
    format: "PPT",
    size: "35.2 MB",
    pages: 56,
    date: "2025-10-28",
    views: "5.6w",
    cover: "https://picsum.photos/id/20/600/400",
  },
  {
    id: 7,
    type: "strategy",
    format: "PDF",
    size: "18.6 MB",
    pages: 92,
    date: "2025-10-20",
    views: "2.8w",
    cover: "https://picsum.photos/id/64/600/400",
  },
  {
    id: 8,
    type: "report",
    format: "PDF",
    size: "14.3 MB",
    pages: 150,
    date: "2025-10-15",
    views: "1.5w",
    cover: "https://picsum.photos/id/48/600/400",
  },
  {
    id: 9,
    type: "case",
    format: "PDF",
    size: "6.5 MB",
    pages: 40,
    date: "2025-10-08",
    views: "3.9w",
    cover: "https://picsum.photos/id/66/600/400",
  }
];

export function ResourceLibrary() {
  const { t, i18n } = useTranslation();
  const [activeFilter, setActiveFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const content = useMemo(
    () =>
      t('pages.resourceLibrary', { returnObjects: true }) as {
        heroTitle: string;
        heroDescription: string;
        searchPlaceholder: string;
        searchButton: string;
        hotLabel: string;
        resultLabelPrefix: string;
        resultLabelSuffix: string;
        sortLabel: string;
        sortOptions: string[];
        filterTitle: string;
        filterTypeLabel: string;
        filterYearLabel: string;
        filterFormatLabel: string;
        paginationEllipsis: string;
        emptyTitle: string;
        emptyDescription: string;
        footerTitle: string;
        footerDescription: string;
        footerButton: string;
        hotSearches: string[];
        filters: Array<{ id: string; label: string }>;
        years: string[];
        formats: string[];
        resources: Array<{
          id: number;
          title: string;
          typeLabel: string;
          desc: string;
          tags: string[];
        }>;
      },
    [i18n.resolvedLanguage, t],
  );

  const resources = RESOURCE_META.map((item) => {
    const localized = content.resources.find((resource) => resource.id === item.id);
    return {
      ...item,
      title: localized?.title ?? '',
      typeLabel: localized?.typeLabel ?? '',
      desc: localized?.desc ?? '',
      tags: localized?.tags ?? [],
    };
  });

  const filteredResources = resources.filter(resource => {
    const matchesFilter = activeFilter === 'all' || resource.type === activeFilter;
    const matchesSearch = resource.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          resource.desc.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
   
      <div className="font-sans text-[#1D2129] bg-gray-50 min-h-screen">
        <style>{`
          .content-auto { content-visibility: auto; }
          .scrollbar-hide::-webkit-scrollbar { display: none; }
          
          @keyframes slideUp {
            0% { transform: translateY(20px); opacity: 0; }
            100% { transform: translateY(0); opacity: 1; }
          }
          .animate-slide-up { animation: slideUp 0.6s ease-out forwards; }
          
          .hover-card-lift { transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1); }
          .hover-card-lift:hover { transform: translateY(-8px); box-shadow: 0 12px 24px rgba(0, 0, 0, 0.1); }
        `}</style>

        {/* Header Section */}
        <section className="relative bg-white pt-24 pb-12 md:pt-32 md:pb-16 overflow-hidden">
           <div className="absolute top-0 right-0 w-1/3 h-full bg-linear-to-l from-blue-50 to-transparent -z-10"></div>
           <div className="absolute -bottom-10 -left-10 w-64 h-64 bg-purple-50 rounded-full blur-3xl -z-10"></div>

           <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
             <h1 className="text-3xl md:text-5xl font-bold text-[#1D2129] mb-4 tracking-tight animate-slide-up">
               {content.heroTitle}
             </h1>
             <p className="text-gray-500 text-lg max-w-2xl mx-auto mb-10 animate-slide-up" style={{ animationDelay: '0.1s' }}>
               {content.heroDescription}
             </p>

             {/* Search Bar */}
             <div className="max-w-3xl mx-auto relative animate-slide-up" style={{ animationDelay: '0.2s' }}>
               <div className="relative group">
                 <div className="absolute -inset-1 bg-linear-to-r from-blue-600 to-cyan-500 rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
                 <div className="relative flex items-center bg-white rounded-xl shadow-lg">
                   <i className="fa fa-search text-gray-400 ml-6 text-lg"></i>
                   <input 
                     type="text" 
                     placeholder={content.searchPlaceholder}
                     className="w-full py-5 px-4 text-gray-700 rounded-xl focus:outline-none text-lg bg-transparent"
                     value={searchQuery}
                     onChange={(e) => setSearchQuery(e.target.value)}
                   />
                   <button className="hidden md:block bg-[#165DFF] text-white px-8 py-3 rounded-lg font-medium mr-2 hover:bg-blue-700 transition-colors shadow-md">
                     {content.searchButton}
                   </button>
                 </div>
               </div>
               <div className="flex justify-center gap-4 mt-4 text-sm text-gray-500">
                 <span>{content.hotLabel}</span>
                 {content.hotSearches.map((item) => (
                   <button key={item} className="hover:text-[#165DFF] transition-colors" onClick={() => setSearchQuery(item)}>
                     #{item}
                   </button>
                 ))}
               </div>
             </div>
           </div>
        </section>

        {/* Main Content */}
        <section className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex flex-col gap-8"> {/* 修改点：始终上下布局 */}
            
            {/* Top Filters Panel (Horizontal) */}
            <div className="w-full animate-slide-up" style={{ animationDelay: '0.3s' }}>
               <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
                 <div className="flex items-center justify-between mb-6">
                   <h3 className="font-bold text-lg text-[#1D2129] flex items-center">
                     <i className="fa fa-filter text-[#165DFF] mr-2"></i>
                     {content.filterTitle}
                   </h3>
                 </div>
                 
                 {/* Filter Row 1: Type */}
                 <div className="flex flex-col md:flex-row items-start md:items-center gap-4 mb-6">
                   <span className="text-sm font-semibold text-gray-500 whitespace-nowrap w-20">{content.filterTypeLabel}</span>
                   <div className="flex flex-wrap gap-2">
                     {content.filters.map(filter => (
                       <button
                         key={filter.id}
                         onClick={() => setActiveFilter(filter.id)}
                         className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                           activeFilter === filter.id 
                             ? 'bg-[#165DFF] text-white shadow-md shadow-blue-200' 
                             : 'bg-gray-100 text-gray-600 hover:bg-gray-200 hover:text-[#165DFF]'
                         }`}
                       >
                         {filter.label}
                       </button>
                     ))}
                   </div>
                 </div>
                 
                 <div className="h-px bg-gray-100 w-full my-4"></div>

                 {/* Filter Row 2: Year & Format */}
                 <div className="flex flex-col lg:flex-row gap-6 lg:gap-16">
                    <div className="flex flex-col md:flex-row items-start md:items-center gap-4">
                      <span className="text-sm font-semibold text-gray-500 whitespace-nowrap w-20">{content.filterYearLabel}</span>
                      <div className="flex flex-wrap gap-2">
                        {content.years.map((year) => (
                          <span key={year} className="px-3 py-1 bg-white border border-gray-200 text-gray-600 text-xs rounded-full hover:border-[#165DFF] hover:text-[#165DFF] cursor-pointer transition-colors">{year}</span>
                        ))}
                      </div>
                    </div>
                    <div className="flex flex-col md:flex-row items-start md:items-center gap-4">
                      <span className="text-sm font-semibold text-gray-500 whitespace-nowrap w-20">{content.filterFormatLabel}</span>
                      <div className="flex gap-4">
                        {content.formats.map((format) => (
                          <label key={format} className="flex items-center text-sm text-gray-600 cursor-pointer hover:text-[#165DFF] transition-colors">
                            <input type="checkbox" className="mr-2 rounded border-gray-300 text-[#165DFF] focus:ring-[#165DFF]" /> {format}
                          </label>
                        ))}
                      </div>
                    </div>
                 </div>
               </div>
            </div>

            {/* Resource Grid */}
            <div className="flex-1">
              <div className="flex items-center justify-between mb-6">
                <p className="text-gray-500 text-sm">
                  {content.resultLabelPrefix} <span className="font-bold text-[#1D2129]">{filteredResources.length}</span> {content.resultLabelSuffix}
                </p>
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <span>{content.sortLabel}</span>
                  <select className="bg-transparent border-none font-medium text-[#1D2129] focus:ring-0 cursor-pointer pr-8">
                    {content.sortOptions.map((option) => (
                      <option key={option}>{option}</option>
                    ))}
                  </select>
                </div>
              </div>

              {filteredResources.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"> {/* 调整为最多4列 */}
                  {filteredResources.map((resource, index) => (
                    <div 
                      key={resource.id} 
                      className="bg-white rounded-xl border border-gray-100 overflow-hidden hover-card-lift flex flex-col h-full group animate-slide-up"
                      style={{ animationDelay: `${index * 0.05}s` }}
                    >
                      {/* Card Cover */}
                      <div className="relative h-40 overflow-hidden bg-gray-200 group-hover:shadow-inner">
                        <img 
                          src={resource.cover} 
                          alt={resource.title} 
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" 
                        />
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300"></div>
                        <div className="absolute top-3 left-3">
                           <span className={`px-2 py-1 rounded text-xs font-medium bg-white/90 shadow-sm backdrop-blur-sm ${
                             resource.type === 'report' ? 'text-blue-600' : 
                             resource.type === 'strategy' ? 'text-purple-600' : 
                             'text-cyan-600'
                           }`}>
                             {resource.typeLabel}
                           </span>
                        </div>
                        <div className="absolute bottom-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                          <button className="w-8 h-8 rounded-full bg-white text-[#165DFF] shadow-lg flex items-center justify-center hover:bg-[#165DFF] hover:text-white transition-colors">
                            <i className="fa fa-download text-sm"></i>
                          </button>
                        </div>
                      </div>

                      {/* Card Content */}
                      <div className="p-5 flex flex-col flex-1">
                        <h3 className="font-bold text-[#1D2129] text-lg mb-2 line-clamp-2 leading-snug group-hover:text-[#165DFF] transition-colors">
                          {resource.title}
                        </h3>
                        <p className="text-gray-500 text-sm mb-4 line-clamp-2 flex-1">
                          {resource.desc}
                        </p>
                        
                        {/* Tags */}
                        <div className="flex flex-wrap gap-2 mb-4">
                          {resource.tags.map(tag => (
                            <span key={tag} className="px-2 py-0.5 bg-gray-100 text-gray-500 text-xs rounded text-nowrap">
                              #{tag}
                            </span>
                          ))}
                        </div>

                        {/* Meta Info */}
                        <div className="flex items-center justify-between text-xs text-gray-400 border-t border-gray-50 pt-3 mt-auto">
                          <div className="flex items-center gap-3">
                            <span className="flex items-center" title="格式">
                              <i className={`fa ${resource.format === 'PDF' ? 'fa-file-pdf-o text-red-400' : 'fa-file-powerpoint-o text-orange-400'} mr-1`}></i> 
                              {resource.format}
                            </span>
                            <span title="页数">{resource.pages}页</span>
                            <span title="大小">{resource.size}</span>
                          </div>
                          <span className="flex items-center">
                            <i className="fa fa-eye mr-1"></i> {resource.views}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                  <div className="text-center py-20 bg-white rounded-xl border border-gray-100 border-dashed">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-400">
                    <i className="fa fa-search text-2xl"></i>
                  </div>
                  <h3 className="text-lg font-medium text-gray-900">{content.emptyTitle}</h3>
                  <p className="text-gray-500 mt-2">{content.emptyDescription}</p>
                </div>
              )}

              {/* Pagination */}
              {filteredResources.length > 0 && (
                <div className="mt-12 flex justify-center">
                   <nav className="flex items-center gap-2">
                     <button className="w-10 h-10 rounded-lg border border-gray-200 flex items-center justify-center text-gray-500 hover:border-[#165DFF] hover:text-[#165DFF] transition-colors disabled:opacity-50">
                       <i className="fa fa-angle-left"></i>
                     </button>
                     <button className="w-10 h-10 rounded-lg bg-[#165DFF] text-white font-medium flex items-center justify-center shadow-md shadow-blue-200">1</button>
                     <button className="w-10 h-10 rounded-lg border border-gray-200 flex items-center justify-center text-gray-600 hover:border-[#165DFF] hover:text-[#165DFF] transition-colors">2</button>
                     <button className="w-10 h-10 rounded-lg border border-gray-200 flex items-center justify-center text-gray-600 hover:border-[#165DFF] hover:text-[#165DFF] transition-colors">3</button>
                     <span className="text-gray-400 px-2">{content.paginationEllipsis}</span>
                     <button className="w-10 h-10 rounded-lg border border-gray-200 flex items-center justify-center text-gray-600 hover:border-[#165DFF] hover:text-[#165DFF] transition-colors">12</button>
                     <button className="w-10 h-10 rounded-lg border border-gray-200 flex items-center justify-center text-gray-500 hover:border-[#165DFF] hover:text-[#165DFF] transition-colors">
                       <i className="fa fa-angle-right"></i>
                     </button>
                   </nav>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Quick Access / Footer CTA */}
        <section className="bg-[#165DFF] text-white py-16 mt-12">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-3xl font-bold mb-6">{content.footerTitle}</h2>
            <p className="text-white/80 mb-8 text-lg">
              {content.footerDescription}
            </p>
            <button className="bg-white text-[#165DFF] px-8 py-3 rounded-lg font-bold shadow-lg hover:bg-gray-50 transition-colors">
              <i className="fa fa-magic mr-2"></i> {content.footerButton}
            </button>
          </div>
        </section>
      </div>
    
  );
}
