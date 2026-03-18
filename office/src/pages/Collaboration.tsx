import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useState } from 'react';
import { Link } from 'react-router-dom';

export function Collaboration() {
  const { t, i18n } = useTranslation();
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState<'scholar' | 'enterprise'>('scholar');

  const content = useMemo(
    () =>
      t('pages.collaboration', {
        returnObjects: true,
      }) as {
        nav: {
          backToAiLibrary: string;
          title: string;
        };
        hero: {
          title: string;
          titleHighlight: string;
          titleSuffix: string;
          description: string;
          buttons: {
            scholar: string;
            enterprise: string;
          };
        };
        marketplace: {
          title: string;
          items: Array<{
            tag: string;
            title: string;
            org: string;
            date: string;
            views: number;
          }>;
          viewDetails: string;
          views: string;
        };
        events: {
          title: string;
          items: Array<{
            month: string;
            day: string;
            title: string;
            location: string;
          }>;
          viewAll: string;
        };
        modal: {
          titles: {
            scholar: string;
            enterprise: string;
          };
          descriptions: {
            scholar: string;
            enterprise: string;
          };
          form: {
            name: string;
            namePlaceholder: string;
            contact: string;
            contactPlaceholder: string;
            description: string;
            descriptionPlaceholder: string;
            submit: string;
          };
          success: string;
        };
      },
    [i18n.resolvedLanguage, t],
  );

  const openModal = (type: 'scholar' | 'enterprise') => {
    setModalType(type);
    setShowModal(true);
  };

  return (
    <div className="font-sans text-gray-900 antialiased min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-100 px-6 py-4">
        <div className="container mx-auto flex justify-between items-center">
          <Link to="/ai-library" className="text-gray-500 hover:text-rose-600 flex items-center transition-colors">
            <i className="fa fa-arrow-left mr-2"></i> {content.nav.backToAiLibrary}
          </Link>
          <div className="font-bold text-xl text-gray-800">{content.nav.title}</div>
          <div className="w-24"></div>
        </div>
      </nav>

      <section className="relative py-20 bg-white overflow-hidden">
         <div className="absolute right-0 top-0 w-1/3 h-full bg-rose-50 skew-x-12 origin-bottom"></div>
         <div className="container mx-auto px-4 relative z-10">
           <div className="text-center max-w-3xl mx-auto">
             <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
               {content.hero.title}<span className="text-rose-600">{content.hero.titleHighlight}</span>{content.hero.titleSuffix}
             </h1>
             <p className="text-xl text-gray-500 mb-10">
               {content.hero.description}
             </p>
             <div className="flex flex-col sm:flex-row justify-center gap-6">
               <button 
                 onClick={() => openModal('scholar')}
                 className="bg-rose-600 text-white px-8 py-3 rounded-full font-medium shadow-lg hover:bg-rose-700 transition-all flex items-center justify-center"
               >
                 <i className="fa fa-graduation-cap mr-2"></i> {content.hero.buttons.scholar}
               </button>
               <button 
                 onClick={() => openModal('enterprise')}
                 className="bg-white text-rose-600 border border-rose-200 px-8 py-3 rounded-full font-medium hover:bg-rose-50 transition-all flex items-center justify-center"
               >
                 <i className="fa fa-building-o mr-2"></i> {content.hero.buttons.enterprise}
               </button>
             </div>
           </div>
         </div>
      </section>

      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row gap-8">
            {/* 左侧：最新需求 */}
            <div className="md:w-2/3 space-y-6">
              <h3 className="text-2xl font-bold mb-6 flex items-center">
                <i className="fa fa-list-ul mr-3 text-rose-600"></i> {content.marketplace.title}
              </h3>
              {content.marketplace.items.map((item, i) => (
                <div key={i} className="bg-white p-6 rounded-xl shadow-sm hover:shadow-md transition-shadow border border-gray-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div className="flex-grow">
                    <div className="flex items-center gap-3 mb-2">
                      <span className={`text-xs px-2 py-1 rounded ${item.tag === '企业需求' ? 'bg-rose-100 text-rose-600' : 'bg-blue-100 text-blue-600'}`}>{item.tag}</span>
                      <span className="text-gray-400 text-xs">{item.date}</span>
                    </div>
                    <h4 className="text-lg font-bold text-gray-900 hover:text-rose-600 cursor-pointer transition-colors">{item.title}</h4>
                    <p className="text-sm text-gray-500 mt-1 flex items-center">
                      <i className="fa fa-building-o mr-1"></i> {item.org}
                      <span className="mx-2 text-gray-300">|</span>
                      <i className="fa fa-eye mr-1"></i> {item.views} {content.marketplace.views}
                    </p>
                  </div>
                  <button className="w-full sm:w-auto px-6 py-2 border border-gray-200 rounded-lg text-sm font-medium hover:bg-gray-50 text-gray-600 transition-colors whitespace-nowrap">
                    {content.marketplace.viewDetails}
                  </button>
                </div>
              ))}
            </div>

            {/* 右侧：活动预告 */}
            <div className="md:w-1/3">
              <div className="bg-white p-6 rounded-2xl shadow-lg border border-rose-100 sticky top-8">
                <h3 className="text-xl font-bold mb-6 border-b border-gray-100 pb-4">{content.events.title}</h3>
                <div className="space-y-6">
                  {content.events.items.map((event, idx) => (
                    <div key={idx} className="flex gap-4 group cursor-pointer">
                      <div className="w-16 bg-rose-50 rounded-lg flex flex-col items-center justify-center text-rose-600 p-2 flex-shrink-0 group-hover:bg-rose-100 transition-colors">
                        <span className="text-xs font-bold">{event.month}</span>
                        <span className="text-xl font-bold">{event.day}</span>
                      </div>
                      <div>
                        <h4 className="font-bold text-sm mb-1 group-hover:text-rose-600 transition-colors">{event.title}</h4>
                        <p className="text-xs text-gray-500"><i className="fa fa-map-marker mr-1"></i> {event.location}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <button className="w-full mt-8 py-3 bg-gray-50 text-gray-600 rounded-lg font-medium hover:bg-gray-100 transition-colors text-sm">
                  {content.events.viewAll}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 模拟弹窗 */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full shadow-2xl animate-slide-up relative">
            <button 
              onClick={() => setShowModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
            >
              <i className="fa fa-times text-xl"></i>
            </button>
            
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">
                <i className={`fa ${modalType === 'scholar' ? 'fa-graduation-cap' : 'fa-building'}`}></i>
              </div>
              <h3 className="text-xl font-bold text-gray-800">
                {modalType === 'scholar' ? content.modal.titles.scholar : content.modal.titles.enterprise}
              </h3>
              <p className="text-gray-500 text-sm mt-2">
                {modalType === 'scholar' ? content.modal.descriptions.scholar : content.modal.descriptions.enterprise}
              </p>
            </div>
            
            <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); setShowModal(false); alert(content.modal.success); }}>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{content.modal.form.name}</label>
                <input type="text" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-transparent outline-none" placeholder={content.modal.form.namePlaceholder} required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{content.modal.form.contact}</label>
                <input type="text" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-transparent outline-none" placeholder={content.modal.form.contactPlaceholder} required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{content.modal.form.description}</label>
                <textarea className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-transparent outline-none h-24 resize-none" placeholder={content.modal.form.descriptionPlaceholder} required></textarea>
              </div>
              <button type="submit" className="w-full bg-rose-600 text-white py-3 rounded-xl font-bold hover:bg-rose-700 transition-colors shadow-lg">
                {content.modal.form.submit}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
