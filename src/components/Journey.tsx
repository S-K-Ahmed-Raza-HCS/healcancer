export default function Journey() {
  return (
    <section id="journey" className="pt-20 pb-10 lg:pt-28 lg:pb-10 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
            From Uncertainty to Clinical Path in Minutes
          </h2>
          <p className="text-slate-600">
            A structured timeline that guides patients safely at every intersection of their recovery journey.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-6 xl:gap-8 relative">
          <div className="space-y-3 relative">
            <p className="text-5xl font-black text-slate-200">01</p>
            <h4 className="text-lg font-bold text-slate-900">Enter Symptoms</h4>
            <p className="text-sm text-slate-500">
              Submit a short survey through WhatsApp or our application within 3–5 minutes.
            </p>
          </div>
          <div className="space-y-3 relative">
            <p className="text-5xl font-black text-slate-200">02</p>
            <h4 className="text-lg font-bold text-slate-900">AI Risk Bucket</h4>
            <p className="text-sm text-slate-500">
              Receive an instant risk classification along with clear test recommendations.
            </p>
          </div>
          <div className="space-y-3 relative">
            <p className="text-5xl font-black text-slate-200">03</p>
            <h4 className="text-lg font-bold text-slate-900">Clarity Report</h4>
            <p className="text-sm text-slate-500">
              Get a 2-page summary mapping cost parameters and government scheme options.
            </p>
          </div>
          <div className="space-y-3 relative">
            <p className="text-5xl font-black text-slate-200">04</p>
            <h4 className="text-lg font-bold text-slate-900">Second Opinion</h4>
            <p className="text-sm text-slate-500">
              Consult virtual tumor boards for critical dose validation and cost control steps.
            </p>
          </div>
          <div className="space-y-3 relative sm:col-span-2 lg:col-span-1">
            <p className="text-5xl font-black text-slate-200">05</p>
            <h4 className="text-lg font-bold text-slate-900">Continuum Care</h4>
            <p className="text-sm text-slate-500">
              Benefit from ongoing health profiling, nutritional updates, and regular progress reports.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
