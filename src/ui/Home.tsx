import { useState } from "react";
import type { Recipe } from "../../shared/recipe";

export function Home({
  onSubmit,
  onSample,
  onOpen,
  recent,
  error,
  captionFor,
  onCaption,
}: {
  onSubmit: (url: string) => void;
  onSample: () => void;
  onOpen: (recipe: Recipe) => void;
  recent: Recipe[];
  error: string | null;
  captionFor: string | null;
  onCaption: (caption: string) => void;
}) {
  const [url, setUrl] = useState("");
  const [caption, setCaption] = useState("");

  return (
    <main className="home">
      <p className="kicker">From the video, not the timeline</p>
      <h1>Cook Mode</h1>
      <p className="deck">
        Paste a YouTube or Instagram recipe link. Get an ingredient checklist,
        then one step at a time — with the guesses labeled.
      </p>
      <form
        className="url-form"
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit(url);
        }}
      >
        <label htmlFor="url">Video link</label>
        <input
          id="url"
          name="url"
          type="url"
          inputMode="url"
          autoComplete="off"
          placeholder="youtube.com or instagram.com/reel"
          spellCheck={false}
          value={url}
          onChange={(event) => setUrl(event.target.value)}
        />
        <button type="submit">Make it cookable</button>
        {error ? <p className="form-note">{error}</p> : null}
      </form>
      {captionFor ? (
        <form
          className="url-form"
          onSubmit={(event) => {
            event.preventDefault();
            onCaption(caption);
          }}
        >
          <label htmlFor="caption">Caption</label>
          <textarea
            id="caption"
            value={caption}
            onChange={(event) => setCaption(event.target.value)}
            placeholder="Paste the reel caption, including the ingredients"
            rows={6}
          />
          <button type="submit">Cook from the caption</button>
        </form>
      ) : null}
      <button type="button" className="text-button" onClick={onSample}>
        Try a sample dish
      </button>
      {recent.length > 0 ? (
        <section className="recent">
          <h2>Already cooked</h2>
          <ul>
            {recent.map((recipe) => (
              <li key={recipe.id}>
                <button type="button" onClick={() => onOpen(recipe)}>
                  <strong>{recipe.dishName}</strong>
                  <span>{recipe.readFrom}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </main>
  );
}

export function Working({ stage, onCancel }: { stage: string; onCancel: () => void }) {
  return (
    <main className="home">
      <p className="kicker">Working</p>
      <h1 className="dish">{stage}</h1>
      <button type="button" className="text-button" onClick={onCancel}>
        Cancel
      </button>
    </main>
  );
}
