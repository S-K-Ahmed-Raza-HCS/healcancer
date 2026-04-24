import Image from 'next/image';
import Link from 'next/link';
import { Timeline } from '@/components/ui/timeline';

export default function Services() {
  const services = [
    {
      imageSrc: '/images/cancer pat.jpg',
      title: 'Onco-Second Opinion Engine',
      subtitle: 'A specialist’s quick second look',
      text: 'Early detection saves lives. Flexible self-pay or employer-funded options.',
      linkText: 'Learn about our platform',
      linkHref: '/oncoclarity-lite',
    },
    // {
    //   imageSrc: '/images/dna HCS.jpg',
    //   title: 'Onco-Second Opinion Engine',
    //   subtitle: 'Oncologist specialist tumor board',
    //   text: 'Specialised guidance to face the demanding responsibilities working carers face.',
    //   linkText: 'Find out about carer support',
    //   linkHref: '#',
    // },
    {
      imageSrc: '/images/cancer pateints.webp',
      title: 'Continuum Care',
      subtitle: 'Daily check-ins with triage',
      text: 'Expertly navigating Government and private treatment for optimal patient outcomes.',
      linkText: 'Read more about our support',
      linkHref: '#',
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
              fill
              className="object-cover"
              unoptimized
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
        title="Our services"
        description="Meaningful outcomes for patients. Reducing costs for our partners."
      />
    </section>
  );
}
