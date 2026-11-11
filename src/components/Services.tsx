import Image from 'next/image';
import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { Timeline } from '@/components/ui/timeline';

export default async function Services({ locale = 'en' }: { locale?: string }) {
  const t = await getTranslations({ locale, namespace: 'Services' });

  const services = [
    {
      imageSrc: '/images/cancer pat.jpg',
      title: t('service1.title'),
      subtitle: t('service1.subtitle'),
      text: t('service1.text'),
      linkText: t('service1.linkText'),
      linkHref: '/onco-second-opinion-engine',
    },
    {
      imageSrc: '/images/How We Support Your Family Through Every Chemo Cycle.png',
      title: t('service_nutrition.title'),
      subtitle: t('service_nutrition.subtitle'),
      text: t('service_nutrition.text'),
      linkText: t('service_nutrition.linkText'),
      linkHref: '/onco-nutrition',
    },
    {
      imageSrc: '/images/cancer pateints.jpg',
      title: t('service2.title'),
      subtitle: t('service2.subtitle'),
      text: t('service2.text'),
      linkText: t('service2.linkText'),
      linkHref: '/continuum-care',
    },
  ];

  const timelineData = services.map((service) => ({
    title: (
      <div>
        {service.title}
        {service.subtitle && (
          <div className="text-sm md:text-base font-normal text-slate-500 mt-1">
            {service.subtitle}
          </div>
        )}
      </div>
    ),
    content: (
      <div>
        <div className="mb-4">
          <div className="relative h-64 md:h-96 w-full rounded-lg overflow-hidden shadow-lg">
            <Image
              src={service.imageSrc}
              alt={service.title}
              width={800}
              height={600}
              className="w-full h-full object-cover"
            />
          </div>
          <p className="text-gray-700 dark:text-neutral-300 text-base md:text-lg mt-8 leading-relaxed">
            {service.text}
          </p>
        </div>
        <Link
          href={service.linkHref}
          className="inline-block bg-slate-800 text-white px-6 py-3 rounded-md font-bold text-sm hover:bg-slate-700 transition-colors"
        >
          {service.linkText}
        </Link>
      </div>
    ),
  }));

  return (
    <section id="services" className="bg-white">
      <Timeline
        data={timelineData}
        title={t('title')}
        description={t('description')}
      />
    </section>
  );
}
