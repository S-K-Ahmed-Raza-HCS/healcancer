interface ProductDetailsProps {
  description: string;
  benefits: string[];
  dosage: string;
  safety: string[];
}

export default function ProductDetails({ description, benefits, dosage, safety }: ProductDetailsProps) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 md:p-8 space-y-10 shadow-sm">
      
      {/* Description */}
      <section>
        <h2 className="text-xl md:text-2xl font-extrabold text-slate-900 mb-4 tracking-tight">Information about the Product</h2>
        <p className="text-slate-600 text-sm md:text-base leading-relaxed font-medium">
          {description}
        </p>
      </section>

      {/* Benefits */}
      <section>
        <h3 className="text-lg font-bold text-slate-800 mb-4">Key Benefits</h3>
        <ul className="space-y-3 pl-1">
          {benefits.map((benefit, idx) => (
            <li key={idx} className="flex items-start text-sm md:text-base text-slate-600 font-medium">
              <span className="mr-3 text-pink-500 font-extrabold leading-none">•</span>
              <span className="leading-snug">{benefit}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Dosage */}
      <section className="bg-slate-50 rounded-xl p-5 border border-slate-100">
        <h3 className="text-base font-bold text-slate-800 mb-2">Usage / Dosage Direction</h3>
        <p className="text-slate-600 text-sm md:text-base font-medium">{dosage}</p>
      </section>

      {/* Safety */}
      <section>
        <h3 className="text-lg font-bold text-slate-800 mb-4 text-red-700">Safety Information</h3>
        <ul className="space-y-3 pl-1">
          {safety.map((item, idx) => (
            <li key={idx} className="flex items-start text-sm md:text-base text-slate-600 font-medium">
              <span className="mr-3 text-red-500 font-extrabold leading-none">•</span>
              <span className="leading-snug">{item}</span>
            </li>
          ))}
        </ul>
      </section>
      
    </div>
  );
}
