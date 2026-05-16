import Link from 'next/link';
import { getTranslations } from 'next-intl/server';

export default async function AudienceGrid() {
  const t = await getTranslations('AudienceGrid');

  const audiences = [
    { title: t('a1.title'), text: t('a1.text'), link: t('a1.link'), active: true },
    { title: t('a2.title'), text: t('a2.text'), link: t('a2.link'), active: true },
    { title: t('a3.title'), text: t('a3.text'), link: t('a3.link'), active: true },
    { title: t('a4.title'), text: t('a4.text'), link: t('a4.link'), active: true },
  ];

  return (
    <section id="audience-grid" className="py-20 md:py-28 bg-brand-lime">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-black text-slate-900 mb-4">
            {t('title')}
          </h2>
          <p className="text-gray-700 text-lg">
            {t('description')}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {audiences.map((item, index) => (
            <div key={index} className="bg-brand-cream p-8 rounded-lg shadow-sm flex flex-col h-full text-center items-center">
              <h3 className="text-2xl font-black text-slate-900 mb-4">{item.title}</h3>
              <p className="text-gray-700 mb-8 flex-1">{item.text}</p>
              {item.active ? (
                  <Link href="#" className="bg-slate-800 text-white px-6 py-3 rounded-md font-bold text-sm hover:bg-slate-700 transition-colors w-full">
                    {item.link}
                  </Link>
              ) : (
                  <button disabled className="bg-gray-400 text-white px-6 py-3 rounded-md font-bold text-sm cursor-not-allowed w-full">
                    {item.link}
                  </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
