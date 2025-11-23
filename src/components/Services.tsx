import Image from 'next/image';
import Link from 'next/link';

interface ServiceCardProps {
  imageSrc: string;
  title: string;
  text: string;
  linkText: string;
  linkHref: string;
}

function ServiceCard({ imageSrc, title, text, linkText, linkHref }: ServiceCardProps) {
  return (
    <div className="bg-brand-cream rounded-lg overflow-hidden flex flex-col h-full">
      <div className="relative h-56 w-full">
        <Image
          src={imageSrc}
          alt={title}
          fill
          className="object-cover"
          unoptimized
        />
      </div>
      <div className="p-8 flex-1 flex flex-col">
        <h3 className="text-2xl font-black text-slate-900 mb-4">{title}</h3>
        <p className="text-gray-700 mb-8 flex-1 leading-relaxed">{text}</p>
        <div>
          <Link
            href={linkHref}
            className="inline-block bg-slate-800 text-white px-6 py-3 rounded-md font-bold text-sm hover:bg-slate-700 transition-colors"
          >
            {linkText}
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function Services() {
  const services = [
    {
      imageSrc: 'https://placehold.co/400x250?text=Nurse+Scanning',
      title: 'Cancer screening',
      text: 'Early detection saves lives. Flexible self-pay or employer-funded options.',
      linkText: 'Learn about our platform',
      linkHref: '#',
    },
    {
      imageSrc: 'https://placehold.co/400x250?text=Navigation+Support',
      title: 'Cancer navigation & support',
      text: 'Expertly navigating NHS and private treatment for optimal patient outcomes.',
      linkText: 'Read more about our support',
      linkHref: '#',
    },
    {
      imageSrc: 'https://placehold.co/400x250?text=Carer+Support',
      title: 'Care for carers',
      text: 'Specialised guidance to face the demanding responsibilities working carers face.',
      linkText: 'Find out about carer support',
      linkHref: '#',
    },
  ];

  return (
    <section id="services" className="py-20 md:py-28 bg-brand-beige">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-black text-slate-900 mb-4">
            Our services for businesses
          </h2>
          <p className="text-gray-600 text-lg">
            Meaningful outcomes for patients. Reducing costs for our partners.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {services.map((service, index) => (
            <ServiceCard key={index} {...service} />
          ))}
        </div>
      </div>
    </section>
  );
}
