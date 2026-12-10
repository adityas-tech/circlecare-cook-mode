import { useEffect, useMemo, useState } from "react";
import {
  formatClock,
  formatIngredientAmount,
  heatLine,
  servingsFactor,
  sourceAt,
  type Equipment,
  type Recipe,
} from "../../shared/recipe";

type RunningTimer = {
  id: string;
  stepId: string;
  label: string;
  running: boolean;
  endsAt: number | null;
  remainingMs: number;
};

export function Cook({
  recipe,
  stepIndex,
  checked,
  servings,
  equipment,
  onStep,
  onToggle,
  onExit,
  onDone,
}: {
  recipe: Recipe;
  stepIndex: number;
  checked: string[];
  servings: number | null;
  equipment: Equipment;
  onStep: (index: number) => void;
  onToggle: (id: string) => void;
  onExit: () => void;
  onDone: () => void;
}) {
  const step = recipe.steps[stepIndex];
  const [timers, setTimers] = useState<RunningTimer[]>([]);
  const [now, setNow] = useState(Date.now());
  const [finished, setFinished] = useState<string | null>(null);
  const [pending, setPending] = useState<RunningTimer | null>(null);
  const [sheet, setSheet] = useState(false);
  const [wakeNote, setWakeNote] = useState(false);
  const factor = servingsFactor(recipe, servings);

  useEffect(() => {
    let lock: WakeLockSentinel | null = null;
    let cancelled = false;

    async function request() {
      try {
        if (!("wakeLock" in navigator)) {
          setWakeNote(true);
          return;
        }
        lock = await navigator.wakeLock.request("screen");
        if (cancelled) {
          await lock.release();
          lock = null;
        }
      } catch {
        setWakeNote(true);
      }
    }

    void request();
    const onVisible = () => {
      if (document.visibilityState === "visible") void request();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", onVisible);
      void lock?.release();
    };
  }, []);

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        advance(1);
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        advance(-1);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  function remaining(timer: RunningTimer) {
    if (timer.running && timer.endsAt != null) return timer.endsAt - now;
    return timer.remainingMs;
  }

  useEffect(() => {
    const done = timers.find((timer) => timer.running && remaining(timer) <= 0);
    if (!done) return;
    setTimers((current) =>
      current.map((timer) =>
        timer.id === done.id ? { ...timer, running: false, endsAt: null, remainingMs: 0 } : timer,
      ),
    );
    setFinished(done.label);
    beep();
    // remaining() depends on now, which is the tick we care about.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [now, timers]);

  function advance(delta: number) {
    const next = stepIndex + delta;
    if (next < 0) return;
    if (next >= recipe.steps.length) {
      onDone();
      return;
    }
    onStep(next);
    setFinished(null);
  }

  function startTimer() {
    if (!step?.timer) return;
    if (timers.some((timer) => timer.stepId === step.id && remaining(timer) > 0)) return;
    const next: RunningTimer = {
      id: `${step.id}-${Date.now()}`,
      stepId: step.id,
      label: step.timer.label,
      running: true,
      endsAt: Date.now() + step.timer.seconds * 1000,
      remainingMs: step.timer.seconds * 1000,
    };
    if (timers.filter((timer) => remaining(timer) > 0 || timer.running).length >= 3) {
      setPending(next);
      return;
    }
    setTimers((current) => [...current.filter((timer) => remaining(timer) > 0), next]);
    setFinished(null);
  }

  function toggleTimer(id: string) {
    setTimers((current) =>
      current.map((timer) => {
        if (timer.id !== id) return timer;
        if (timer.running) {
          return { ...timer, running: false, endsAt: null, remainingMs: Math.max(0, remaining(timer)) };
        }
        return { ...timer, running: true, endsAt: Date.now() + timer.remainingMs };
      }),
    );
  }

  const liveTimers = timers.filter((timer) => remaining(timer) > 0 || timer.running);
  const ingredients = useMemo(() => {
    if (!step) return [];
    return step.ingredientIds
      .map((id) => recipe.ingredients.find((item) => item.id === id))
      .filter((item) => item != null);
  }, [recipe.ingredients, step]);

  if (!step) return null;

  const showHref = sourceAt(recipe, step.timestampSec);
  const instagramLimit = recipe.source.platform === "instagram";
  const heat = heatLine(step, equipment);
  const soonest = liveTimers.reduce((min, timer) => Math.min(min, remaining(timer)), Number.POSITIVE_INFINITY);
  const alert = soonest <= 30_000 ? "alert-red" : soonest <= 60_000 ? "alert-amber" : "";

  return (
    <div className={`cook-shell ${alert}`}>
      <button type="button" className="tap-zone left" aria-label="Previous step" onClick={() => advance(-1)} />
      <button type="button" className="tap-zone right" aria-label="Next step" onClick={() => advance(1)} />
      {liveTimers.length > 0 ? (
        <div className="timer-strip">
          {liveTimers.map((timer) => (
            <div key={timer.id} className="timer-pill">
              <button
                type="button"
                aria-label={`${timer.label} ${formatClock(remaining(timer) / 1000)}`}
                onClick={() => toggleTimer(timer.id)}
              >
                <strong>{formatClock(remaining(timer) / 1000)}</strong>
                <span>{timer.label}</span>
              </button>
              <button type="button" aria-label={`Dismiss ${timer.label}`} onClick={() => setTimers((current) => current.filter((item) => item.id !== timer.id))}>
                ×
              </button>
            </div>
          ))}
        </div>
      ) : null}

      {finished ? <p className="timer-done">{finished} is done.</p> : null}

      {pending ? (
        <div className="pending">
          <p>Three timers already. Drop one to start {pending.label}.</p>
          {liveTimers.map((timer) => (
            <button
              key={timer.id}
              type="button"
              onClick={() => {
                setTimers((current) => [...current.filter((item) => item.id !== timer.id), pending]);
                setPending(null);
              }}
            >
              Drop {timer.label}
            </button>
          ))}
          <button type="button" onClick={() => setPending(null)}>
            Cancel
          </button>
        </div>
      ) : null}

      <main className="cook">
        <button type="button" className="text-button light" onClick={onExit}>
          Ingredients
        </button>
        <p className="kicker light">
          Step {stepIndex + 1} of {recipe.steps.length}
        </p>
        <h1>{step.instruction}</h1>
        {heat ? <p className="heat">{step.vessel ? `${step.vessel} · ` : ""}{heat}</p> : null}
        {step.doneness ? <p className="doneness">Look for: {step.doneness}</p> : null}
        {step.parallelNote ? <p className="parallel">{step.parallelNote}</p> : null}
        {step.visualUncertainty ? (
          <p className="uncertain">Mostly shown, not said. Worth a look if you can.</p>
        ) : null}
        {wakeNote ? <p className="wake-note">Your screen may sleep. Turn auto-lock off if you can.</p> : null}

        {ingredients.length > 0 ? (
          <ul className="step-ings">
            {ingredients.map((item) => {
              const amount = formatIngredientAmount(item, factor);
              return (
                <li key={item.id}>
                  {amount ? `${amount} ` : ""}
                  {item.name}
                </li>
              );
            })}
          </ul>
        ) : null}

        <div className="cook-actions">
          {step.timer ? (
            <button type="button" className="timer-start" onClick={startTimer}>
              Start {formatClock(step.timer.seconds)}
            </button>
          ) : null}
          {showHref ? (
            <a className="show-me" href={showHref} target="_blank" rel="noreferrer">
              Show me
              {instagramLimit ? " — Instagram can’t jump to this moment" : ""}
            </a>
          ) : null}
          <button type="button" className="text-button light" onClick={() => setSheet(true)}>
            All ingredients
          </button>
        </div>
      </main>

      <div className="dock dark">
        <button type="button" onClick={() => advance(-1)} disabled={stepIndex === 0}>
          Previous
        </button>
        <button type="button" className="primary" onClick={() => advance(1)}>
          {stepIndex === recipe.steps.length - 1 ? "Done" : "Next"}
        </button>
      </div>

      {sheet ? (
        <div className="sheet" role="dialog" aria-label="All ingredients">
          <button type="button" className="text-button" onClick={() => setSheet(false)}>
            Close
          </button>
          <ul>
            {recipe.ingredients.map((item) => {
              const amount = formatIngredientAmount(item, factor);
              return (
                <li key={item.id}>
                  <label>
                    <input
                      type="checkbox"
                      checked={checked.includes(item.id)}
                      onChange={() => onToggle(item.id)}
                    />
                    <span>
                      {amount ? `${amount} ` : ""}
                      {item.name}
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

function beep() {
  try {
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = 740;
    osc.connect(gain);
    gain.connect(ctx.destination);
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.05, ctx.currentTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.35);
    osc.start();
    osc.stop(ctx.currentTime + 0.4);
  } catch {
    // Sound is a courtesy. The banner is the actual alert.
  }
}

export function Done({
  recipe,
  onStep,
  onPrep,
}: {
  recipe: Recipe;
  onStep: (index: number) => void;
  onPrep: () => void;
}) {
  return (
    <main className="done">
      <p className="kicker light">That’s the dish</p>
      <h1>{recipe.dishName}</h1>
      <ol>
        {recipe.steps.map((step, index) => (
          <li key={step.id}>
            <button type="button" onClick={() => onStep(index)}>
              {step.instruction}
            </button>
          </li>
        ))}
      </ol>
      <button type="button" className="primary" onClick={onPrep}>
        Back to ingredients
      </button>
    </main>
  );
}
