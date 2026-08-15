import { createMcpHandler, withMcpAuth } from "mcp-handler";
import type { AuthInfo } from "@modelcontextprotocol/server";
import { z } from "zod";
import {
  createRecipe,
  deleteRecipe,
  getRecipeBySlug,
  listRecipes,
  setHeaderImage,
  setStepImage,
  updateRecipe,
} from "@/lib/recipes";
import { storeImageFromUrl } from "@/lib/blob";

const SITE_URL = process.env.SITE_URL ?? "https://omnomnomicon.co.uk";

const ingredientSchema = z.object({
  amount: z.string().optional().describe("Quantity, e.g. '2' or '1/2'"),
  unit: z.string().optional().describe("Unit, e.g. 'cups', 'tbsp', 'g'"),
  name: z.string().describe("The ingredient itself, e.g. 'plain flour'"),
  notes: z.string().optional().describe("Prep note, e.g. 'sifted', 'room temperature'"),
});

const stepSchema = z.object({
  instruction: z.string().describe("What to do in this step"),
  imageUrl: z
    .string()
    .url()
    .optional()
    .describe("Optional publicly reachable image URL illustrating this step; it will be downloaded and stored permanently"),
});

const recipeFields = {
  title: z.string().describe("Recipe title"),
  description: z.string().optional().describe("A short, appetising description"),
  servings: z.string().optional().describe("e.g. '4' or '2-3 people'"),
  prepTime: z.string().optional().describe("e.g. '15 minutes'"),
  cookTime: z.string().optional().describe("e.g. '30 minutes'"),
  tags: z.array(z.string()).optional().describe("Freeform tags, e.g. ['dinner', 'pasta', 'vegetarian']"),
  headerImageUrl: z
    .string()
    .url()
    .optional()
    .describe("Optional publicly reachable image URL of the finished dish; it will be downloaded and stored permanently"),
  ingredients: z
    .array(ingredientSchema)
    .describe("Ingredients IN THE ORDER THEY ARE USED in the method, not alphabetical or by category"),
  steps: z.array(stepSchema).describe("Step-by-step method, in order"),
};

async function resolveImage(url: string | undefined, folder: "headers" | "steps") {
  return url ? storeImageFromUrl(url, folder) : undefined;
}

const handler = createMcpHandler((server) => {
  server.registerTool(
    "list_recipes",
    {
      title: "List recipes",
      description: "List every recipe currently stored in the Omnomnomicon, with title, slug, tags and last-updated time.",
      inputSchema: z.object({}),
    },
    async () => {
      const recipes = await listRecipes();
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              recipes.map((r) => ({ slug: r.slug, title: r.title, tags: r.tags, updatedAt: r.updatedAt })),
              null,
              2,
            ),
          },
        ],
      };
    },
  );

  server.registerTool(
    "get_recipe",
    {
      title: "Get recipe",
      description: "Fetch a single recipe's full detail (ingredients, method, image URLs) by its slug.",
      inputSchema: z.object({ slug: z.string() }),
    },
    async ({ slug }) => {
      const recipe = await getRecipeBySlug(slug);
      if (!recipe) {
        return { content: [{ type: "text", text: `No recipe found with slug "${slug}".` }], isError: true };
      }
      return { content: [{ type: "text", text: JSON.stringify(recipe, null, 2) }] };
    },
  );

  server.registerTool(
    "create_recipe",
    {
      title: "Create recipe",
      description: "Post a brand new recipe to the Omnomnomicon.",
      inputSchema: z.object(recipeFields),
    },
    async (input) => {
      const headerImageUrl = await resolveImage(input.headerImageUrl, "headers");
      const steps = await Promise.all(
        input.steps.map(async (s) => ({
          instruction: s.instruction,
          imageUrl: await resolveImage(s.imageUrl, "steps"),
        })),
      );

      const recipe = await createRecipe({ ...input, headerImageUrl, steps, source: "claude" });

      return {
        content: [{ type: "text", text: `Created "${recipe!.title}" — ${SITE_URL}/recipes/${recipe!.slug}` }],
      };
    },
  );

  server.registerTool(
    "update_recipe",
    {
      title: "Update recipe",
      description:
        "Update an existing recipe by slug. Any field you omit is left unchanged, EXCEPT that providing " +
        "`ingredients` or `steps` replaces the entire list for that section — always pass the full list, not a delta.",
      inputSchema: z.object(recipeFields).partial().extend({
        slug: z.string().describe("The recipe's current slug (from list_recipes or get_recipe)"),
      }),
    },
    async ({ slug, ...input }) => {
      const existing = await getRecipeBySlug(slug);
      if (!existing) {
        return { content: [{ type: "text", text: `No recipe found with slug "${slug}".` }], isError: true };
      }

      const headerImageUrl = input.headerImageUrl ? await resolveImage(input.headerImageUrl, "headers") : undefined;
      const steps = input.steps
        ? await Promise.all(
            input.steps.map(async (s) => ({
              instruction: s.instruction,
              imageUrl: await resolveImage(s.imageUrl, "steps"),
            })),
          )
        : undefined;

      const recipe = await updateRecipe(existing.id, { ...input, headerImageUrl, steps });

      return {
        content: [{ type: "text", text: `Updated "${recipe!.title}" — ${SITE_URL}/recipes/${recipe!.slug}` }],
      };
    },
  );

  server.registerTool(
    "delete_recipe",
    {
      title: "Delete recipe",
      description: "Permanently delete a recipe by slug.",
      inputSchema: z.object({ slug: z.string() }),
    },
    async ({ slug }) => {
      const existing = await getRecipeBySlug(slug);
      if (!existing) {
        return { content: [{ type: "text", text: `No recipe found with slug "${slug}".` }], isError: true };
      }
      await deleteRecipe(existing.id);
      return { content: [{ type: "text", text: `Deleted "${existing.title}".` }] };
    },
  );

  server.registerTool(
    "set_header_image",
    {
      title: "Set header image",
      description: "Attach or replace a recipe's header image (photo of the finished dish) from a publicly reachable URL.",
      inputSchema: z.object({ slug: z.string(), imageUrl: z.string().url() }),
    },
    async ({ slug, imageUrl }) => {
      const existing = await getRecipeBySlug(slug);
      if (!existing) {
        return { content: [{ type: "text", text: `No recipe found with slug "${slug}".` }], isError: true };
      }
      const storedUrl = await storeImageFromUrl(imageUrl, "headers");
      await setHeaderImage(existing.id, storedUrl);
      return { content: [{ type: "text", text: `Header image set for "${existing.title}".` }] };
    },
  );

  server.registerTool(
    "set_step_image",
    {
      title: "Set step image",
      description: "Attach or replace the photo for a specific method step, from a publicly reachable URL.",
      inputSchema: z.object({
        slug: z.string(),
        stepNumber: z.number().int().min(1).describe("1-indexed step number as shown in the method"),
        imageUrl: z.string().url(),
      }),
    },
    async ({ slug, stepNumber, imageUrl }) => {
      const existing = await getRecipeBySlug(slug);
      if (!existing) {
        return { content: [{ type: "text", text: `No recipe found with slug "${slug}".` }], isError: true };
      }
      if (stepNumber > existing.steps.length) {
        return {
          content: [{ type: "text", text: `"${existing.title}" only has ${existing.steps.length} steps.` }],
          isError: true,
        };
      }
      const storedUrl = await storeImageFromUrl(imageUrl, "steps");
      await setStepImage(existing.id, stepNumber - 1, storedUrl);
      return { content: [{ type: "text", text: `Step ${stepNumber} image set for "${existing.title}".` }] };
    },
  );
});

function verifyToken(req: Request, bearerToken?: string): AuthInfo | undefined {
  const expected = process.env.MCP_API_KEY;
  if (!expected) return undefined;

  // claude.ai's custom connector UI only supports OAuth for header-based auth, so also
  // accept the key as a `?key=` query param — paste it straight into the connector URL.
  const queryKey = new URL(req.url).searchParams.get("key") ?? undefined;
  const token = bearerToken ?? queryKey;
  if (!token || token !== expected) return undefined;

  return { token, clientId: "omnomnomicon-owner", scopes: ["recipes:read", "recipes:write"] };
}

const authedHandler = withMcpAuth(handler, verifyToken, { required: true });

export { authedHandler as GET, authedHandler as POST };
