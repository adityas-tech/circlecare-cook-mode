import { useMemo } from "react";
import {
  formatIngredientAmount,
  servingsFactor,
  type Equipment,
  type Ingredient,
  type IngredientKind,
  type Recipe,
} from "../../shared/recipe";

const GROUPS: Array<{ kind: IngredientKind; label: string }> = [
  { kind: "measured", label: "Measured" },
  { kind: "estimated", label: "Estimated" },
  { kind: "to_taste", label: "To taste" },
  { kind: "unspecified", label: "Not specified" },
];

export function Prep({
  recipe,
  checked,
  servings,
  equipment,
  donePrep,
  onToggle,
  onServings,
  onEquipment,
  onPrepToggle,
  onStart,
  onHome,
}: {
  recipe: Recipe;
  checked: string[];
  servings: number | null;
  equipment: Equipment;
  donePrep: string[];
  onToggle: (id: string) => void;
  onServings: (count: number) => void;
  onEquipment: (equipment: Equipment) => void;
  onPrepToggle: (id: string) => void;
  onStart: () => void;
  onHome: () => void;
}) {
  const factor = servingsFactor(recipe, servings);
  const checkedSet = useMemo(() => new Set(checked), [checked]);

  return (
    <main className="prep">
      <button type="button" className="text-button back" onClick={onHome}>
        Home
      </button>
      <p className="kicker">{recipe.readFrom}</p>
      <h1 className="dish">{recipe.dishName}</h1>
      <p className="summary">{recipe.summary}</p>
      <p className="meta">
        {recipe.source.author ? `${recipe.source.author} · ` : ""}
        {recipe.totalTimeMin ? `About ${recipe.totalTimeMin} min` : "Time not stated"}
      </p>

      {recipe.confidence !== "high" ? (
        <p className={`banner banner-${recipe.confidence}`}>
          {recipe.confidence === "low"
            ? "This one is thin. Check the video before you trust a quantity."
            : "Some amounts were guessed. They’re marked."}
        </p>
      ) : null}

      <div className="equipment" role="group" aria-label="Your heat">
        <span>Your heat</span>
        <div>
          <button type="button" className={equipment === "gas" ? "on" : ""} onClick={() => onEquipment("gas")}>
            Gas
          </button>
          <button type="button" className={equipment === "induction" ? "on" : ""} onClick={() => onEquipment("induction")}>
            Induction
          </button>
        </div>
      </div>

      {recipe.utensils.length > 0 ? <p className="meta">Needs {recipe.utensils.join(", ")}</p> : null}

      {recipe.longPrep.length > 0 ? (
        <section className="callout ahead">
          <h2>Before today</h2>
          <ul>
            {recipe.longPrep.map((task) => (
              <li key={task.id}>
                <label className={donePrep.includes(task.id) ? "ing checked" : "ing"}>
                  <input type="checkbox" checked={donePrep.includes(task.id)} onChange={() => onPrepToggle(task.id)} />
                  <span>
                    <strong>{task.task}</strong>
                    <small>This has to happen hours ahead. The video will not wait for it.</small>
                  </span>
                </label>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {recipe.shortPrep.length > 0 ? (
        <section className="callout">
          <h2>Before the stove</h2>
          <ul>
            {recipe.shortPrep.map((task) => (
              <li key={task.id}>
                <label className={donePrep.includes(task.id) ? "ing checked" : "ing"}>
                  <input type="checkbox" checked={donePrep.includes(task.id)} onChange={() => onPrepToggle(task.id)} />
                  <span>
                    <strong>{task.task}</strong>
                  </span>
                </label>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {recipe.servings && servings != null ? (
        <div className="servings">
          <span>Servings</span>
          <div>
            <button type="button" onClick={() => onServings(Math.max(1, servings - 1))} aria-label="Fewer servings">
              −
            </button>
            <strong>{servings}</strong>
            <button type="button" onClick={() => onServings(Math.min(12, servings + 1))} aria-label="More servings">
              +
            </button>
          </div>
        </div>
      ) : null}

      {recipe.assumptions.length > 0 ? (
        <section className="callout">
          <h2>Assumptions</h2>
          <ul>
            {recipe.assumptions.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      ) : null}

      {recipe.warnings.length > 0 ? (
        <section className="callout warn">
          <h2>Watch out</h2>
          <ul>
            {recipe.warnings.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      ) : null}

      {GROUPS.map((group) => {
        const items = recipe.ingredients.filter((item) => item.kind === group.kind);
        if (items.length === 0) return null;
        return (
          <section key={group.kind} className="group">
            <h2>{group.label}</h2>
            <ul>
              {items.map((item) => (
                <IngredientRow
                  key={item.id}
                  item={item}
                  factor={factor}
                  checked={checkedSet.has(item.id)}
                  onToggle={onToggle}
                />
              ))}
            </ul>
          </section>
        );
      })}

      <div className="dock">
        <button type="button" className="primary" disabled={recipe.steps.length === 0} onClick={onStart}>
          Start cooking
        </button>
      </div>
    </main>
  );
}

function IngredientRow({
  item,
  factor,
  checked,
  onToggle,
}: {
  item: Ingredient;
  factor: number;
  checked: boolean;
  onToggle: (id: string) => void;
}) {
  const amount = formatIngredientAmount(item, factor);
  const showRaw = item.kind === "estimated" || item.kind === "unspecified";
  return (
    <li>
      <label className={checked ? "ing checked" : "ing"}>
        <input type="checkbox" checked={checked} onChange={() => onToggle(item.id)} />
        <span>
          <strong>
            {amount ? `${amount} ` : ""}
            {item.name}
            {item.preparation ? `, ${item.preparation}` : ""}
          </strong>
          {showRaw ? <small>Video said “{item.raw}”</small> : null}
        </span>
      </label>
    </li>
  );
}

export function NotARecipe({ recipe, onHome }: { recipe: Recipe; onHome: () => void }) {
  return (
    <main className="home">
      <button type="button" className="text-button back" onClick={onHome}>
        Home
      </button>
      <h1 className="dish">Nothing to cook</h1>
      <p className="deck">{recipe.notARecipe.reason ?? "This doesn’t look like a recipe."}</p>
    </main>
  );
}
