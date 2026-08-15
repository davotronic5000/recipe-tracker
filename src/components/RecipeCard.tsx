import Image from "next/image";
import Link from "next/link";
import type { Recipe } from "@/db/schema";

export default function RecipeCard({ recipe }: { recipe: Recipe }) {
  return (
    <Link
      href={`/recipes/${recipe.slug}`}
      className="parchment-card group flex flex-col overflow-hidden transition-transform hover:-translate-y-1 hover:rotate-[-0.5deg]"
    >
      <div className="relative h-44 w-full bg-void-light/20 overflow-hidden">
        {recipe.headerImageUrl ? (
          <Image
            src={recipe.headerImageUrl}
            alt={recipe.title}
            fill
            className="object-cover transition-transform group-hover:scale-105"
            sizes="(min-width: 768px) 33vw, 100vw"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-eldritch/30 to-tentacle/30 text-4xl">
            🐙
          </div>
        )}
      </div>
      <div className="p-5 flex-1 flex flex-col gap-2">
        <h2 className="font-display text-xl font-bold text-ink leading-tight">{recipe.title}</h2>
        {recipe.description && (
          <p className="text-sm text-ink/70 line-clamp-2">{recipe.description}</p>
        )}
        <div className="mt-auto flex flex-wrap gap-1.5 pt-2">
          {recipe.tags.slice(0, 4).map((tag) => (
            <span
              key={tag}
              className="rounded-full bg-eldritch/15 px-2.5 py-0.5 text-xs font-semibold text-eldritch"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
    </Link>
  );
}
