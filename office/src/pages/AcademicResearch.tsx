import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export function AcademicResearch() {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<'review' | 'polish' | 'check'>('review');
  const [inputText, setInputText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  const handleAction = () => {
    if (!inputText.trim()) return;
    setIsProcessing(true);
    setResult(null);
    
    setTimeout(() => {
      setIsProcessing(false);
      if (activeTab === 'review') {
        const topic = inputText;
        setResult(`
          <h3>${t('pages.academicResearch.results.review.title', { topic })}</h3>
          <p><strong>${t('pages.academicResearch.results.review.section1')}</strong> ${t('pages.academicResearch.results.review.section1Content', { topic })}</p>
          <p><strong>${t('pages.academicResearch.results.review.section2')}</strong> ${t('pages.academicResearch.results.review.section2Content')}</p>
          <p><strong>${t('pages.academicResearch.results.review.section3')}</strong> ${t('pages.academicResearch.results.review.section3Content')}</p>
          <p><strong>${t('pages.academicResearch.results.review.section4')}</strong> ${t('pages.academicResearch.results.review.section4Content')}</p>
        `);
      } else if (activeTab === 'polish') {
        const polishData = t('pages.academicResearch.results.polish', { returnObjects: true }) as {
          title: string;
          suggestion1: { original: string; improved: string; note: string };
          suggestion2: { original: string; improved: string; note: string };
          suggestion3: { original: string; improved: string; note: string };
        };
        setResult(`
          <div class="bg-green-50 p-4 rounded-lg border border-green-100">
            <h4 class="font-bold text-green-700 mb-2">${polishData.title}</h4>
            <p class="mb-2"><span class="text-red-500 line-through">${polishData.suggestion1.original}</span> <span class="text-green-600 font-bold">${polishData.suggestion1.improved}</span> ${polishData.suggestion1.note}</p>
            <p class="mb-2"><span class="text-red-500 line-through">${polishData.suggestion2.original}</span> <span class="text-green-600 font-bold">${polishData.suggestion2.improved}</span> ${polishData.suggestion2.note}</p>
            <p><span class="text-red-500 line-through">${polishData.suggestion3.original}</span> <span class="text-green-600 font-bold">${polishData.suggestion3.improved}</span> ${polishData.suggestion3.note}</p>
          </div>
        `);
      } else {
        const checkData = t('pages.academicResearch.results.check', { returnObjects: true }) as {
          title: string;
          issue1: string;
          issue1Content: string;
          issue2: string;
          issue2Content: string;
          issue3: string;
          issue3Content: string;
        };
        setResult(`
          <div class="bg-yellow-50 p-4 rounded-lg border border-yellow-100">
            <h4 class="font-bold text-yellow-700 mb-2">${checkData.title}</h4>
            <ul class="list-disc pl-5 space-y-2 text-yellow-800">
              <li><strong>${checkData.issue1}</strong> ${checkData.issue1Content}</li>
              <li><strong>${checkData.issue2}</strong> ${checkData.issue2Content}</li>
              <li><strong>${checkData.issue3}</strong> ${checkData.issue3Content}</li>
            </ul>
          </div>
        `);
      }
    }, 1500);
  };

  return (
    <div className="font-sans text-gray-900 antialiased min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-100 px-6 py-4">
        <div className="container mx-auto flex justify-between items-center">
          <Link to="/ai-library" className="text-gray-500 hover:text-indigo-600 flex items-center transition-colors">
            <i className="fa fa-arrow-left mr-2"></i> {t('pages.academicResearch.nav.back')}
          </Link>
          <div className="font-bold text-xl text-gray-800">{t('pages.academicResearch.nav.title')}</div>
          <div className="w-24"></div>
        </div>
      </nav>

      <section className="relative py-20 bg-white overflow-hidden">
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
              {t('pages.academicResearch.hero.title')}<span className="text-indigo-600">{t('pages.academicResearch.hero.titleHighlight')}</span>
            </h1>
            <p className="text-xl text-gray-500 leading-relaxed">
              {t('pages.academicResearch.hero.description')}
            </p>
          </div>

          <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-200 max-w-4xl mx-auto min-h-[600px] flex flex-col">
            <div className="flex border-b border-gray-200">
              {[
                { id: 'review', key: 'review' },
                { id: 'polish', key: 'polish' },
                { id: 'check', key: 'check' }
              ].map(tab => {
                const tabData = t(`pages.academicResearch.tabs.${tab.key}`, { returnObjects: true }) as {label: string, icon: string};
                return { ...tab, label: tabData.label, icon: tabData.icon };
              }).map(tab => (
                <button
                  key={tab.id}
                  onClick={() => { setActiveTab(tab.id as any); setInputText(''); setResult(null); }}
                  className={`flex-1 py-4 px-6 text-center font-medium transition-colors flex items-center justify-center ${
                    activeTab === tab.id 
                      ? 'bg-indigo-50 text-indigo-600 border-b-2 border-indigo-600' 
                      : 'text-gray-500 hover:bg-gray-50'
                  }`}
                >
                  <i className={`fa ${tab.icon} mr-2`}></i> {tab.label}
                </button>
              ))}
            </div>

            <div className="p-8 grow flex flex-col">
              <div className="mb-6">
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  {t(`pages.academicResearch.tabs.${activeTab}.inputLabel`)}
                </label>
                <textarea
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  className="w-full h-40 p-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none transition-shadow"
                  placeholder={t(`pages.academicResearch.tabs.${activeTab}.placeholder`)}
                ></textarea>
              </div>

              <button
                onClick={handleAction}
                disabled={isProcessing || !inputText.trim()}
                className="w-full bg-indigo-600 text-white py-3 rounded-xl font-bold shadow-md hover:bg-indigo-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed mb-8"
              >
                {isProcessing ? <i className="fa fa-spinner fa-spin"></i> : t(`pages.academicResearch.tabs.${activeTab}.button`)}
              </button>

              {result && (
                <div className="bg-gray-50 rounded-xl p-6 border border-gray-200 animate-fade-in grow overflow-y-auto">
                  <div className="prose prose-indigo max-w-none text-gray-800" dangerouslySetInnerHTML={{ __html: result }}></div>
                  
                  <div className="mt-6 flex justify-end gap-3">
                    <button className="text-sm text-gray-500 hover:text-indigo-600 flex items-center">
                      <i className="fa fa-copy mr-1"></i> {t('pages.academicResearch.actions.copy')}
                    </button>
                    <button className="text-sm text-gray-500 hover:text-indigo-600 flex items-center">
                      <i className="fa fa-download mr-1"></i> {t('pages.academicResearch.actions.export')}
                    </button>
                  </div>
                </div>
              )}
              
              {!result && !isProcessing && (
                <div className="grow flex items-center justify-center text-gray-300 flex-col">
                  <i className="fa fa-file-text-o text-5xl mb-3"></i>
                  <p>{t('pages.academicResearch.emptyState')}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
