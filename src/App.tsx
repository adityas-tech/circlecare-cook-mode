import { useEffect, useState } from "react";
import { defaultProgress, type CookProgress, type Recipe } from "../shared/recipe";
import { sampleRecipe } from "./fixture";
import { clearActive, loadActiveRecipe, loadProgress, rememberRecipe, saveProgress } from "./progress";
import { Cook, Done } from "./ui/Cook";
import { Home } from "./ui/Home";
import { NotARecipe, Prep } from "./ui/Prep";

export function App() {
  const [recipe, setRecipe] = useState<Recipe | null>(() => loadActiveRecipe());
  const [progress, setProgress] = useState<CookProgress | null>(() => {
    const active = loadActiveRecipe();
    if (!active) return null;
    return loadProgress(active.id) ?? defaultProgress(active);
  });

  useEffect(() => {
    if (!recipe || !progress) return;
    saveProgress(recipe.id, progress);
  }, [recipe, progress]);

  function openRecipe(next: Recipe) {
    rememberRecipe(next);
    setRecipe(next);
    setProgress(loadProgress(next.id) ?? defaultProgress(next));
  }

  function goHome() {
    clearActive();
    setRecipe(null);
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

  if (!recipe || !progress) {
    return <Home onSample={() => openRecipe(sampleRecipe)} />;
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
        onServings={(count) => patch({ servings: count })}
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
      stepIndex={Math.min(progress.stepIndex, recipe.steps.length - 1)}
      checked={progress.checked}
      servings={progress.servings}
      onToggle={toggle}
      onStep={(index) => patch({ stepIndex: index })}
      onExit={() => patch({ screen: "prep" })}
      onDone={() => patch({ screen: "done" })}
    />
  );
}
