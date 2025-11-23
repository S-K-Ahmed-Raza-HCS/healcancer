import Link from 'next/link';
import { ChevronRight } from 'lucide-react';

export default function AudienceGrid() {
  const audiences = [
    { title: "Insurers", text: "A value-add solution for your policy holders.", link: "Learn more", active: true },
    { title: "Employers", text: "Offering a potentially life-saving benefit.", link: "Read more", active: true },
    { title: "Intermediaries", text: "Covering cancer care in your portfolio.", link: "Learn more", active: true },
    { title: "Healthcare", text: "Solutions for private healthcare providers.", link: "Read more", active: true },
  ];

  return (
    <section id="audience-grid" className="py-20 md:py-28 bg-brand-lime">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-black text-slate-900 mb-4">
            We're ready to provide the <span className="relative inline-block">solution<span className="absolute bottom-1 left-0 w-full h-1 bg-slate-900"></span></span> you need
          </h2>
          <p className="text-gray-700 text-lg">
            Find out how we can work with your organisation
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {audiences.map((item, index) => (
            <div key={index} className="bg-brand-cream p-8 rounded-lg shadow-sm flex flex-col h-full text-center items-center">
              <h3 className="text-2xl font-black text-slate-900 mb-4">{item.title}</h3>
              <p className="text-gray-700 mb-8 flex-1">{item.text}</p>
              {item.active ? (
                  <Link href="#" className="bg-slate-800 text-white px-6 py-3 rounded-md font-bold text-sm hover:bg-slate-700 transition-colors w-full">
                    {item.link}
                  </Link>
              ) : (
                  <button disabled className="bg-gray-400 text-white px-6 py-3 rounded-md font-bold text-sm cursor-not-allowed w-full">
                    {item.link}
                  </button>
              )}
            </div>
          ))}
        </div>
        
        {/* <div className="flex justify-end mt-12">
            <button className="bg-slate-900 text-white px-6 py-3 rounded-full font-bold flex items-center shadow-lg hover:bg-slate-800 transition-colors">
                <ChevronRight className="h-5 w-5 mr-2 rotate-180" />
                talk to us
                <ChevronRight className="h-5 w-5 ml-2" />
            </button>
        </div> */}
      </div>
    </section>
  );
}
