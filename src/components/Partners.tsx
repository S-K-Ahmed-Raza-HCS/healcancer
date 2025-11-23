import Image from 'next/image';

export default function Partners() {
  const partners = [
    { name: "Unum", logo: "https://placehold.co/150x60?text=Unum" },
    { name: "Amethyst", logo: "https://placehold.co/150x60?text=Amethyst" },
    { name: "Meta", logo: "https://placehold.co/150x60?text=Meta" },
    { name: "Benenden", logo: "https://placehold.co/150x60?text=Benenden" },
    { name: "Brewers", logo: "https://placehold.co/150x60?text=Brewers" },
  ];

  return (
    <section id="partners" className="bg-brand-beige py-20 md:py-28">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h2 className="text-4xl md:text-5xl font-black text-slate-900 mb-4">Who we work with</h2>
        <p className="text-gray-600 text-lg mb-12">
          Trusted by partners across multiple industries
        </p>
        
        {/* Logos */}
        <div className="flex flex-wrap justify-center gap-6">
          {partners.map((partner, index) => (
             <div key={index} className="bg-brand-cream rounded-lg shadow-sm p-6 flex items-center justify-center w-48 h-24 hover:shadow-md transition-shadow">
                <Image 
                    src={partner.logo} 
                    alt={partner.name} 
                    width={120} 
                    height={50} 
                    className="object-contain opacity-80 hover:opacity-100 transition-opacity"
                    unoptimized
                />
             </div>
          ))}
        </div>
      </div>
    </section>
  );
}
