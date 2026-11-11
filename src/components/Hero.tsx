import Link from 'next/link';
import Image from 'next/image';
import { getTranslations } from 'next-intl/server';
import TextType from './TextType';

export default async function Hero({ locale = 'en' }: { locale?: string }) {
  const t = await getTranslations({ locale, namespace: 'Hero' });

  return (
    <section id="hero" className="relative min-h-[calc(100vh-80px)] flex flex-col justify-center items-center overflow-hidden px-4 sm:px-6 lg:px-8 py-20">
      {/* Background Image */}
      <div className="absolute inset-0 z-0">
          <Image
            src="/images/home_page_healcancer.png"
            alt="Heal Cancer Hero Background"
            width={1920}
            height={1080}
            className="w-full h-full object-cover opacity-35"
            priority
          />
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto text-center z-10">
        <h1 className="sr-only">{t('title1')} {t('title2')}</h1>
        <TextType
          as="div"
          aria-hidden="true"
          text={[t('title1'), t('title2')]}
          className="text-4xl md:text-6xl font-black text-slate-900 leading-tight tracking-tight mb-10"
          typingSpeed={75}
          pauseDuration={1500}
          showCursor={true}
          cursorCharacter="_"
          loop={true}
          cursorBlinkDuration={0.5}
        />
        
        <div className="flex justify-center">
          <Link
            href="/risk-check"
            className="bg-slate-900 text-white px-8 py-4 rounded-md font-bold text-lg hover:bg-slate-800 transition-colors shadow-lg"
          >
            {t('riskAnalysis')}
          </Link>
        </div>
      </div>
    </section>
  );
}
