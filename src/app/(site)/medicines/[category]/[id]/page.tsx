import { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";
import ImageGallery from "@/components/medicine/ImageGallery";
import ProductInfo from "@/components/medicine/ProductInfo";
import PurchaseCard from "@/components/medicine/PurchaseCard";
import ProductDetails from "@/components/medicine/ProductDetails";
import RatingsSection from "@/components/medicine/RatingsSection";
import IngredientCard from "@/components/medicine/IngredientCard";
import MedicineSidebarExtras from "@/components/medicine/MedicineSidebarExtras";

// Simulated mock data store for Phase 1
const mockData = {
  id: "1",
  name: "Whey Protein Powder 1 - Core Build",
  brand: "HealthBrand",
  category: "fitness",
  images: [
    "protein powder 1",
    "protein powder 2",
    "protein powder 3"
  ],
  price: 638,
  originalPrice: 699,
  discount: 9,
  rating: 4.5,
  reviews: 419,
  stock: true,
  badge: "Bestseller",

  highlights: [
    "Boosts total core energy",
    "Supports active muscle recovery",
    "Improves daily metabolism"
  ],

  description: "A premium protein supplement engineered for athletes and active individuals. It aids in deep muscle recovery, bolsters metabolic health, and helps provide a sustainable energy boost throughout the day without heavy crashing.",

  ingredients: [
    {
      name: "Whey Protein Isolate",
      description: "Fast-absorbing protein matrix that rapidly delivers essential amino acids to muscles, supporting immediate recovery post-workout.",
      image: "protein powder 1"
    }
  ],

  benefits: [
    "Rapidly improves comprehensive strength",
    "Enhances tissue and cellular recovery",
    "Supports healthy weight management alongside diet"
  ],

  dosage: "Take 1 scoop daily mixed thoroughly with 250ml of milk or water. Best consumed within 45 minutes after intense exercise.",

  safety: [
    "Consult your physician before use if you have any pre-existing medical conditions.",
    "Do not exceed the daily recommended dosage.",
    "Keep stored safely out of reach of children in a cool, dry place."
  ]
};

async function getProductById(id: string) {
  // Simulate fetching from an API using the mock
  return mockData;
}

type Props = {
  params: Promise<{ category: string; id: string }>;
};

export async function generateMetadata(props: Props): Promise<Metadata> {
  const params = await props.params;
  const product = await getProductById(params.id);
  
  return {
    title: `${product.name} | Buy Online - Heal Cancer Pharmacy`,
    description: `Detailed information, benefits, and usage for ${product.name}. Check our best prices and genuine reviews.`,
  };
}

export default async function MedicineDetailPage(props: Props) {
  const params = await props.params;
  const product = await getProductById(params.id);
  const categoryTitle = params.category.split("-").map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(" ");

  return (
    <main className="min-h-screen bg-slate-50/40 pb-20">
      
      {/* Breadcrumb Header block */}
      <div className="bg-white border-b border-slate-200 py-4 sticky top-0 md:static z-40 shadow-sm md:shadow-none">
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          <nav className="flex items-center text-xs md:text-sm font-bold text-slate-500 whitespace-nowrap overflow-x-auto scrollbar-hide py-1">
             <Link href="/" className="flex items-center hover:text-pink-600 transition-colors">
               <Home className="w-4 h-4 mr-1.5" /> Home
             </Link>
             <ChevronRight className="w-4 h-4 mx-2 text-slate-300 shrink-0" />
             <Link href="/medicines" className="hover:text-pink-600 transition-colors">Medicines</Link>
             <ChevronRight className="w-4 h-4 mx-2 text-slate-300 shrink-0" />
             <Link href={`/medicines/${params.category}`} className="hover:text-pink-600 transition-colors">{categoryTitle}</Link>
             <ChevronRight className="w-4 h-4 mx-2 text-slate-300 shrink-0" />
             <span className="text-slate-900 truncate max-w-[200px] md:max-w-none">
               {product.name}
             </span>
          </nav>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-6 py-6 md:py-8">
        
        {/* TOP LEVEL OVERVIEW */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start mb-12">
           {/* LEFT: Gallery (Col Span 5) */}
           <div className="lg:col-span-5 h-[350px] md:h-[450px]">
             <ImageGallery images={product.images} productName={product.name} />
           </div>

           {/* CENTER: Info (Col Span 4) */}
           <div className="lg:col-span-4 lg:sticky lg:top-24">
             <ProductInfo 
                name={product.name}
                brand={product.brand}
                rating={product.rating}
                reviews={product.reviews}
                category={categoryTitle}
                highlights={product.highlights}
             />
           </div>

           {/* RIGHT: Action (Col Span 3) - Stacked right after info on mobile, but before details! */}
           <div className="lg:col-span-3 lg:sticky lg:top-24 w-full order-first mb-6 lg:mb-0 lg:order-last">
             <PurchaseCard 
                id={product.id}
                name={product.name}
                image={product.images[0]}
                price={product.price}
                originalPrice={product.originalPrice}
                discount={product.discount}
                stock={product.stock}
             />
             
             {/* Small screen mobile extras */}
             <div className="block lg:hidden mt-6">
                <MedicineSidebarExtras />
             </div>
           </div>
        </div>

        {/* BOTTOM CONTENT AREA */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          
          <div className="lg:col-span-9 space-y-8">
             {/* Descriptions */}
             <ProductDetails 
               description={product.description}
               benefits={product.benefits}
               dosage={product.dosage}
               safety={product.safety}
             />

             {/* Dynamic Ingredients List */}
             {product.ingredients && product.ingredients.length > 0 && (
               <div className="bg-white rounded-2xl border border-slate-200 p-6 md:p-8 shadow-sm">
                 <h2 className="text-xl md:text-2xl font-extrabold text-slate-900 mb-6 tracking-tight">Key Ingredients</h2>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                   {product.ingredients.map((ing, idx) => (
                     <IngredientCard 
                        key={idx}
                        name={ing.name}
                        description={ing.description}
                        image={ing.image}
                     />
                   ))}
                 </div>
               </div>
             )}

             {/* Ratings */}
             <RatingsSection rating={product.rating} reviews={product.reviews} />
             
             {/* Footer Legal Area directly below contents */}
             <div className="bg-slate-100 rounded-2xl p-6 text-xs text-slate-500 space-y-4 border border-slate-200/50 mt-12 mb-8 lg:mb-0">
               <div>
                 <strong className="text-slate-700 block mb-1 uppercase tracking-wide">Manufacturer Details</strong>
                 <p className="font-medium font-medium">SuperHealth Pharmaceuticals Ltd, Plot 14, Health Park, New Delhi, India 110020</p>
               </div>
               <div>
                 <strong className="text-slate-700 block mb-1 uppercase tracking-wide">Marketer Details</strong>
                 <p className="font-medium">HealCancer Retail India Pvt Ltd, Block C, Mumbai, India 400001</p>
               </div>
               <div>
                 <strong className="text-slate-700 block mb-1 uppercase tracking-wide">Country of Origin</strong>
                 <p className="font-medium">India</p>
               </div>
               <hr className="border-slate-200" />
               <p className="italic leading-relaxed">
                 Disclaimer: The price displayed is inclusive of all taxes. Any alternative fees or discounts applied during checkout will be clearly displayed before completing your purchase. All information serves educational purposes.
               </p>
             </div>

          </div>

          <div className="lg:col-span-3 lg:sticky lg:top-24 hidden lg:block">
            {/* Extended side widgets, hidden on mobile so they don't clutter bottom because they're already pushed to the top block */}
            <MedicineSidebarExtras />
          </div>

        </div>

      </div>
    </main>
  );
}
