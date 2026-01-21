import { Star } from 'lucide-react';

export default function Testimonials() {
  return (
    <section id="testimonials" className="bg-brand-beige py-20 md:py-28">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-5xl font-black text-slate-900 mb-4">Patient feedback</h2>
          <p className="text-gray-600 text-lg">
            Independent reviews from iWantGreatCare – The trusted site for healthcare reviews
          </p>
        </div>

        <div className="flex flex-col md:flex-row gap-8 items-center justify-center">
          {/* Badge Side */}
          <div className="flex-shrink-0">
             <div className="bg-white p-4 rounded-lg shadow-sm">
                {/* Placeholder for the badge image */}
                <div className="w-48 h-48 bg-teal-50 rounded-md flex flex-col items-center justify-center text-center border-2 border-teal-500">
                    <span className="text-teal-700 font-bold text-lg">Certificate</span>
                    <span className="text-teal-600 text-sm">of Excellence</span>
                    <div className="flex my-2">
                        {[...Array(5)].map((_, i) => (
                            <Star key={i} className="h-4 w-4 text-yellow-400 fill-current" />
                        ))}
                    </div>
                    <span className="bg-teal-600 text-white px-3 py-1 rounded-full text-xs font-bold">2025</span>
                    <span className="text-teal-500 text-xs mt-2">iWantGreatCare</span>
                </div>
             </div>
          </div>

          {/* Quote Side */}
          <div className="bg-brand-cream p-8 md:p-12 rounded-lg shadow-sm max-w-3xl flex-1">
             <div className="flex justify-center mb-6">
                {[...Array(5)].map((_, i) => (
                   <Star key={i} className="h-6 w-6 text-slate-800 fill-current" />
                ))}
             </div>
             <blockquote className="text-lg md:text-xl text-gray-700 leading-relaxed text-center mb-6">
               "Heal Cancer is, without question, one of the most profoundly supportive services I've ever encountered—and for anyone navigating cancer or any similarly brutal road, I could not recommend them more highly. For two years, Margarida walked beside me, not just offering knowledge and medical insight—though hers was encyclopaedic—but offering true human care. She made my life better in countless, immeasurable ways, through knowing what I needed before I could even articulate it."
             </blockquote>
             <div className="text-center text-slate-900 font-bold text-sm">
               21st June 2025
             </div>
          </div>
        </div>
      </div>
    </section>
  );
}
