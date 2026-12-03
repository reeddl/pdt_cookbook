import { test } from "node:test";
import assert from "node:assert/strict";
import { AI_PROMPT_LINE, formatRecipeForAi } from "../format";

const recipe = {
  title: "Grandma's Chili",
  category: "Dinner",
  tags: ["spicy", "freezer friendly"],
  ingredients: "1 lb ground beef\n- 2 cans beans\n• 1 onion, diced\n\n",
  instructions: "Brown the beef.\r\nAdd everything else.\n\n\n\nSimmer 1 hour.  ",
};

test("puts the prompt line first, then the recipe as Markdown", () => {
  assert.equal(
    formatRecipeForAi(recipe),
    [
      AI_PROMPT_LINE,
      "",
      "# Grandma's Chili",
      "",
      "Category: Dinner",
      "Tags: spicy, freezer friendly",
      "",
      "## Ingredients",
      "- 1 lb ground beef",
      "- 2 cans beans",
      "- 1 onion, diced",
      "",
      "## Instructions",
      "Brown the beef.",
      "Add everything else.",
      "",
      "Simmer 1 hour.",
      "",
    ].join("\n")
  );
});

test("leaves out empty tags and sections", () => {
  const text = formatRecipeForAi({ ...recipe, tags: [], ingredients: "  \n", instructions: "" });
  assert.ok(!text.includes("Tags:"));
  assert.ok(!text.includes("## Ingredients"));
  assert.ok(!text.includes("## Instructions"));
  assert.ok(text.includes("Category: Dinner"));
});

test("keeps hyphens that are part of an ingredient", () => {
  const text = formatRecipeForAi({ ...recipe, ingredients: "2 tbsp low-sodium soy sauce" });
  assert.ok(text.includes("- 2 tbsp low-sodium soy sauce"));
});
