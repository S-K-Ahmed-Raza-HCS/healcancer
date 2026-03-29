import { Star, ShieldCheck, Tag } from "lucide-react";

interface ProductInfoProps {
  name: string;
  brand: string;
  rating: number;
  reviews: number;
  category: string;
  highlights: string[];
}

export default function ProductInfo({ name, brand, rating, reviews, category, highlights }: ProductInfoProps) {
  return (
    <div className="flex flex-col h-full pl-0 md:pl-2">
      {/* Badges */}
      <div className="flex flex-wrap items-center gap-2 mb-4">
        <span className="bg-slate-100 text-slate-700 px-3 py-1 text-xs font-bold rounded-md uppercase tracking-wide border border-slate-200">{category}</span>
        <span className="flex items-center gap-1 bg-emerald-50 text-emerald-700 px-3 py-1 text-xs font-bold rounded-md border border-emerald-200">
           <ShieldCheck className="w-3.5 h-3.5" /> Authentic Product
        </span>
      </div>

      <h1 className="text-2xl md:text-3xl lg:text-4xl font-extrabold text-slate-900 mb-2 leading-tight tracking-tight">{name}</h1>
      
      <p className="text-slate-500 text-sm md:text-base mb-5 font-medium">By <span className="font-bold text-pink-600 cursor-pointer hover:underline">{brand}</span></p>

      {/* Ratings */}
      <div className="flex items-center gap-4 mb-8">
        <div className="flex items-center bg-green-600 text-white px-2.5 py-1 rounded text-sm font-extrabold shadow-sm">
          {rating} <Star className="w-3.5 h-3.5 ml-1 fill-white" />
        </div>
        <span className="text-slate-500 text-sm font-semibold underline cursor-pointer hover:text-slate-800 transition-colors">{reviews} Ratings & Reviews</span>
      </div>

      <div className="h-px bg-slate-100 w-full mb-8" />

      {/* Highlights */}
      <div>
        <h3 className="flex items-center gap-2 font-bold text-slate-800 mb-4 text-base">
          <Tag className="w-4 h-4 text-pink-500" />
          Product Highlights
        </h3>
        <ul className="space-y-3">
          {highlights.map((highlight, idx) => (
            <li key={idx} className="flex items-start text-sm md:text-base text-slate-600 font-medium">
              <span className="mr-3 text-pink-500 mt-0.5 font-bold text-lg leading-none">•</span>
              <span className="leading-snug">{highlight}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
