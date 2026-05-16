import { Star } from 'lucide-react';
import { getTranslations } from 'next-intl/server';

export default async function Testimonials() {
  const t = await getTranslations('Testimonials');

  return (
    <section id="testimonials" className="bg-brand-beige py-20 md:py-28">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-5xl font-black text-slate-900 mb-4">{t('title')}</h2>
          <p className="text-gray-600 text-lg">
            {t('description')}
          </p>
        </div>

        <div className="flex flex-col md:flex-row gap-8 items-center justify-center">
          {/* Badge Side */}
          <div className="flex-shrink-0">
             <div className="bg-white p-4 rounded-lg shadow-sm">
                <div className="w-48 h-48 bg-teal-50 rounded-md flex flex-col items-center justify-center text-center border-2 border-teal-500">
                    <span className="text-teal-700 font-bold text-lg">{t('certificate')}</span>
                    <span className="text-teal-600 text-sm">{t('excellence')}</span>
                    <div className="flex my-2">
                        {[...Array(5)].map((_, i) => (
                            <Star key={i} className="h-4 w-4 text-yellow-400 fill-current" />
                        ))}
                    </div>
                    <span className="bg-teal-600 text-white px-3 py-1 rounded-full text-xs font-bold">2025</span>
                    <span className="text-teal-500 text-xs mt-2">iWantGreatCare</span>
                </div>
             </div>
          </div>

          {/* Quote Side */}
          <div className="bg-brand-cream p-8 md:p-12 rounded-lg shadow-sm max-w-3xl flex-1">
             <div className="flex justify-center mb-6">
                {[...Array(5)].map((_, i) => (
                   <Star key={i} className="h-6 w-6 text-slate-800 fill-current" />
                ))}
             </div>
             <blockquote className="text-lg md:text-xl text-gray-700 leading-relaxed text-center mb-6">
               "{t('quote')}"
             </blockquote>
             <div className="text-center text-slate-900 font-bold text-sm">
               {t('date')}
             </div>
          </div>
        </div>
      </div>
    </section>
  );
}
