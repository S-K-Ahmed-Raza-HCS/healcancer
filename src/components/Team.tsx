import Image from 'next/image';
import { getTranslations } from 'next-intl/server';

export default async function Team() {
  const t = await getTranslations('Team');

  const members = [
    {
      key: 'antara',
      image: '/images/antara_sanyal_v2.jpg',
    },
    {
      key: 'sheena',
      image: '/images/Sheena_Jacob.png',
    },
    {
      key: 'rita',
      image: '/images/rita_shah_v2.png',
    }
  ];

  return (
    <section id="team" className="pt-10 pb-16 lg:pt-16 lg:pb-24 bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        <div className="text-center max-w-2xl mx-auto space-y-4">
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">{t('title')}</h2>
          <p className="text-slate-600 text-sm">{t('description')}</p>
        </div>
        <div className="grid md:grid-cols-3 gap-12 justify-center max-w-5xl mx-auto">
          {members.map((member) => (
            <div key={member.key} className="text-center space-y-3 flex flex-col items-center">
              <div className="w-32 h-32 rounded-full bg-slate-100 border border-slate-200 overflow-hidden flex items-center justify-center relative shadow-sm">
                <Image 
                  src={member.image} 
                  alt={t(`${member.key}.name`)} 
                  width={200}
                  height={200}
                  className="w-full h-full object-cover object-top" 
                  sizes="128px"
                />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-slate-900 leading-snug">{t(`${member.key}.name`)}</h3>
                <p className="text-xs font-semibold text-pink-600 uppercase tracking-wider">{t(`${member.key}.role`)}</p>
              </div>
              <p className="text-xs text-slate-500 max-w-xs leading-relaxed">{t(`${member.key}.desc`)}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
