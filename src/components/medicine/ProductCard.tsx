import Image from "next/image";
import Link from "next/link";
import { Star } from "lucide-react";

interface ProductCardProps {
  id: string;
  name: string;
  image: string;
  price: number;
  originalPrice: number;
  discount: number;
  rating: number;
  reviews: number;
  stock: boolean;
  badge?: string | null;
  category: string;
}

export default function ProductCard({
  id,
  name,
  image,
  price,
  originalPrice,
  discount,
  rating,
  reviews,
  stock,
  badge,
  category,
}: ProductCardProps) {
  return (
    <Link href={`/medicines/${category}/${id}`} className={`relative flex flex-col rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-all hover:shadow-md group ${!stock ? "opacity-75" : ""}`}>
      {/* Badge */}
      {badge && (
        <span className="absolute top-3 left-3 z-10 rounded bg-amber-500 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-white shadow-sm">
          {badge}
        </span>
      )}

      {/* Image Container */}
      <div className="relative mb-4 h-40 w-full overflow-hidden rounded-lg bg-slate-50 p-2 group-hover:bg-slate-100 transition-colors">
        <Image
          src={`/images/${image}.webp`}
          alt={name}
          fill
          sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
          className={`object-contain transition-all duration-300 ${!stock ? "grayscale opacity-80" : "group-hover:scale-105"}`}
        />
      </div>

      {/* Product Details */}
      <div className="flex flex-1 flex-col">
        <h3 className={`text-sm font-medium line-clamp-2 mb-1 ${!stock ? "text-slate-500" : "text-slate-800"}`}>
          {name}
        </h3>

        {/* Rating */}
        <div className="mb-3 flex items-center gap-1.5 mt-auto">
          <div className="flex items-center rounded bg-green-50 px-1.5 py-0.5 border border-green-100">
            <span className="text-xs font-bold text-green-700 mr-1">{rating}</span>
            <Star className="h-3 w-3 fill-green-600 text-green-600" />
          </div>
          <span className="text-xs text-slate-500">({reviews})</span>
        </div>

        {/* Pricing */}
        <div className="flex items-end gap-2 mb-1">
          <span className={`text-lg font-bold ${!stock ? "text-slate-500" : "text-slate-900"}`}>
            ₹{price}
          </span>
          {originalPrice > price && (
            <span className="mb-0.5 text-sm font-medium text-slate-400 line-through">
              ₹{originalPrice}
            </span>
          )}
        </div>
        
        {/* Discount Tag */}
        {discount > 0 && (
          <div className="mb-3">
            <span className="text-[10px] font-bold uppercase text-green-600 tracking-wider">
              {discount}% OFF
            </span>
          </div>
        )}

        {/* Add to Cart Button */}
        <button
          disabled={!stock}
          className={`mt-2 w-full rounded-lg py-2.5 text-sm font-semibold transition-all ${
            stock
              ? "bg-pink-50 text-pink-600 hover:bg-pink-600 hover:text-white border border-pink-100"
              : "cursor-not-allowed bg-slate-100 text-slate-400 border border-slate-100"
          }`}
        >
          {stock ? "Add to Cart" : "Not Available"}
        </button>
      </div>
    </Link>
  );
}
