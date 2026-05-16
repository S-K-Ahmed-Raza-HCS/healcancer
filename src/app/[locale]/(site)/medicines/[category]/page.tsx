import { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";
import ProductCard from "@/components/medicine/ProductCard";

type Props = {
  params: Promise<{ category: string }>;
};

export async function generateMetadata(props: Props): Promise<Metadata> {
  const params = await props.params;
  const formatTitle = (slug: string) => {
    return slug.replace(/-/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());
  };
  return {
    title: `${formatTitle(params.category)} Medicines - Heal Cancer`,
    description: `Browse our extensive collection of medicines and health products for ${formatTitle(params.category)}.`,
  };
}

// Simulated mock data store
const mockProducts = [
  {
    id: "1",
    name: "Whey Protein Powder 1 - Core Build",
    category: "fitness",
    image: "protein powder 1",
    price: 638,
    originalPrice: 699,
    discount: 9,
    rating: 4.5,
    reviews: 419,
    stock: true,
    badge: null,
  },
  {
    id: "2",
    name: "Advanced Muscle Builder Protein Powder 2",
    category: "fitness",
    image: "protein powder 2",
    price: 379,
    originalPrice: 467,
    discount: 19,
    rating: 4.2,
    reviews: 210,
    stock: false,
    badge: null,
  },
  {
    id: "3",
    name: "Premium Isolated Protein Powder 3",
    category: "fitness",
    image: "protein powder 3",
    price: 227,
    originalPrice: 315,
    discount: 28,
    rating: 4.4,
    reviews: 1637,
    stock: true,
    badge: "Bestseller",
  },
  {
    id: "4",
    name: "Essential Daily Nutrition Powder (Vanilla)",
    category: "fitness",
    image: "protein powder 1",
    price: 1150,
    originalPrice: 1500,
    discount: 23,
    rating: 4.8,
    reviews: 800,
    stock: true,
    badge: "Top Rated",
  },
];

// Mock fetch phase 1 function
async function getProductsByCategory(categorySlug: string) {
  // In Phase 2, this will hit an API filter: `/api/products?category=${categorySlug}`
  // For Phase 1 mock data, since specific category data isn't provided beyond protein powders, 
  // we return the sample array to demonstrate the layout properly across any clicked category.
  return mockProducts;
}

function formatCategoryTitle(slug: string) {
  return slug.split("-").map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(" ");
}

export default async function CategoryMedicinesPage(props: Props) {
  const params = await props.params;
  const categorySlug = params.category;
  const categoryTitle = formatCategoryTitle(categorySlug);
  
  // Await the fetch
  const products = await getProductsByCategory(categorySlug);

  return (
    <main className="min-h-screen bg-slate-50/50 pb-20">
      {/* Breadcrumb Header block */}
      <div className="bg-white border-b border-slate-200 py-6">
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          <nav className="flex items-center text-sm font-medium text-slate-500 mb-4 whitespace-nowrap overflow-x-auto scrollbar-hide">
             <Link href="/" className="flex items-center hover:text-pink-600 transition-colors">
               <Home className="w-4 h-4 mr-1" />
               Home
             </Link>
             <ChevronRight className="w-4 h-4 mx-2 text-slate-300 shrink-0" />
             <Link href="/medicines" className="hover:text-pink-600 transition-colors">
               Medicines
             </Link>
             <ChevronRight className="w-4 h-4 mx-2 text-slate-300 shrink-0" />
             <span className="text-slate-900 font-semibold truncate">
               {categoryTitle}
             </span>
          </nav>
          
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">
              {categoryTitle}
              <span className="text-pink-600"> Medicines</span>
            </h1>
            <span className="text-sm font-medium text-slate-500 bg-slate-100 px-3 py-1 rounded-full w-fit">
              {products.length} Products Found
            </span>
          </div>
        </div>
      </div>

      {/* Grid Layout Section */}
      <section className="max-w-7xl mx-auto px-4 md:px-6 py-8 md:py-12">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-6">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              id={product.id}
              name={product.name}
              image={product.image}
              price={product.price}
              originalPrice={product.originalPrice}
              discount={product.discount}
              rating={product.rating}
              reviews={product.reviews}
              stock={product.stock}
              badge={product.badge}
              category={categorySlug}
            />
          ))}
        </div>

        {/* Empty State Fallback (Not practically hit right now due to standard mock arr return) */}
        {products.length === 0 && (
          <div className="text-center py-20">
             <h3 className="text-xl font-semibold text-slate-800 mb-2">No products found</h3>
             <p className="text-slate-500 max-w-md mx-auto">We couldn't find any items matching this category. Please try checking back later.</p>
          </div>
        )}
      </section>
    </main>
  );
}
