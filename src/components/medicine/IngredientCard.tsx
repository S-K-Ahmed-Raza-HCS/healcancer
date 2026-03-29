import Image from "next/image";

interface IngredientCardProps {
  name: string;
  description: string;
  image: string;
}

export default function IngredientCard({ name, description, image }: IngredientCardProps) {
  return (
    <div className="bg-amber-50/50 rounded-2xl border border-amber-100/60 p-5 flex flex-col md:flex-row items-center md:items-start gap-5 shadow-sm hover:shadow-md transition-shadow">
      <div className="w-24 h-24 relative rounded-xl overflow-hidden bg-white border border-amber-100 p-2 shrink-0">
        <Image 
          src={`/images/${image}.webp`} 
          alt={name} 
          fill 
          className="object-contain" 
        />
      </div>
      <div className="text-center md:text-left flex-1">
        <h4 className="font-extrabold text-slate-800 mb-2">{name}</h4>
        <p className="text-sm font-medium text-slate-600 leading-relaxed">{description}</p>
      </div>
    </div>
  );
}
