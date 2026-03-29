"use client";

import { useState, useEffect } from "react";
import { Search } from "lucide-react";

export default function MedicineSearchBar() {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    setIsTyping(true);
    const timer = setTimeout(() => {
      setDebouncedQuery(query);
      setIsTyping(false);
    }, 500);
    return () => clearTimeout(timer);
  }, [query]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && query.trim()) {
      console.log("Searching for:", query);
      // alert(`Searching for: ${query}`);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto relative group">
      <div className="relative flex items-center w-full bg-white rounded-2xl shadow-xl shadow-slate-200/50 p-1.5 border border-slate-100 focus-within:ring-4 focus-within:ring-pink-500/10 focus-within:border-pink-200 transition-all z-10">
        <div className="pl-4 pr-3 text-pink-400 group-focus-within:text-pink-600 transition-colors">
          <Search className="w-6 h-6" />
        </div>
        <input 
          type="text" 
          placeholder="Search for medicines, lab tests, scanners..."
          className="flex-1 bg-transparent border-none outline-none py-4 px-2 text-slate-800 placeholder:text-slate-400 text-lg sm:text-base font-medium"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          aria-label="Search medicines"
        />
        <button 
          className="bg-pink-600 hover:bg-pink-700 text-white font-semibold px-8 py-4 rounded-xl transition-all shadow-md active:scale-95 hidden sm:block"
          onClick={() => console.log("Searching for:", query)}
        >
          Search
        </button>
      </div>

      {/* Visual cue that debounce is happening (optional, for demo) */}
      {isTyping && query && (
         <div className="text-xs text-pink-600/80 absolute right-4 -bottom-6 font-medium animate-pulse">
            Simulating lookup...
         </div>
      )}
    </div>
  );
}
