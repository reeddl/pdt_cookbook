"use client";

import { useMemo, useState } from "react";
import { RecipeCard } from "@/components/recipes/RecipeCard";
import { CloseIcon, SearchIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";

export interface BrowserRecipe {
  id: string;
  title: string;
  category: string;
  tags: string[];
  photoUrl: string | null;
  submitterName: string;
  submittedById: string | null;
}

/**
 * The All recipes grid with a search box and category chips above it. On
 * phones these are the way in to the collection (the sidebar is desktop
 * only), so they sit at the top of the page instead of behind a menu. From
 * `sm` up the sidebar already has search, so the bar is hidden there.
 */
export function RecipeBrowser({ recipes }: { recipes: BrowserRecipe[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string | null>(null);

  const categories = useMemo(
    () => Array.from(new Set(recipes.map((r) => r.category))).sort((a, b) => a.localeCompare(b)),
    [recipes]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return recipes.filter((r) => {
      if (category && r.category !== category) return false;
      if (!q) return true;
      return (
        r.title.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q) ||
        r.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [recipes, query, category]);

  const chip =
    "shrink-0 rounded-full px-3.5 min-h-9 text-body-medium transition-colors ring-1 ring-inset";

  return (
    <div>
      <div className="mb-5 space-y-3 sm:hidden">
        <div className="relative">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-text-secondary" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search recipes"
            placeholder="Search recipes or tags"
            // 16px so iOS doesn't zoom the page when the field is focused.
            className="h-11 w-full rounded-full bg-background-tertiary-default pr-11 pl-10 text-base text-text-primary ring-2 ring-inset ring-transparent outline-none placeholder:text-text-tertiary focus:ring-border-button-active [&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute top-1/2 right-0 inline-flex size-11 -translate-y-1/2 items-center justify-center text-text-secondary"
            >
              <CloseIcon />
            </button>
          )}
        </div>
        {categories.length > 1 && (
          <div
            role="group"
            aria-label="Filter by category"
            className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]"
          >
            {[null, ...categories].map((c) => {
              const selected = category === c;
              return (
                <button
                  key={c ?? "all"}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setCategory(c)}
                  className={cn(
                    chip,
                    selected
                      ? "bg-button-ghost-background text-button-ghost-foreground ring-transparent"
                      : "bg-background-primary-default text-text-secondary ring-separator-border"
                  )}
                >
                  {c ?? "All"}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {filtered.length === 0 ? (
        <p className="text-body-regular text-text-secondary">
          No recipes match.{" "}
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setCategory(null);
            }}
            className="text-button-ghost-foreground underline"
          >
            Show all
          </button>
        </p>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2">
          {filtered.map((recipe) => (
            <RecipeCard
              key={recipe.id}
              id={recipe.id}
              title={recipe.title}
              category={recipe.category}
              photoUrl={recipe.photoUrl}
              submitterName={recipe.submitterName}
              submittedById={recipe.submittedById}
            />
          ))}
        </div>
      )}
    </div>
  );
}
