import Link from 'next/link';

export default function HealthcareHero() {
  return (
    <section id="healthcare-hero" className="bg-brand-purple min-h-[85vh] flex items-center justify-center pt-20">
      <div className="max-w-4xl mx-auto text-center px-4 z-10">
        <h1 className="text-4xl md:text-6xl font-black text-slate-900 leading-tight tracking-tight mb-8">
          Beyond treatment: <br />
          Cancer solutions that <br />
          <span className="relative inline-block px-2">
            complement
            <span className="absolute bottom-1 left-0 w-full h-1.5 bg-slate-900"></span>
          </span> your care
        </h1>
        <p className="text-lg md:text-xl text-slate-800 font-medium mb-10 max-w-3xl mx-auto leading-relaxed">
          Evidence-based cancer solutions that improve patient outcomes and deliver measurable value
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <Link
            href="#"
            className="bg-slate-900 text-white px-8 py-4 rounded-md font-bold text-lg hover:bg-slate-800 transition-colors shadow-lg"
          >
            Talk to our team
          </Link>
        </div>
      </div>
    </section>
  );
}
