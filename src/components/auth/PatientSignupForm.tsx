"use client";

import { useState, useMemo } from "react";
import { Loader2, Check, Search, ChevronDown, Eye, EyeOff } from "lucide-react";
import { countries } from "@/data/countries";

export function PatientSignupForm() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  
  // Phone state
  const [selectedCountry, setSelectedCountry] = useState(countries.find(c => c.country === "India") || countries[0]);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [isCountryDropdownOpen, setIsCountryDropdownOpen] = useState(false);
  const [countrySearch, setCountrySearch] = useState("");

  const filteredCountries = useMemo(() => {
    return countries.filter(c => 
      c.country.toLowerCase().includes(countrySearch.toLowerCase()) || 
      c.code.includes(countrySearch)
    );
  }, [countrySearch]);

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, ""); // Allow only digits
    
    // Validation: Enforce exact digits (maxDigits)
    if (value.length <= selectedCountry.maxDigits) {
      setPhoneNumber(value);
    }
    // If we want to strictly reject typing more, we just don't set state if length > maxDigits, which is handled above.
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    // Validate phone number length before submitting
    if (phoneNumber.length < selectedCountry.maxDigits) {
        setError(`Phone number must be exactly ${selectedCountry.maxDigits} digits for ${selectedCountry.country}`);
        setIsLoading(false);
        return;
    }

    const formData = new FormData(e.currentTarget);
    
    // Construct full phone number in E.164 format
    const fullPhone = `${selectedCountry.code}${phoneNumber}`;
    formData.set("phone", fullPhone);

    try {
      const res = await fetch("/api/actions/register", {
        method: "POST",
        body: formData,
      });
      const result = await res.json();

      if (!res.ok || result.error) {
        setError(result.error || "Failed to create user");
        setIsLoading(false);
      } else {
        setSuccess(true);
      }
    } catch {
      setError("An unexpected network error occurred");
      setIsLoading(false);
    }
  };

  if (success) {
    return (
      <div className="text-center py-10">
        <div className="bg-green-100 text-green-600 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
          <Check className="w-8 h-8" />
        </div>
        <h3 className="text-xl font-bold text-gray-900">Account Created!</h3>
        <p className="text-gray-600 my-4">Your account has been successfully created. You can now sign in.</p>
        <button 
          onClick={() => window.location.reload()} 
          className="text-teal-600 font-bold hover:underline"
        >
          Go to Sign In
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 text-left">
      {error && (
        <div className="bg-red-50 text-red-600 p-3 rounded-md text-sm text-center border border-red-200">
          {error}
        </div>
      )}
      
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-[#374151] mb-1">Full Name</label>
          <input 
            name="name" 
            type="text" 
            required 
            className="w-full px-3 py-2 text-sm rounded-lg border border-[#D1D5DB] focus:ring-1 focus:ring-[#2563EB] focus:border-[#2563EB] outline-none text-[#111827] placeholder-[#6B7280] transition-colors" 
            placeholder="John Doe" 
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#374151] mb-1">Relation</label>
          <div className="relative">
            <select 
              name="relation" 
              required 
              className="w-full px-3 py-2 text-sm rounded-lg border border-[#D1D5DB] focus:ring-1 focus:ring-[#2563EB] focus:border-[#2563EB] outline-none bg-white text-[#111827] appearance-none"
            >
              <option value="patient">As a patient</option>
              <option value="relative">As a relative</option>
            </select>
             <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none text-gray-500">
                <ChevronDown size={14} />
             </div>
          </div>
        </div>
      </div>
      
      <div>
        <label className="block text-xs font-medium text-[#374151] mb-1">Email</label>
         <input 
            name="email" 
            type="email" 
            required 
            className="w-full px-3 py-2 text-sm rounded-lg border border-[#D1D5DB] focus:ring-1 focus:ring-[#2563EB] focus:border-[#2563EB] outline-none text-[#111827] placeholder-[#6B7280] transition-colors" 
            placeholder="john@example.com" 
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-[#374151] mb-1">Phone Number</label>
        <div className="flex relative">
          
          {/* Custom Country Selector */}
          <div className="relative">
            <button
                type="button"
                className="h-[38px] px-3 flex items-center gap-2 bg-gray-50 border border-r-0 border-[#D1D5DB] rounded-l-lg hover:bg-gray-100 transition-colors focus:ring-1 focus:ring-[#2563EB] z-10"
                onClick={() => setIsCountryDropdownOpen(!isCountryDropdownOpen)}
            >
                <img 
                    src={`https://flagcdn.com/w40/${selectedCountry.iso.toLowerCase()}.png`}
                    srcSet={`https://flagcdn.com/w80/${selectedCountry.iso.toLowerCase()}.png 2x`}
                    width="24"
                    height="16"
                    alt={selectedCountry.country}
                    className="object-contain"
                />
                <span className="text-sm text-[#374151] font-medium">{selectedCountry.code}</span>
                <ChevronDown size={14} className="text-gray-500" />
            </button>

            {isCountryDropdownOpen && (
                <div className="absolute top-11 left-0 w-64 max-h-60 bg-white border border-gray-200 rounded-lg shadow-xl z-50 overflow-hidden flex flex-col">
                    <div className="p-2 border-b border-gray-100 bg-gray-50/50 sticky top-0">
                        <div className="relative">
                            <Search className="absolute left-2 top-2 text-gray-400 w-4 h-4" />
                            <input 
                                type="text"
                                className="w-full pl-8 pr-3 py-1.5 text-sm border border-gray-200 rounded-md focus:outline-none focus:border-blue-500"
                                placeholder="Search country..."
                                value={countrySearch}
                                onChange={(e) => setCountrySearch(e.target.value)}
                                autoFocus
                            />
                        </div>
                    </div>
                    <div className="overflow-y-auto flex-1">
                        {filteredCountries.length === 0 ? (
                            <div className="p-3 text-sm text-gray-500 text-center">No countries found</div>
                        ) : (
                            filteredCountries.map(c => (
                                <button
                                    key={c.iso}
                                    type="button"
                                    className="w-full text-left px-4 py-2 hover:bg-blue-50 flex items-center gap-3 transition-colors border-b border-gray-50 last:border-0"
                                    onClick={() => {
                                        setSelectedCountry(c);
                                        setPhoneNumber(""); // Reset phone on country change to strict validation match
                                        setIsCountryDropdownOpen(false);
                                        setCountrySearch("");
                                    }}
                                >
                                    <img 
                                        src={`https://flagcdn.com/w40/${c.iso.toLowerCase()}.png`}
                                        srcSet={`https://flagcdn.com/w80/${c.iso.toLowerCase()}.png 2x`}
                                        width="24"
                                        height="16"
                                        alt={c.country}
                                        className="object-contain shrink-0"
                                    />
                                    <div className="flex flex-col">
                                        <span className="text-sm font-medium text-gray-800">{c.country}</span>
                                        <span className="text-xs text-gray-500">{c.code} • {c.maxDigits} digits</span>
                                    </div>
                                    {selectedCountry.iso === c.iso && (
                                        <Check className="ml-auto w-4 h-4 text-blue-600" />
                                    )}
                                </button>
                            ))
                        )}
                    </div>
                </div>
            )}
            {/* Overlay to close dropdown */}
            {isCountryDropdownOpen && (
                <div className="fixed inset-0 z-0" onClick={() => setIsCountryDropdownOpen(false)} />
            )}
          </div>

          <input 
            name="phone_display" // different name so it doesn't get picked up automatically if we don't want it to
            type="tel" 
            required 
            value={phoneNumber}
            onChange={handlePhoneChange}
            className="flex-1 px-3 py-2 text-sm rounded-r-lg border border-[#D1D5DB] focus:ring-1 focus:ring-[#2563EB] focus:border-[#2563EB] outline-none text-[#111827] placeholder-[#6B7280] transition-colors" 
            placeholder={`${selectedCountry.maxDigits} digits`}
          />
        </div>
        <p className="text-[10px] text-gray-500 mt-1 ml-1">
             Format: {selectedCountry.code} + {selectedCountry.maxDigits} digits
        </p>
      </div>

      <div>
        <label className="block text-xs font-medium text-[#374151] mb-1">Password</label>
        <div className="relative">
         <input 
            name="password" 
            type={showPassword ? "text" : "password"} 
            required 
            className="w-full pl-3 pr-10 py-2 text-sm rounded-lg border border-[#D1D5DB] focus:ring-1 focus:ring-[#2563EB] focus:border-[#2563EB] outline-none text-[#111827] placeholder-[#6B7280] transition-colors" 
            placeholder="••••••••" 
          />
          <button
            type="button"
            className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-500 hover:text-gray-700"
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
      </div>

      <button 
        type="submit" 
        disabled={isLoading}
        className="w-full bg-[#2563EB] text-white font-bold py-3 rounded-lg hover:bg-blue-700 transition-colors shadow-sm mt-4 disabled:opacity-70 flex justify-center items-center"
      >
        {isLoading ? <Loader2 className="animate-spin w-5 h-5" /> : "Create Account"}
      </button>
    </form>
  );
}

// Utility to get flag emoji removed in favor of CDN images

