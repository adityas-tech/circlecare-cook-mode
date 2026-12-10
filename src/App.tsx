import { useEffect, useState } from "react";
import { defaultProgress, normalizeRecipe, type CookProgress, type Recipe } from "../shared/recipe";
import { parseVideoUrl } from "../shared/url";
import { sampleRecipe } from "./fixture";
import { clearActive, listRecent, loadActiveRecipe, loadProgress, rememberRecipe, saveProgress } from "./progress";
import { Cook, Done } from "./ui/Cook";
import { Home, Working } from "./ui/Home";
import { NotARecipe, Prep } from "./ui/Prep";

type SourceBody =
  | { cached: true; recipe: Recipe }
  | { cached: false; source: Record<string, unknown> };

export function App() {
  const [recipe, setRecipe] = useState<Recipe | null>(() => loadActiveRecipe());
  const [progress, setProgress] = useState<CookProgress | null>(() => {
    const active = loadActiveRecipe();
    if (!active) return null;
    return loadProgress(active.id) ?? defaultProgress(active);
  });
  const [stage, setStage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [captionFor, setCaptionFor] = useState<string | null>(null);
  const [recent, setRecent] = useState<Recipe[]>(() => listRecent());
  const [cancel, setCancel] = useState<AbortController | null>(null);

  useEffect(() => {
    if (!recipe || !progress) return;
    saveProgress(recipe.id, progress);
  }, [recipe, progress]);

  function openRecipe(next: Recipe) {
    next = normalizeRecipe(next);
    rememberRecipe(next);
    setRecent(listRecent());
    setRecipe(next);
    setProgress(loadProgress(next.id) ?? defaultProgress(next));
    setError(null);
  }

  function goHome() {
    clearActive();
    setRecipe(null);
    setStage(null);
  }

  function stop() {
    cancel?.abort();
    setCancel(null);
    setStage(null);
  }

  async function submit(url: string) {
    const parsed = parseVideoUrl(url);
    if (!parsed.ok) {
      setError(parsed.error);
      return;
    }
    const controller = new AbortController();
    setCancel(controller);
    setError(null);
    setStage(parsed.platform === "instagram" ? "Reading the reel" : "Reading the title and captions");
    try {
      const first = await postJson<SourceBody>("/api/source", { url: parsed.url }, controller.signal);
      if (controller.signal.aborted) return;
      if (first.cached) {
        setStage(null);
        openRecipe(first.recipe);
        return;
      }
      let source = first.source;
      if (isThinSource(source)) {
        setStage("Transcribing audio");
        const heard = await postJson<{ source: Record<string, unknown> }>("/api/transcribe", { source }, controller.signal);
        if (controller.signal.aborted) return;
        source = heard.source;
        if (isThinSource(source)) {
          setStage("Looking at a few frames");
          const seen = await postJson<{ source: Record<string, unknown> }>("/api/frames", { source }, controller.signal);
          if (controller.signal.aborted) return;
          source = seen.source;
        }
      }
      setStage("Writing the recipe");
      const structured = await postJson<{ recipe: Recipe }>("/api/structure", { source }, controller.signal);
      if (controller.signal.aborted) return;
      setStage(null);
      openRecipe(structured.recipe);
    } catch (err) {
      if (controller.signal.aborted) return;
      setStage(null);
      if (err instanceof ApiError && err.needsCaption) setCaptionFor(parsed.url);
      setError(err instanceof Error ? err.message : "Couldn't read that link.");
    } finally {
      setCancel(null);
    }
  }

  function patch(partial: Partial<CookProgress>) {
    setProgress((current) => (current ? { ...current, ...partial } : current));
  }

  function toggle(id: string) {
    setProgress((current) => {
      if (!current) return current;
      const checked = current.checked.includes(id)
        ? current.checked.filter((item) => item !== id)
        : [...current.checked, id];
      return { ...current, checked };
    });
  }

  async function submitCaption(caption: string) {
    if (!captionFor) return;
    const controller = new AbortController();
    setCancel(controller);
    setError(null);
    setStage("Writing the recipe");
    try {
      const structured = await postJson<{ recipe: Recipe }>(
        "/api/caption",
        { url: captionFor, caption },
        controller.signal,
      );
      if (controller.signal.aborted) return;
      setCaptionFor(null);
      setStage(null);
      openRecipe(structured.recipe);
    } catch (err) {
      if (controller.signal.aborted) return;
      setStage(null);
      setError(err instanceof Error ? err.message : "Couldn't write a recipe from that caption.");
    } finally {
      setCancel(null);
    }
  }

  if (stage) return <Working stage={stage} onCancel={stop} />;

  if (!recipe || !progress) {
    return (
      <Home
        onSubmit={(url) => void submit(url)}
        onSample={() => openRecipe(sampleRecipe)}
        onOpen={openRecipe}
        recent={recent}
        error={error}
        captionFor={captionFor}
        onCaption={(caption) => void submitCaption(caption)}
      />
    );
  }

  if (recipe.notARecipe.flag) {
    return <NotARecipe recipe={recipe} onHome={goHome} />;
  }

  if (progress.screen === "prep") {
    return (
      <Prep
        recipe={recipe}
        checked={progress.checked}
        servings={progress.servings}
        onToggle={toggle}
        equipment={progress.equipment}
        donePrep={progress.donePrep}
        onServings={(count) => patch({ servings: count })}
        onEquipment={(equipment) => patch({ equipment })}
        onPrepToggle={(id) =>
          patch({
            donePrep: progress.donePrep.includes(id)
              ? progress.donePrep.filter((item) => item !== id)
              : [...progress.donePrep, id],
          })
        }
        onStart={() => patch({ screen: "cook", stepIndex: progress.stepIndex })}
        onHome={goHome}
      />
    );
  }

  if (progress.screen === "done") {
    return (
      <Done
        recipe={recipe}
        onPrep={() => patch({ screen: "prep" })}
        onStep={(index) => patch({ screen: "cook", stepIndex: index })}
      />
    );
  }

  return (
    <Cook
      recipe={recipe}
      stepIndex={Math.min(progress.stepIndex, Math.max(recipe.steps.length - 1, 0))}
      checked={progress.checked}
      servings={progress.servings}
      equipment={progress.equipment}
      onToggle={toggle}
      onStep={(index) => patch({ stepIndex: index })}
      onExit={() => patch({ screen: "prep" })}
      onDone={() => patch({ screen: "done" })}
    />
  );
}

function isThinSource(source: Record<string, unknown>): boolean {
  const text = `${source.description ?? ""} ${source.captionText ?? ""}`;
  return text.split(/\s+/).filter(Boolean).length < 80;
}

async function postJson<T>(path: string, body: unknown, signal: AbortSignal): Promise<T> {
  const response = await fetch(path, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
    signal,
  });
  const data = (await response.json().catch(() => null)) as { error?: string; needsCaption?: boolean } | null;
  if (!response.ok) {
    throw new ApiError(
      data?.error || "Couldn't read that link. It may be private, region-locked, or removed.",
      data?.needsCaption === true,
    );
  }
  return data as T;
}

class ApiError extends Error {
  needsCaption: boolean;
  constructor(message: string, needsCaption = false) {
    super(message);
    this.needsCaption = needsCaption;
  }
}
