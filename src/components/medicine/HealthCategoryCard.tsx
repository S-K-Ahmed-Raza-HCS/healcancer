import Image from "next/image";
import Link from "next/link";

interface HealthCategoryCardProps {
  title: string;
  imageUrl: string;
  href?: string;
}

export default function HealthCategoryCard({ title, imageUrl, href = "#" }: HealthCategoryCardProps) {
  return (
    <Link href={href} className="group flex flex-col items-center justify-start p-4 bg-white rounded-xl border border-slate-100/50 hover:scale-105 hover:shadow-lg hover:border-pink-100 transition-all duration-300 w-[140px] min-h-[180px] shrink-0">
      <div className="w-24 h-24 relative mb-4 rounded-xl overflow-hidden bg-slate-50 flex items-center justify-center p-2 shadow-sm group-hover:shadow border border-slate-100">
        <Image
          src={imageUrl}
          alt={title}
          fill
          className="object-cover rounded-lg"
          sizes="(max-width: 768px) 100vw, 33vw"
        />
      </div>
      <h3 className="text-sm font-semibold text-slate-700 text-center leading-tight line-clamp-2">{title}</h3>
    </Link>
  );
}
