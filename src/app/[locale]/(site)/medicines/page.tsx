import MedicineSearchBar from "@/components/medicine/MedicineSearchBar";
import HealthCategoryCard from "@/components/medicine/HealthCategoryCard";
import MedicineCard from "@/components/medicine/MedicineCard";
import BrandCard from "@/components/medicine/BrandCard";
import ScrollableSection from "@/components/medicine/ScrollableSection";
import { MoveRight } from "lucide-react";
import { Metadata } from "next";
import { buildLocaleAlternates } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: "Buy Medicines Online | Health Products - Heal Cancer",
    description: "Search and explore medicines, health checkups, and healthcare products for complete care.",
    alternates: buildLocaleAlternates(locale, '/medicines'),
  };
}

const CATEGORIES = [
  { title: "Diabetes", imageUrl: "/images/diabetes.webp"},
  { title: "Heart Care", imageUrl: "/images/heart_carre.webp"},
  { title: "Stomach Care", imageUrl: "/images/stomatch_pain.jpg"},
  { title: "Liver Care", imageUrl: "/images/liver_pain.jpg"},
  { title: "Bone, Joint & Muscle Care", imageUrl: "/images/knee_bone_joint_pain.jpg"},
  { title: "Kidney Care", imageUrl: "/images/kidney_image.jpg"},
  { title: "Derma Care", imageUrl: "/images/dermo_care.jpg"},
  { title: "Respiratory Care", imageUrl: "/images/respiratory_care.jpg"},
  { title: "Eye Care", imageUrl: "/images/eye_care.jpg"},
];

const PACKAGES = [
  { title: "Comprehensive Gold Full Body Checkup", brand: "Tata 1mg Labs", price: 2249, originalPrice: 4498, discountBadge: "50% off" },
  { title: "Good Health Silver Package", brand: "Tata 1mg Labs", price: 699, originalPrice: 1398, discountBadge: "50% off" },
  { title: "Comprehensive Silver Full Body Checkup", brand: "Tata 1mg Labs", price: 1899, originalPrice: 3798, discountBadge: "50% off" },
  { title: "Comprehensive Platinum Full Body Checkup", brand: "Tata 1mg Labs", price: 3599, originalPrice: 7198, discountBadge: "50% off" },
  { title: "Good Health Platinum Package", brand: "Tata 1mg Labs", price: 1499, originalPrice: 2998, discountBadge: "50% off" },
];

const BRANDS = [
  "Organic India", "Dr. Morepen", "Himalaya", "Wellman", "Zandu", "Protinex", "Miduty", "Tejasya", "Tata 1mg"
];

export default function MedicinesPage() {
  return (
    <main className="min-h-screen pb-20 bg-white">
      {/* Hero Search Section */}
      <section className="bg-gradient-to-b from-brand-beige/50 to-white py-14 md:py-20 px-4 overflow-hidden relative border-b border-brand-beige">
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <h1 className="text-3xl md:text-5xl font-extrabold text-slate-800 mb-5 tracking-tight">
            Your Trusted Online <span className="text-pink-600">Health Pharmacy</span>
          </h1>
          <p className="text-slate-500 mb-10 text-lg md:text-xl font-medium max-w-2xl mx-auto">
            Search top quality medicines, health products, and full body checkups at your convenience.
          </p>
          <MedicineSearchBar />
        </div>
        <div className="absolute top-0 right-0 -mt-20 -mr-20 w-80 h-80 bg-pink-100 rounded-full blur-3xl opacity-50 pointer-events-none" />
        <div className="absolute bottom-0 left-0 -mb-20 -ml-20 w-80 h-80 bg-brand-lime rounded-full blur-3xl opacity-30 pointer-events-none" />
      </section>

      {/* Shop by Health Concerns */}
      <section className="py-6 md:py-6 max-w-7xl mx-auto px-4 md:px-6">
        <div className="flex items-center justify-between mb-8 md:mb-10">
          <h2 className="text-2xl md:text-3xl font-bold text-slate-800 tracking-tight">
            Shop by health concerns
          </h2>
        </div>
        <ScrollableSection
          wrapperClassName="-mx-4 px-4 md:mx-0 md:px-0"
          innerClassName="flex overflow-x-auto snap-x gap-4 md:grid md:grid-cols-5 lg:grid-cols-9 md:overflow-visible"
          hideArrowsOnMedium
        >
          {CATEGORIES.map((cat, idx) => {
            const slug = encodeURIComponent(cat.title.toLowerCase().replace(/[\s,]+/g, '-'));
            return (
              <div key={idx} className="snap-start shrink-0">
                <HealthCategoryCard title={cat.title} imageUrl={cat.imageUrl} href={`/medicines/${slug}`} />
              </div>
            );
          })}
        </ScrollableSection>
      </section>

      {/* Full body health checkups */}
      <section className="py-6 md:py-6 max-w-7xl mx-auto px-4 md:px-6 relative">
        <div className="absolute top-0 left-4 right-4 md:left-6 md:right-6 h-px bg-slate-100" />
        <div className="flex items-center justify-between mb-8 md:mb-10 pt-4">
          <h2 className="text-2xl md:text-3xl font-bold text-slate-800 tracking-tight">
            Full body health checkups
          </h2>
          <button className="group text-pink-600 font-semibold text-sm md:text-base flex items-center hover:text-pink-700 transition px-3 py-1.5 rounded-lg hover:bg-pink-50">
            See all <MoveRight className="w-4 h-4 md:w-5 md:h-5 ml-1.5 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
        <ScrollableSection
          wrapperClassName="-mx-4 px-4 md:mx-0 md:px-0"
          innerClassName="flex overflow-x-auto snap-x gap-6 md:gap-8"
        >
          {PACKAGES.map((pkg, idx) => (
            <div key={idx} className="snap-start shrink-0">
              <MedicineCard
                title={pkg.title}
                brand={pkg.brand}
                price={pkg.price}
                originalPrice={pkg.originalPrice}
                discountBadge={pkg.discountBadge}
              />
            </div>
          ))}
        </ScrollableSection>
      </section>

      {/* Featured brands */}
      <section className="py-6 md:py-6 max-w-7xl mx-auto px-4 md:px-6 relative">
        <div className="absolute top-0 left-4 right-4 md:left-6 md:right-6 h-px bg-slate-100" />
        <div className="flex items-center justify-between mb-8 md:mb-10 pt-4">
          <h2 className="text-2xl md:text-3xl font-bold text-slate-800 tracking-tight">
            Featured brands
          </h2>
          <button className="group text-pink-600 font-semibold text-sm md:text-base flex items-center hover:text-pink-700 transition px-3 py-1.5 rounded-lg hover:bg-pink-50">
            See all <MoveRight className="w-4 h-4 md:w-5 md:h-5 ml-1.5 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
        <ScrollableSection
          wrapperClassName="-mx-4 px-4 md:mx-0 md:px-0"
          innerClassName="flex overflow-x-auto snap-x gap-6 md:gap-8"
        >
          {BRANDS.map((brand, idx) => (
            <div key={idx} className="snap-start shrink-0">
              <BrandCard name={brand} />
            </div>
          ))}
        </ScrollableSection>
      </section>
    </main>
  );
}
