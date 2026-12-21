import Image from "next/image";
import Link from "next/link";

interface ProductCardProps {
  id: string;
  title: string;
  price: number;
  image?: string;
  condition: string;
  location: string;
  views?: number;
}

export default function ProductCard({
  id,
  title,
  price,
  image,
  condition,
  location,
  views = 0,
}: ProductCardProps) {
  const formattedPrice = new Intl.NumberFormat("en-BD", {
    maximumFractionDigits: 2,
  }).format(price);

  return (
    <Link
      href={`/listings/${id}`}
      className="group min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-xl"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
        {image ? (
          <Image
            src={image}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            alt={title}
            loading="lazy"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm font-semibold text-slate-400">
            No image
          </div>
        )}

        <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold capitalize text-slate-700 shadow-sm">
          {condition}
        </span>
      </div>

      <div className="p-3 sm:p-4">
        <h3 className="line-clamp-1 text-sm font-semibold text-slate-900 group-hover:text-indigo-600 sm:text-base">
          {title}
        </h3>

        <p className="mt-2 text-lg font-bold text-indigo-600 sm:text-xl">
          BDT {formattedPrice}
        </p>

        <div className="mt-3 flex items-center justify-between gap-2 text-xs text-slate-500">
          <span className="min-w-0 truncate">{location}</span>
          <span className="shrink-0">{views} views</span>
        </div>
      </div>
    </Link>
  );
}