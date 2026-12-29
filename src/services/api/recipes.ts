import { getEvery } from "./client";
import { cmsLocale, withSiteFilter } from "./config";
import { cached, cmsFailure } from "./runtime";
import type { Recipe, CMSRecipeRaw } from "./types";

function parseServings(people: string | number | undefined): number {
  if (typeof people === "number" && Number.isFinite(people)) return people;
  if (people == null || people === "") return 0;
  const match = String(people).match(/\d+/);
  return match ? Number(match[0]) : 0;
}

function mapRecipe(item: CMSRecipeRaw): Recipe {
  const image = typeof item.image === "string" ? item.image : item.image?.url || "";
  const slug = item.slug || item.id;
  const isNew = item.isNew === true;
  const people = item.people ?? "";
  const servings = parseServings(people);

  return {
    id: slug,
    cmsId: item.id,
    order: item.order,
    slug,
    title: item.title,
    description: item.description || "",
    image,
    "preview-image": item.previewImage || image,
    previewImage: item.previewImage || image,
    preparation_time: item.preparationTime ?? 0,
    people,
    servings,
    difficulty: item.difficulty || "",
    ingredients: Array.isArray(item.ingredients) ? item.ingredients : [],
    instructions: Array.isArray(item.instructions) ? item.instructions : [],
    category: item.category || "",
    type: item.type || "image",
    gallery: Array.isArray(item.gallery) ? item.gallery : [],
    video: item.video || "",
    date: item.date ? item.date.slice(0, 10) : "",
    brand: (item.brands ?? []).map((brand) => brand.slug),
    products: (item.products ?? []).map((product) => product.slug),
    product: (item.products ?? []).map((product) => product.slug),
    new: isNew,
    isNew,
  };
}

export function getAllRecipes(locale: string = "es"): Promise<Recipe[]> {
  const language = cmsLocale(locale);
  return cached(`recipes:${language}`, async () => {
    try {
      const items = await getEvery<CMSRecipeRaw>(
        "v1/recipes",
        withSiteFilter({ languageCode: language })
      );
      return items.map(mapRecipe);
    } catch (error) {
      return cmsFailure("recipes", error, []);
    }
  });
}

export async function getRecipeBySlug(slug: string, locale: string = "es"): Promise<Recipe | null> {
  const recipes = await getAllRecipes(locale);
  return recipes.find((recipe) => recipe.slug === slug || recipe.id === slug || recipe.cmsId === slug) || null;
}
