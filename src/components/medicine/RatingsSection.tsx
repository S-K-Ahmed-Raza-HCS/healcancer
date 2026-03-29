"use client";

import { Star, ThumbsUp, Flag, CheckCircle } from "lucide-react";

interface RatingsSectionProps {
  rating: number;
  reviews: number;
}

const REVIEWS = [
  { id: 1, author: "Rahul Kumar", verified: true, date: "25 January 2026", text: "Excellent product, seeing good results so far. The taste is great compared to others.", rating: 5, helpful: 14 },
  { id: 2, author: "Sneha Singh", verified: true, date: "15 December 2025", text: "Good quality and easily digestible. Delivery was also very quick.", rating: 4, helpful: 8 },
  { id: 3, author: "Amit", verified: false, date: "02 November 2025", text: "It's decent but takes a few weeks to show any real difference. Mixing can be tough.", rating: 3, helpful: 2 },
];

export default function RatingsSection({ rating, reviews }: RatingsSectionProps) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 md:p-8 shadow-sm">
      <h2 className="text-xl md:text-2xl font-extrabold text-slate-900 mb-8 tracking-tight">Ratings & Reviews</h2>
      
      {/* Summary Section */}
      <div className="flex flex-col md:flex-row gap-8 lg:gap-16 mb-10 pb-10 border-b border-slate-100 items-center md:items-start">
        <div className="flex flex-col items-center justify-center bg-slate-50 p-6 rounded-2xl border border-slate-100 min-w-[200px]">
          <div className="flex items-center gap-2 text-5xl font-black text-green-600 mb-2">
            {rating} <Star className="w-8 h-8 fill-green-600" />
          </div>
          <p className="text-slate-500 text-sm font-bold tracking-wide">{reviews} Ratings</p>
          <p className="text-slate-400 text-xs font-semibold mt-1">& {REVIEWS.length} Reviews</p>
        </div>
        
        <div className="flex-1 w-full max-w-sm space-y-3">
           {[5,4,3,2,1].map((r, i) => {
             const percentages = [65, 20, 10, 3, 2];
             return (
               <div key={r} className="flex items-center gap-3 text-sm">
                 <span className="w-4 text-slate-700 font-bold">{r}</span>
                 <Star className="w-4 h-4 text-slate-300 fill-slate-300" />
                 <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden shadow-inner">
                   <div className="h-full bg-green-500 rounded-full" style={{ width: `${percentages[i]}%` }}></div>
                 </div>
                 <span className="w-10 text-right text-slate-500 font-semibold">{percentages[i]}%</span>
               </div>
             )
           })}
        </div>
      </div>

      {/* Review List */}
      <div className="space-y-8">
        {REVIEWS.map((rev) => (
          <div key={rev.id} className="pb-8 border-b border-slate-100/60 last:border-0 last:pb-0">
            <div className="flex justify-between items-start mb-3">
              <div className="flex items-center flex-wrap gap-2">
                <span className="font-bold text-slate-800 text-base">{rev.author}</span>
                {rev.verified && (
                   <span className="flex items-center text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100 uppercase tracking-wider">
                     <CheckCircle className="w-3 h-3 mr-1" /> Verified Buyer
                   </span>
                )}
              </div>
              <span className="text-xs text-slate-400 font-semibold">{rev.date}</span>
            </div>
            <div className="flex gap-1 mb-3">
               {[1,2,3,4,5].map(s => (
                 <Star key={s} className={`w-4 h-4 ${s <= rev.rating ? "text-amber-500 fill-amber-500" : "text-slate-200 fill-slate-200"}`} />
               ))}
            </div>
            <p className="text-slate-600 text-sm md:text-base leading-relaxed mb-5 font-medium">{rev.text}</p>
            <div className="flex items-center gap-6 text-xs font-extrabold text-slate-400 tracking-wide">
              <button className="flex items-center gap-1.5 hover:text-pink-600 transition-colors">
                 <ThumbsUp className="w-4 h-4" /> HELPFUL ({rev.helpful})
              </button>
              <button className="flex items-center gap-1.5 hover:text-slate-600 transition-colors">
                 <Flag className="w-4 h-4" /> REPORT
              </button>
            </div>
          </div>
        ))}
      </div>
      
      <button className="w-full mt-6 py-4 text-sm font-bold text-pink-600 bg-pink-50 hover:bg-pink-100 rounded-xl transition-colors tracking-wide">
        VIEW ALL REVIEWS
      </button>
    </div>
  );
}
