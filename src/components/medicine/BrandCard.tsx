import Image from "next/image";

interface BrandCardProps {
  name: string;
}

export default function BrandCard({ name }: BrandCardProps) {
  // Use acronyms for brands since real icons weren't fully provided, 
  // but we will do a stylized text orb.
  const words = name.split(" ");
  let initials = "";
  if (words.length > 1) {
    initials = (words[0][0] + words[1][0]).toUpperCase();
  } else {
    initials = name.substring(0, 2).toUpperCase();
  }

  return (
    <div className="flex flex-col items-center gap-2 shrink-0 group cursor-pointer w-[100px]">
      <div className="w-20 h-20 md:w-24 md:h-24 rounded-full bg-white shadow-sm border border-slate-100 flex items-center justify-center p-1.5 group-hover:shadow-lg group-hover:border-pink-200 group-hover:-translate-y-1 transition-all duration-300">
         <div className="w-full h-full rounded-full bg-gradient-to-br from-brand-cream to-slate-100 border border-slate-50 flex flex-col items-center justify-center text-slate-800 font-extrabold text-xl shadow-inner group-hover:from-pink-50 group-hover:to-white transition-all">
            <span className="text-pink-600 mb-0.5">{initials}</span>
         </div>
      </div>
      <span className="text-xs font-semibold text-slate-600 text-center line-clamp-2 mt-1 px-1">
        {name}
      </span>
    </div>
  );
}
