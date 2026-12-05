import { getPublishedRecipes } from "@/lib/recipes";
import { RecipeBrowser } from "@/components/recipes/RecipeBrowser";

export default async function RecipesPage() {
  const recipes = await getPublishedRecipes();

  return (
    <div>
      <h1 className="mb-6 text-title-1-semibold text-text-primary max-sm:mb-4">All recipes</h1>
      {recipes.length === 0 ? (
        <p className="text-body-regular text-text-secondary">
          No recipes have been published yet — check back soon.
        </p>
      ) : (
        <RecipeBrowser
          recipes={recipes.map((r) => ({
            id: r.id,
            title: r.title,
            category: r.category,
            tags: r.tags,
            photoUrl: r.photoUrl,
            submitterName: r.submitterName,
            submittedById: r.submittedById,
          }))}
        />
      )}
    </div>
  );
}
