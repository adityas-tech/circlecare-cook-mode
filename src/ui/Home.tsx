import { useState } from "react";

export function Home({ onSample }: { onSample: () => void }) {
  const [note, setNote] = useState<string | null>(null);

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
          setNote("Links aren’t connected yet. Try the sample dish.");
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
        />
        <button type="submit">Make it cookable</button>
        {note ? <p className="form-note">{note}</p> : null}
      </form>
      <button type="button" className="text-button" onClick={onSample}>
        Try a sample dish
      </button>
    </main>
  );
}
