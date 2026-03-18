import React from 'react';
import { Layout } from './Layout';
import './KnowledgeEconomyPage.css';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

export function KnowledgeEconomyPage() {
  const { t } = useTranslation();
  // Only load Fonts and FontAwesome icons which are safe and scoped.
  // REMOVED Bootstrap CSS to avoid global layout pollution.
  useEffect(() => {
    const fontAwesomeLink = document.createElement('link');
    fontAwesomeLink.rel = 'stylesheet';
    fontAwesomeLink.href = 'https://cdn.jsdelivr.net/npm/font-awesome@4.7.0/css/font-awesome.min.css';
    document.head.appendChild(fontAwesomeLink);

    const fontsLink = document.createElement('link');
    fontsLink.rel = 'stylesheet';
    fontsLink.href = 'https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700&family=Roboto:wght@300;400;500&display=swap';
    document.head.appendChild(fontsLink);

    return () => {
      document.head.removeChild(fontAwesomeLink);
      document.head.removeChild(fontsLink);
    };
  }, []);

  return (
    <Layout>
      <div className="knowledge-economy-page">
        {/* 英雄区 */}
        <section className="hero-section">
          <div className="container">
            <h1>{t('knowledgeEconomy.hero.title')}</h1>
            <p>
              {t('knowledgeEconomy.hero.subtitle').split('\n').map((line, i) => (
                <React.Fragment key={i}>{line}{i === 0 && <br />}</React.Fragment>
              ))}
            </p>
            
            <button className="btn btn-wcu">{t('knowledgeEconomy.hero.cta')}</button>
          </div>
        </section>

        {/* 知识经济定义区域 */}
        <section className="definition-section">
          <div className="container">
            <div className="section-title">
              <h2>{t('knowledgeEconomy.definition.title')}</h2>
            </div>
            <div className="row">
              <div className="col-lg-12">
                <div className="definition-card">
                  <h3>
                    <i className="fa fa-lightbulb-o"></i>
                    {t('knowledgeEconomy.definition.coreTitle')}
                  </h3>
                  <p>
                    {t('knowledgeEconomy.definition.description')}
                  </p>
                  <ul>
                    {(t('knowledgeEconomy.definition.points', { returnObjects: true }) as string[]).map((point, index) => (
                      <li key={index}>{point}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 知识经济核心支柱区域 */}
        <section className="pillars-section">
          <div className="container">
            <div className="section-title">
              <h2>{t('knowledgeEconomy.pillars.title')}</h2>
            </div>
            <div className="table-responsive">
              <table className="pillars-table">
                <thead>
                  <tr>
                    <th>{t('knowledgeEconomy.pillars.table.headers.category')}</th>
                    <th>{t('knowledgeEconomy.pillars.table.headers.description')}</th>
                    <th>{t('knowledgeEconomy.pillars.table.headers.wcuRole')}</th>
                  </tr>
                </thead>
                <tbody>
                  {(t('knowledgeEconomy.pillars.table.rows', { returnObjects: true }) as Array<{name: string, description: string, wcuRole: string}>).map((row, index) => (
                    <tr key={index}>
                      <td className="pillar-name">{row.name}</td>
                      <td>{row.description}</td>
                      <td>{row.wcuRole}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* 知识经济最新消息区域 */}
        <section className="news-section">
          <div className="container">
            <div className="section-title">
              <h2>{t('knowledgeEconomy.news.title')}</h2>
            </div>
            <div className="row">
              {(t('knowledgeEconomy.news.items', { returnObjects: true }) as Array<{date: string, title: string, description: string, link: string}>).map((news, index) => {
                const imageIds = [48, 20, 119];
                const alts = ['2024全球知识经济发展报告', '欧洲高校合作项目', 'AI赋能知识经济研讨会'];
                return (
                  <div key={index} className="col-lg-4 col-md-6">
                    <div className="news-card">
                      <div className="news-img">
                        <img
                          src={`https://picsum.photos/id/${imageIds[index]}/800/600`}
                          alt={alts[index]}
                        />
                      </div>
                      <div className="news-content">
                        <div className="news-date">
                          <i className="fa fa-calendar"></i>
                          {news.date}
                        </div>
                        <h4>{news.title}</h4>
                        <p>
                          {news.description}
                        </p>
                        <a href="#" className="news-link">
                          {news.link}
                          <i className="fa fa-arrow-right"></i>
                        </a>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* CTA区域 */}
        <section className="cta-section">
          <div className="container">
            <h2>{t('knowledgeEconomy.cta.title')}</h2>
            <p>
              {t('knowledgeEconomy.cta.description').split('\n').map((line, i) => (
                <React.Fragment key={i}>{line}{i === 0 && <br />}</React.Fragment>
              ))}
            </p>
            <div className="cta-buttons">
              <button className="btn btn-primary-cta">{t('knowledgeEconomy.cta.primaryBtn')}</button>
              <button className="btn btn-secondary-cta">{t('knowledgeEconomy.cta.secondaryBtn')}</button>
            </div>
          </div>
        </section>
      </div>
    </Layout>
  );
}
