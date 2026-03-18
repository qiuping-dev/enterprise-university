import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export function InnovationCases() {
  const { t, i18n } = useTranslation();
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState<number[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const content = useMemo(
    () =>
      t('pages.innovationCases', { returnObjects: true }) as {
        navBack: string;
        navTitle: string;
        heroTitlePrefix: string;
        heroTitleHighlight: string;
        heroTitleSuffix: string;
        heroDescription: string;
        searchPlaceholder: string;
        searchButton: string;
        searching: string;
        hotLabel: string;
        detailButton: string;
        views: string;
        emptyEmoji: string;
        emptyTitle: string;
        emptyDescription: string;
        hotTags: string[];
        cases: Array<{
          id: number;
          title: string;
          category: string;
          desc: string;
        }>;
      },
    [i18n.resolvedLanguage, t],
  );

  const imageIds = [20, 24, 36, 48, 56, 64];
  const cases = content.cases.map((item, index) => ({
    ...item,
    imageId: imageIds[index] ?? imageIds[0],
  }));

  const handleSearch = (value = searchTerm) => {
    const query = value.trim().toLowerCase();
    if (!query) {
      setHasSearched(false);
      setSearchResults([]);
      return;
    }

    setIsSearching(true);
    setHasSearched(true);

    setTimeout(() => {
      const results = cases
        .filter(
          (item) =>
            item.title.toLowerCase().includes(query) ||
            item.category.toLowerCase().includes(query) ||
            item.desc.toLowerCase().includes(query),
        )
        .map((item) => item.id);
      setIsSearching(false);
      setSearchResults(results);
    }, 800);
  };

  const displayCases = hasSearched
    ? cases.filter((item) => searchResults.includes(item.id))
    : cases;

  return (
    <div className="font-sans text-gray-900 antialiased min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-100 px-6 py-4">
        <div className="container mx-auto flex justify-between items-center">
          <Link to="/ai-library" className="text-gray-500 hover:text-amber-600 flex items-center transition-colors">
            <i className="fa fa-arrow-left mr-2"></i> {content.navBack}
          </Link>
          <div className="font-bold text-xl text-gray-800">{content.navTitle}</div>
          <div className="w-24"></div>
        </div>
      </nav>

      <section className="relative py-20 bg-white overflow-hidden">
         <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5"></div>
        <div className="container mx-auto px-4 relative z-10 text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
            {content.heroTitlePrefix}
            <span className="text-amber-500">{content.heroTitleHighlight}</span>
            {content.heroTitleSuffix}
          </h1>
          <p className="text-xl text-gray-500 mb-10 max-w-2xl mx-auto">
            {content.heroDescription}
          </p>
          
          <div className="max-w-2xl mx-auto bg-white p-2 rounded-full shadow-lg border border-gray-200 flex transition-shadow focus-within:shadow-xl">
             <input 
               type="text" 
               value={searchTerm}
               onChange={(e) => setSearchTerm(e.target.value)}
               onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
               placeholder={content.searchPlaceholder}
               className="grow px-6 py-3 rounded-l-full focus:outline-none text-gray-700"
             />
             <button 
               onClick={() => handleSearch()}
               disabled={isSearching}
               className="bg-amber-500 text-white px-8 py-3 rounded-full font-medium hover:bg-amber-600 transition-all active:transform active:scale-95 flex items-center"
             >
               {isSearching ? <i className="fa fa-spinner fa-spin"></i> : content.searchButton}
             </button>
          </div>
          <div className="flex justify-center gap-4 mt-6 text-sm text-gray-500">
            <span className="hidden sm:inline">{content.hotLabel}</span>
            {content.hotTags.map((tag) => (
              <button 
                key={tag}
                onClick={() => {
                  setSearchTerm(tag);
                  handleSearch(tag);
                }}
                className="cursor-pointer hover:text-amber-500 bg-white px-3 py-1 rounded-full shadow-sm hover:shadow transition-all"
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="py-12">
        <div className="container mx-auto px-4">
          {isSearching ? (
             <div className="flex justify-center py-20">
               <div className="animate-pulse flex flex-col items-center">
                 <div className="h-12 w-12 bg-amber-100 rounded-full mb-4"></div>
                 <div className="h-4 w-48 bg-gray-200 rounded" aria-label={content.searching}></div>
               </div>
             </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 animate-fade-in">
               {displayCases.map((item) => (
                 <div key={item.id} className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 flex flex-col h-full">
                   <div className="h-56 bg-gray-200 relative overflow-hidden">
                     <img src={`https://picsum.photos/id/${item.imageId}/600/400`} alt={item.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                     <div className="absolute top-4 left-4 bg-white/90 backdrop-blur px-3 py-1 rounded-full text-xs font-bold text-amber-600 shadow-sm">
                       {item.category}
                     </div>
                     <div className="absolute inset-0 bg-linear-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center pb-6">
                        <button className="bg-white text-gray-900 px-6 py-2 rounded-full text-sm font-bold transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                          {content.detailButton}
                        </button>
                     </div>
                   </div>
                   <div className="p-6 grow flex flex-col">
                     <h3 className="text-lg font-bold mb-3 group-hover:text-amber-600 transition-colors line-clamp-2">{item.title}</h3>
                     <p className="text-gray-500 text-sm mb-4 line-clamp-3 grow leading-relaxed">{item.desc}</p>
                     <div className="flex items-center justify-between pt-4 border-t border-gray-100 mt-auto">
                       <div className="flex items-center space-x-1">
                         <i className="fa fa-star text-yellow-400 text-xs"></i>
                         <i className="fa fa-star text-yellow-400 text-xs"></i>
                         <i className="fa fa-star text-yellow-400 text-xs"></i>
                         <i className="fa fa-star text-yellow-400 text-xs"></i>
                         <i className="fa fa-star text-yellow-400 text-xs"></i>
                       </div>
                       <span className="text-xs text-gray-400">{content.views}</span>
                     </div>
                   </div>
                 </div>
               ))}
            </div>
          )}
          
          {!isSearching && displayCases.length === 0 && hasSearched && (
            <div className="text-center py-20">
              <div className="text-6xl mb-4">{content.emptyEmoji}</div>
              <h3 className="text-xl font-bold text-gray-700 mb-2">{content.emptyTitle}</h3>
              <p className="text-gray-500">{content.emptyDescription}</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
