import Image from "next/image";

interface CategoryCardProps {
  name: string;
  image?: string;
  active?: boolean;
  onClick: () => void;
}

export default function CategoryCard({
  name,
  image,
  active = false,
  onClick,
}: CategoryCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`group min-w-0 overflow-hidden rounded-2xl border bg-white text-left transition duration-300 hover:-translate-y-1 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
        active
          ? "border-indigo-500 ring-2 ring-indigo-100"
          : "border-slate-200"
      }`}
    >
      <div className="relative h-24 overflow-hidden bg-indigo-50 sm:h-28">
        {image ? (
          <Image
            src={image}
            alt={name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 16vw"
            className="object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm font-semibold text-indigo-400">
            {name}
          </div>
        )}
      </div>

      <div className="p-3 sm:p-4">
        <p className="truncate text-sm font-bold text-slate-800">{name}</p>
        <p className="mt-1 text-xs text-slate-500">Explore products</p>
      </div>
    </button>
  );
}