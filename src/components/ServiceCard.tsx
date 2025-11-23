import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

interface ServiceCardProps {
  imageSrc: string;
  title: string;
  text: string;
  linkText: string;
  linkHref: string;
}

export default function ServiceCard({ imageSrc, title, text, linkText, linkHref }: ServiceCardProps) {
  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden flex flex-col h-full hover:shadow-lg transition-shadow">
      <div className="relative h-48 w-full">
        <Image
          src={imageSrc}
          alt={title}
          fill
          className="object-cover"
          unoptimized
        />
      </div>
      <div className="p-6 flex-1 flex flex-col">
        <h3 className="text-xl font-bold text-slate-900 mb-3">{title}</h3>
        <p className="text-gray-600 mb-6 flex-1">{text}</p>
        <Link
          href={linkHref}
          className="inline-flex items-center text-teal-700 font-semibold hover:text-teal-800"
        >
          {linkText} <ArrowRight className="ml-1 h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
