"use client";

import { useState, useTransition } from "react";
import ImageUploader from "./ImageUploader";
import type { RecipeInput } from "@/lib/recipes";

type IngredientRow = { amount: string; unit: string; name: string; notes: string };
type StepRow = { instruction: string; imageUrl?: string };

const emptyIngredient: IngredientRow = { amount: "", unit: "", name: "", notes: "" };
const emptyStep: StepRow = { instruction: "", imageUrl: undefined };

export type RecipeFormInitial = {
  title: string;
  description: string;
  servings: string;
  prepTime: string;
  cookTime: string;
  tags: string;
  headerImageUrl?: string;
  ingredients: IngredientRow[];
  steps: StepRow[];
};

export default function RecipeForm({
  initial,
  onSubmit,
  submitLabel,
}: {
  initial?: RecipeFormInitial;
  onSubmit: (input: RecipeInput) => Promise<void>;
  submitLabel: string;
}) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [servings, setServings] = useState(initial?.servings ?? "");
  const [prepTime, setPrepTime] = useState(initial?.prepTime ?? "");
  const [cookTime, setCookTime] = useState(initial?.cookTime ?? "");
  const [tags, setTags] = useState(initial?.tags ?? "");
  const [headerImageUrl, setHeaderImageUrl] = useState<string | undefined>(initial?.headerImageUrl);
  const [ingredients, setIngredients] = useState<IngredientRow[]>(initial?.ingredients ?? [{ ...emptyIngredient }]);
  const [steps, setSteps] = useState<StepRow[]>(initial?.steps ?? [{ ...emptyStep }]);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function updateIngredient(i: number, patch: Partial<IngredientRow>) {
    setIngredients((rows) => rows.map((r, idx) => (idx === i ? { ...r, ...patch } : r)));
  }
  function updateStep(i: number, patch: Partial<StepRow>) {
    setSteps((rows) => rows.map((r, idx) => (idx === i ? { ...r, ...patch } : r)));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!title.trim()) {
      setError("Give it a title.");
      return;
    }
    const cleanIngredients = ingredients.filter((i) => i.name.trim());
    const cleanSteps = steps.filter((s) => s.instruction.trim());
    if (cleanIngredients.length === 0) {
      setError("Add at least one ingredient.");
      return;
    }
    if (cleanSteps.length === 0) {
      setError("Add at least one method step.");
      return;
    }

    const input: RecipeInput = {
      title: title.trim(),
      description: description.trim() || undefined,
      servings: servings.trim() || undefined,
      prepTime: prepTime.trim() || undefined,
      cookTime: cookTime.trim() || undefined,
      tags: tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      headerImageUrl,
      ingredients: cleanIngredients.map((i) => ({
        amount: i.amount.trim() || undefined,
        unit: i.unit.trim() || undefined,
        name: i.name.trim(),
        notes: i.notes.trim() || undefined,
      })),
      steps: cleanSteps.map((s) => ({ instruction: s.instruction.trim(), imageUrl: s.imageUrl })),
    };

    startTransition(async () => {
      try {
        await onSubmit(input);
      } catch (err) {
        setError((err as Error).message);
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-8">
      <div className="parchment-card p-6 flex flex-col gap-4">
        <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-4">
          <div className="flex flex-col gap-4">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Recipe title"
              className="font-display text-2xl font-bold bg-transparent border-b-2 border-ink/20 focus:border-tentacle outline-none pb-1"
            />
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="A short, tempting description…"
              rows={2}
              className="bg-transparent border border-ink/15 rounded-lg p-2 text-sm outline-none focus:border-tentacle"
            />
            <div className="grid grid-cols-3 gap-3 text-sm">
              <input
                value={servings}
                onChange={(e) => setServings(e.target.value)}
                placeholder="Servings (e.g. 4)"
                className="bg-transparent border border-ink/15 rounded-lg p-2 outline-none focus:border-tentacle"
              />
              <input
                value={prepTime}
                onChange={(e) => setPrepTime(e.target.value)}
                placeholder="Prep time"
                className="bg-transparent border border-ink/15 rounded-lg p-2 outline-none focus:border-tentacle"
              />
              <input
                value={cookTime}
                onChange={(e) => setCookTime(e.target.value)}
                placeholder="Cook time"
                className="bg-transparent border border-ink/15 rounded-lg p-2 outline-none focus:border-tentacle"
              />
            </div>
            <input
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="Tags, comma separated (e.g. dinner, pasta, tentacular)"
              className="bg-transparent border border-ink/15 rounded-lg p-2 text-sm outline-none focus:border-tentacle"
            />
          </div>
          <ImageUploader
            value={headerImageUrl}
            onChange={setHeaderImageUrl}
            folder="headers"
            label="Header image"
            className="h-full w-full sm:w-56"
          />
        </div>
      </div>

      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold">Ingredients (in order of use)</h2>
          <button
            type="button"
            onClick={() => setIngredients((rows) => [...rows, { ...emptyIngredient }])}
            className="text-sm font-semibold text-tentacle-light hover:underline"
          >
            + Add ingredient
          </button>
        </div>
        <div className="flex flex-col gap-2">
          {ingredients.map((row, i) => (
            <div key={i} className="parchment-card p-3 grid grid-cols-[auto_1fr_1fr_2fr_1fr_auto] gap-2 items-center">
              <span className="text-ink/40 text-sm w-5 text-center">{i + 1}</span>
              <input
                value={row.amount}
                onChange={(e) => updateIngredient(i, { amount: e.target.value })}
                placeholder="Amount"
                className="bg-white/60 border border-ink/15 rounded-md p-1.5 text-sm outline-none focus:border-tentacle"
              />
              <input
                value={row.unit}
                onChange={(e) => updateIngredient(i, { unit: e.target.value })}
                placeholder="Unit"
                className="bg-white/60 border border-ink/15 rounded-md p-1.5 text-sm outline-none focus:border-tentacle"
              />
              <input
                value={row.name}
                onChange={(e) => updateIngredient(i, { name: e.target.value })}
                placeholder="Ingredient"
                className="bg-white/60 border border-ink/15 rounded-md p-1.5 text-sm outline-none focus:border-tentacle"
              />
              <input
                value={row.notes}
                onChange={(e) => updateIngredient(i, { notes: e.target.value })}
                placeholder="Notes"
                className="bg-white/60 border border-ink/15 rounded-md p-1.5 text-sm outline-none focus:border-tentacle"
              />
              <button
                type="button"
                onClick={() => setIngredients((rows) => rows.filter((_, idx) => idx !== i))}
                className="text-ink/40 hover:text-red-600 text-sm"
                aria-label="Remove ingredient"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold">Method</h2>
          <button
            type="button"
            onClick={() => setSteps((rows) => [...rows, { ...emptyStep }])}
            className="text-sm font-semibold text-tentacle-light hover:underline"
          >
            + Add step
          </button>
        </div>
        <div className="flex flex-col gap-3">
          {steps.map((step, i) => (
            <div key={i} className="parchment-card p-4 flex flex-col sm:flex-row gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-eldritch text-white font-display font-bold">
                {i + 1}
              </span>
              <textarea
                value={step.instruction}
                onChange={(e) => updateStep(i, { instruction: e.target.value })}
                placeholder="What happens in this step?"
                rows={3}
                className="flex-1 bg-white/60 border border-ink/15 rounded-md p-2 text-sm outline-none focus:border-tentacle"
              />
              <ImageUploader
                value={step.imageUrl}
                onChange={(url) => updateStep(i, { imageUrl: url })}
                folder="steps"
                label="Step photo"
                className="h-32 w-full sm:w-40"
              />
              <button
                type="button"
                onClick={() => setSteps((rows) => rows.filter((_, idx) => idx !== i))}
                className="text-ink/40 hover:text-red-600 text-sm self-start"
                aria-label="Remove step"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      </section>

      {error && <p className="text-red-300 text-sm">{error}</p>}

      <button
        type="submit"
        disabled={pending}
        className="self-start rounded-full bg-tentacle px-6 py-2.5 font-display font-bold text-void-deep hover:bg-tentacle-light transition-colors disabled:opacity-50"
      >
        {pending ? "Conjuring…" : submitLabel}
      </button>
    </form>
  );
}
