"use client";
import { createContext, useContext, useState, useEffect } from "react";
import {
  Layers,
  ChartNoAxesColumn,
  Plus,
  Sparkles,
  ArrowRight,
  Ellipsis,
  Search,
  Network,
  Monitor,
  Languages,
  Coffee,
  Globe,
  Database,
  X,
  ArrowLeft,
  Check,
  RotateCcw,
  Star,
} from "lucide-react";
import { extract } from "./extract.js";
const pages = process.env.NEXT_PUBLIC_PAGES === "true";
const Store = createContext(null);
const icons = [Network, Monitor, Languages, Coffee, Globe, Database];
const colors = [
  "#c4afff",
  "#ffb58e",
  "#9ee1c6",
  "#ffdf81",
  "#a8cffc",
  "#ffb3d2",
];
const key = "deckly-v1";
const empty = { q: "", a: "" };
function Button({ children, className = "", ...props }) {
  return (
    <button className={"btn " + className} {...props}>
      {children}
    </button>
  );
}
export default function Home() {
  const [data, set] = useState(null),
    [error, fail] = useState(""),
    [route, go] = useState(""),
    [popup, open] = useState(null);
  useEffect(() => {
    const nav = () => {
      go(location.hash.slice(1));
      open(null);
    };
    nav();
    window.addEventListener("hashchange", nav);
    async function load() {
      try {
        const saved = localStorage.getItem(key);
        if (saved) return set(JSON.parse(saved));
        const r = await fetch(pages ? "./decks.json" : "/api/decks");
        if (!r.ok) throw Error();
        set({ decks: await r.json(), log: [] });
      } catch {
        fail(
          "Could not load your decks. Check your connection and browser storage.",
        );
      }
    }
    load();
    return () => window.removeEventListener("hashchange", nav);
  }, []);
  function save(change) {
    const updated = { ...data, ...change };
    try {
      localStorage.setItem(key, JSON.stringify(updated));
      set(updated);
    } catch {
      alert("Unable to save. Enable browser storage or free up space.");
      return false;
    }
    return true;
  }
  if (!data)
    return (
      <main>
        {error || "Loading decks…"}
        {error && <Button onClick={() => location.reload()}>Retry</Button>}
      </main>
    );
  const [page, id] = route.split("/");
  const deck = data.decks.find((d) => d.id === id);
  return (
    <Store.Provider value={{ ...data, open, save }}>
      <header>
        <nav className="flex items-center">
          <a href="#" className="logo flex items-center gap-2">
            <Layers size={31} fill="#b49afa" />
            Deckly
          </a>
          <a href="#" className={page !== "activity" ? "active" : ""}>
            <Layers />
            My decks
          </a>
          <a href="#activity" className={page === "activity" ? "active" : ""}>
            <ChartNoAxesColumn />
            Activity
          </a>
          <span className="ml-auto avatar">JA</span>
        </nav>
      </header>
      <main>
        {page === "activity" ? (
          <Activity />
        ) : page === "study" ? (
          <Study key={route} deck={deck} />
        ) : (
          <Library />
        )}
      </main>
      {popup && <Editor current={popup} />}
    </Store.Provider>
  );
}
function Library() {
  const { decks, open } = useContext(Store);
  const [search, filter] = useState(""),
    [sort, order] = useState("default");
  const due = decks.flatMap((d) => d.cards).filter((c) => !c.known).length;
  const shown = decks.filter((d) =>
    d.title.toLowerCase().includes(search.trim().toLowerCase()),
  );
  if (sort === "name") shown.sort((a, b) => a.title.localeCompare(b.title));
  if (sort === "due")
    shown.sort(
      (a, b) =>
        b.cards.filter((c) => !c.known).length -
        a.cards.filter((c) => !c.known).length,
    );
  return (
    <>
      <section className="hero">
        <div className="relative z-10">
          <div className="eyebrow flex gap-2 items-center">
            <Star fill="#ffe061" /> DAILY REVIEW
          </div>
          <h1>{due ? "Ready to review?" : "All caught up!"}</h1>
          <p>
            {due ? (
              <>
                You have{" "}
                <b>
                  {due} {due === 1 ? "card" : "cards"}
                </b>{" "}
                to review today.
              </>
            ) : (
              "Create a deck or revisit one below."
            )}
          </p>
          {due ? (
            <a href="#study" className="btn dark">
              Start review <ArrowRight />
            </a>
          ) : (
            <Button className="dark" onClick={() => open({})}>
              <Plus />
              New deck
            </Button>
          )}
        </div>
      </section>
      <div className="tools flex flex-wrap gap-3 items-center">
        <h2 className="mr-auto">
          My decks <small>{decks.length}</small>
        </h2>
        <label className="search flex items-center gap-2">
          <Search />
          <input
            aria-label="Search decks"
            placeholder="Search decks"
            value={search}
            onChange={(e) => filter(e.target.value)}
          />
        </label>
        <select
          aria-label="Sort decks"
          value={sort}
          onChange={(e) => order(e.target.value)}
        >
          <option value="default">Default order</option>
          <option value="name">Name A–Z</option>
          <option value="due">Most to review</option>
        </select>
        <Button className="purple" onClick={() => open({ ai: true })}>
          <Sparkles />
          AI generate
        </Button>
        <Button className="dark" onClick={() => open({})}>
          <Plus />
          New deck
        </Button>
      </div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((d) => (
          <Deck key={d.id} deck={d} />
        ))}
      </div>
      {!shown.length && (
        <p>
          {search
            ? "No matching decks. Try another name."
            : "Create your first deck to begin."}
        </p>
      )}
    </>
  );
}
function Deck({ deck }) {
  const { open } = useContext(Store);
  const { color, title, cards, id } = deck,
    Icon = icons[color],
    known = cards.filter((c) => c.known).length;
  return (
    <article style={{ "--tone": colors[color] }}>
      <button
        className="more"
        aria-label={"Edit or delete " + title}
        onClick={() => open(deck)}
      >
        <Ellipsis />
      </button>
      <a href={"#study/" + id} className="block">
        <span className="icon">
          <Icon size={25} />
        </span>
        <h3>{title}</h3>
        <p>
          {cards.length} {cards.length === 1 ? "card" : "cards"} <span>·</span>{" "}
          {cards.length - known} to review
        </p>
        <div className="flex items-center gap-4">
          <div className="track grow">
            <div style={{ width: (known / cards.length) * 100 + "%" }} />
          </div>
          <b>{Math.round((known / cards.length) * 100)}%</b>
        </div>
      </a>
    </article>
  );
}
function Editor({ current }) {
  const { open, decks, save } = useContext(Store);
  const [title, name] = useState(current.title || ""),
    [cards, update] = useState(current.cards || [empty]),
    [notes, type] = useState(""),
    [ai, mode] = useState(current.ai),
    [busy, wait] = useState(false),
    [msg, say] = useState(""),
    [color, pick] = useState(current.color ?? 0),
    [remove, confirm] = useState(false);
  useEffect(() => {
    const fn = (e) => {
      if (e.key === "Escape") open(null);
    };
    window.addEventListener("keydown", fn);
    return () => window.removeEventListener("keydown", fn);
  }, [open]);
  async function generate() {
    wait(true);
    say("");
    try {
      if (process.env.NEXT_PUBLIC_PAGES === "true") {
        if (notes.trim().length < 10) return say("Enter at least 10 characters.");
        const generated = extract(notes);
        if (!generated.length) return say("Add sentences or term: definition pairs.");
        update(generated);
        mode(false);
        say("TextRank · Check your cards before saving.");
        return;
      }
      else { const r = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notes }),
      });
      const result = await r.json();
      if (!r.ok) return say(result.error || "Generation failed. Please retry.");
      update(result.cards);
      mode(false);
      say(result.engine + " · Check your cards before saving."); }
    } catch {
      say("Could not connect. Try again.");
    } finally {
      wait(false);
    }
  }
  function submit(e) {
    e.preventDefault();
    if (remove) {
      if (save({ decks: decks.filter((d) => d.id !== current.id) })) open(null);
      return;
    }
    if (ai) return generate();
    if (!title.trim() || cards.some((c) => !c.q.trim() || !c.a.trim()))
      return say("Fill in the deck title and both sides of each card.");
    const deck = {
      title: title.trim(),
      cards,
      color,
      id: current.id || crypto.randomUUID(),
    };
    if (
      save({
        decks: current.id
          ? decks.map((d) => (d.id === deck.id ? deck : d))
          : [deck, ...decks],
      })
    )
      open(null);
  }
  return (
    <div className="overlay">
      <form role="dialog" aria-modal="true" onSubmit={submit}>
        <div className="flex justify-between items-center">
          <h2>
            {remove
              ? "Delete deck?"
              : ai
                ? "Generate flashcards"
                : current.id
                  ? "Edit deck"
                  : "New deck"}
          </h2>
          <button type="button" aria-label="Close" onClick={() => open(null)}>
            <X />
          </button>
        </div>
        {remove ? (
          <p>Remove {current.title} and all its cards permanently?</p>
        ) : (
          <>
            <label>
              Deck title
              <input
                autoFocus
                required={!ai}
                maxLength={60}
                value={title}
                onChange={(e) => name(e.target.value)}
                placeholder="e.g. Computer Science"
              />
            </label>
            {ai ? (
              <label>
                Study notes
                <textarea
                  required
                  minLength={10}
                  maxLength={8000}
                  rows={7}
                  value={notes}
                  onChange={(e) => type(e.target.value)}
                  placeholder="Paste sentences or term: definition pairs. For example, A stack is a last-in, first-out structure."
                />
              </label>
            ) : (
              <>
                <div className="flex gap-2">
                  {icons.map((Icon, i) => (
                    <button
                      key={i}
                      aria-pressed={i === color}
                      aria-label={"Theme " + (i + 1)}
                      type="button"
                      className="icon"
                      style={{ background: colors[i] }}
                      onClick={() => pick(i)}
                    >
                      <Icon />
                    </button>
                  ))}
                </div>
                {cards.map((c, i) => (
                  <div className="flex gap-2 items-center" key={i}>
                    {["q", "a"].map((k) => (
                      <textarea
                        key={k}
                        required
                        placeholder={k === "q" ? "Question" : "Answer"}
                        aria-label={
                          (k === "q" ? "Question " : "Answer ") + (i + 1)
                        }
                        value={c[k]}
                        onChange={(e) =>
                          update(
                            cards.map((v, j) =>
                              i === j
                                ? { ...v, [k]: e.target.value, known: false }
                                : v,
                            ),
                          )
                        }
                      />
                    ))}
                    {cards.length > 1 && (
                      <button
                        type="button"
                        aria-label="Remove card"
                        onClick={() => update(cards.filter((_, j) => j !== i))}
                      >
                        <X />
                      </button>
                    )}
                  </div>
                ))}
                <button type="button" onClick={() => update([...cards, empty])}>
                  + Add card
                </button>
              </>
            )}
            {msg && <p role="status">{msg}</p>}
          </>
        )}
        <div className="flex justify-between items-center">
          {current.id ? (
            <button
              type="button"
              className="text-red-700"
              onClick={() => confirm(!remove)}
            >
              {remove ? "Cancel" : "Delete deck"}
            </button>
          ) : (
            <span />
          )}
          <Button className="dark" disabled={busy}>
            {busy
              ? "Generating…"
              : remove
                ? "Confirm delete"
                : ai
                  ? "Generate cards"
                  : "Save deck"}
          </Button>
        </div>
      </form>
    </div>
  );
}
function Study({ deck }) {
  const { decks, save, log } = useContext(Store);
  const [queue, next] = useState(() =>
    (deck ? [deck] : decks)
      .flatMap((d) =>
        d.cards.map((c, i) => ({ ...c, i, id: d.id, title: d.title })),
      )
      .filter((c) => deck || !c.known),
  );
  const [flip, turn] = useState(false),
    [count, inc] = useState(0);
  const card = queue[0];
  function grade(known) {
    const updated = decks.map((d) =>
      d.id !== card.id
        ? d
        : {
            ...d,
            cards: d.cards.map((c, i) => (i === card.i ? { ...c, known } : c)),
          },
    );
    if (
      save({
        decks: updated,
        log: [{ title: card.title, known, time: Date.now() }, ...log].slice(
          0,
          1000,
        ),
      })
    ) {
      next(known ? queue.slice(1) : [...queue.slice(1), card]);
      turn(false);
      inc(count + 1);
    }
  }
  return (
    <section className="study">
      <a href="#" className="inline-flex gap-2 items-center">
        <ArrowLeft />
        My decks
      </a>
      {!card ? (
        <div className="face">
          <h2>Review complete!</h2>
          <p>
            {count} {count === 1 ? "answer" : "answers"} recorded
          </p>
          <a className="btn dark" href="#activity">
            View activity
          </a>
        </div>
      ) : (
        <>
          <div className="flex justify-between my-6">
            <b>{card.title}</b>
            <span>{queue.length} left</span>
          </div>
          <button className="face" onClick={() => turn(!flip)}>
            <span className="eyebrow">{flip ? "ANSWER" : "QUESTION"}</span>
            <h2>{flip ? card.a : card.q}</h2>
            <p>Tap to flip</p>
          </button>
          <div className="flex justify-center gap-3 mt-6">
            {flip ? (
              <>
                <Button onClick={() => grade(false)}>
                  <RotateCcw />
                  Again
                </Button>
                <Button className="dark" onClick={() => grade(true)}>
                  <Check />
                  Got it
                </Button>
              </>
            ) : (
              <Button className="dark" onClick={() => turn(true)}>
                Reveal answer
              </Button>
            )}
          </div>
        </>
      )}
    </section>
  );
}
function Activity() {
  const { log } = useContext(Store);
  return (
    <section className="study">
      <h2>Study activity</h2>
      <p className="my-5">
        {log.length} {log.length === 1 ? "answer" : "answers"} ·{" "}
        {log.filter((x) => x.known).length} correct
      </p>
      {!log.length && (
        <a className="btn dark" href="#">
          Choose a deck
        </a>
      )}
      {log.map((x, i) => (
        <div
          className="flex flex-wrap gap-3 py-4 border-b border-gray-300"
          key={i}
        >
          <b className="mr-auto">{x.title}</b>
          {x.known ? "Got it" : "Again"}
          <p>{new Date(x.time).toLocaleString()}</p>
        </div>
      ))}
    </section>
  );
}
