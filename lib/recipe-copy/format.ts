/**
 * Turns a recipe into clean Markdown with a short prompt on top, ready to
 * paste into Claude, ChatGPT or any other chat assistant.
 */

export const AI_PROMPT_LINE =
  "Here's a recipe from my cookbook. I'd like your help with it, for example scaling it, suggesting swaps, or estimating calories and macros per serving.";

export interface CopyableRecipe {
  title: string;
  category: string;
  tags: string[];
  ingredients: string;
  instructions: string;
}

// Bullets people type or paste in ("-", "*", "•", "·") so we don't double them up.
const LEADING_BULLET = /^\s*(?:[-*•·]\s+)/;

function ingredientLines(ingredients: string): string[] {
  return ingredients
    .split(/\r?\n/)
    .map((line) => line.replace(LEADING_BULLET, "").trim())
    .filter(Boolean);
}

function instructionText(instructions: string): string {
  return instructions
    .split(/\r?\n/)
    .map((line) => line.trimEnd())
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function formatRecipeForAi(recipe: CopyableRecipe): string {
  const parts: string[] = [AI_PROMPT_LINE, "", `# ${recipe.title.trim()}`, ""];

  const details: string[] = [];
  if (recipe.category.trim()) details.push(`Category: ${recipe.category.trim()}`);
  const tags = recipe.tags.map((t) => t.trim()).filter(Boolean);
  if (tags.length) details.push(`Tags: ${tags.join(", ")}`);
  if (details.length) parts.push(...details, "");

  const ingredients = ingredientLines(recipe.ingredients);
  if (ingredients.length) {
    parts.push("## Ingredients", ...ingredients.map((line) => `- ${line}`), "");
  }

  const instructions = instructionText(recipe.instructions);
  if (instructions) {
    parts.push("## Instructions", instructions, "");
  }

  return parts.join("\n").trimEnd() + "\n";
}
