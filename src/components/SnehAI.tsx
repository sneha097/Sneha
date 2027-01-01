"use client";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { LIFE } from "@/content/chapters";
import { type Action, doors, order } from "@/lib/actions";
import { ask, type Reply } from "@/lib/ask";
import { chat, type Turn } from "@/lib/chat";
import { perform } from "@/lib/perform";
import { goTo, place } from "@/lib/scroll";
import { useWorld } from "@/lib/store";

/** what to ask, sorted, so nobody has to think of a question */
const ideas = [
  { about: "Hiring her", ask: ["Why should we hire her?", "How much experience does she have?", "How do I reach her?"] },
  { about: "Her work", ask: ["What has she built?", "What was the hardest problem she solved?", "Does she know Spring Boot?", "How does LIFE OS keep passwords safe?"] },
  { about: "Play with the desk", ask: ["Dance!", "Make it morning", "Jump"] },
] as const;
const pool = ideas.flatMap((i) => i.ask);
const notes = ["Parked at B2, pillar 14", "wifi password is chai@123", "Electricity bill due Friday", "Priya ko 200 diye"];
/** where the ride through the almirah starts and ends */
const RIDE = [0.205, 0.905] as const;
const lost = "I don't have that one yet. Try her projects, her skills or how to reach her.";
const limit = "That's a lot of questions for one small helper. Give me a minute, or write to her directly.";

type Note = { q: string; text: string; list?: Reply["list"]; link?: { label: string; href: string }; ai?: boolean; busy?: boolean };

/**
 * Sneh-AI. Plain orders and known questions are handled right here, for free.
 * Everything else goes to a language model that can also move the desk.
 * Inside the almirah the same box becomes LIFE OS: your note rides the line.
 */
export function SnehAI() {
  const inAlmirah = useWorld((s) => s.chapter === LIFE && s.station >= 0);
  const [turn, setTurn] = useState(0);
  const list = inAlmirah ? notes : pool;
  const hint = list[turn % list.length];
  const [thread, setThread] = useState<Note[]>([]);
  const open = useWorld((s) => s.panel);
  const talk = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const setOpen = (panel: boolean) => useWorld.getState().set({ panel });
  /** change the newest answer */
  const setNote = (change: (n: Note) => Note) => setThread((all) => all.map((n, i) => (i === all.length - 1 ? change(n) : n)));
  const add = (n: Note) => setThread((all) => [...all, n].slice(-6));
  const past = useRef<Turn[]>([]);
  const asking = useRef<AbortController | null>(null);

  useEffect(() => {
    const t = setInterval(() => setTurn((t) => t + 1), 3200);
    return () => clearInterval(t);
  }, []);

  function close() {
    asking.current?.abort();
    useWorld.getState().set({ talking: false, panel: false });
    input.current?.blur();
  }

  // Press / anywhere to start typing.
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "/" && document.activeElement !== input.current) {
        if ((e.target as Element).closest?.("input")) return;
        e.preventDefault();
        input.current?.focus();
      }
      if (e.key === "Escape") close();
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, []);

  // A click anywhere else puts the panel away.
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => !(e.target as Element).closest?.(".snehai") && setOpen(false);
    addEventListener("pointerdown", away);
    return () => removeEventListener("pointerdown", away);
  }, [open]);
  // Show the newest question at the top of the panel, without moving the page.
  useEffect(() => {
    const box = talk.current;
    const last = box?.querySelector<HTMLElement>(".turn:last-of-type");
    if (box) box.scrollTop = last ? last.offsetTop - box.offsetTop - 12 : 0;
  }, [thread.length, open]);

  /** Answer from the facts in the browser. `late` replaces an answer that never came. */
  function answerHere(q: string, late = false) {
    const found = ask(q);
    if (found?.skill !== undefined) perform([{ skill: found.skill }]);
    else if (found?.chapter !== undefined) perform([{ go: found.chapter }]);
    const text = found?.text ?? lost;
    const n = { q, text, list: found?.list, link: found?.link };
    if (late) setNote(() => n);
    else add(n);
    remember(q, [text, ...(found?.list ?? []).map((l) => l.title)].join(" "));
  }

  const remember = (q: string, a: string) => (past.current = [...past.current, { q, a }].slice(-3));

  async function askAI(q: string) {
    const mine = (asking.current = new AbortController());
    const { set } = useWorld.getState();
    const current = () => asking.current === mine && !mine.signal.aborted;
    // If nothing has arrived by now, the browser answers instead.
    const slow = setTimeout(() => mine.abort("slow"), 12000);
    let text = "";
    add({ q, text: "", ai: true, busy: true });
    set({ talking: true });
    try {
      const done = await chat(q, past.current, {
        act(actions: Action[]) {
          clearTimeout(slow);
          if (!current()) return;
          perform(actions);
          const door = actions.find((a) => "open" in a);
          if (door) setNote((n) => ({ ...n, link: doors[door.open] }));
        },
        say(words) {
          clearTimeout(slow);
          text += words;
          if (current()) setNote((n) => ({ ...n, text }));
        },
      }, mine.signal);
      if (!current()) return;
      if (done === "limit") setNote(() => ({ q, text: limit, link: doors.email }));
      else if (!done) answerHere(q, true);
      else {
        remember(q, text);
        setNote((n) => ({ ...n, busy: false }));
      }
    } catch {
      // Closed or replaced by a newer question: stay quiet. Otherwise use what we have.
      if (asking.current !== mine || (mine.signal.aborted && mine.signal.reason !== "slow")) return;
      if (text) setNote((n) => ({ ...n, busy: false }));
      else answerHere(q, true);
    } finally {
      clearTimeout(slow);
      if (asking.current === mine) set({ talking: false });
    }
  }

  function put(q: string) {
    asking.current?.abort();
    if (inAlmirah) {
      input.current!.blur();
      goTo(LIFE, RIDE[0], true);
      useWorld.getState().set({ note: q, touring: true, tourEnd: place(LIFE, RIDE[1]), panel: false });
      return;
    }
    useWorld.getState().set({ touring: false, talking: false, panel: true });
    const told = order(q);
    if (told) {
      perform(told.actions);
      add({ q, text: told.text });
    } else if (ask(q)?.sure) answerHere(q);
    else void askAI(q);
  }
  function submit(e: FormEvent) {
    e.preventDefault();
    const q = input.current!.value.trim() || hint;
    input.current!.value = "";
    put(q);
  }

  const asked = new Set(thread.map((n) => n.q));
  const more = pool.filter((q) => !asked.has(q)).slice(0, 3);
  const latest = thread.at(-1);
  return (
    <div className="snehai" data-open={open}>
      {open && !inAlmirah && (
        <section className="panel" aria-label="Sneh-AI">
          <header>
            <Face />
            <p><b>Sneh-AI</b> Knows Sneha&apos;s work, and can move the desk.</p>
            {thread.length > 0 && <button onClick={() => { asking.current?.abort(); setThread([]); past.current = []; }}>Clear</button>}
            <button className="x" aria-label="Close Sneh-AI" onClick={close}>&times;</button>
          </header>
          <div className="talk" ref={talk}>
            {thread.length === 0 ? (
              ideas.map((i) => (
                <div key={i.about} className="idea">
                  <p>{i.about}</p>
                  <div className="chips">{i.ask.map((q) => <button key={q} onClick={() => put(q)}>{q}</button>)}</div>
                </div>
              ))
            ) : (
              <div role="log" aria-busy={latest?.busy ?? false}>
                <div>{thread.map((n, i) => <Answer key={i} n={n} />)}</div>
                {!latest?.busy && (
                  <div className="idea">
                    <p>Ask next</p>
                    <div className="chips">{more.map((q) => <button key={q} onClick={() => put(q)}>{q}</button>)}</div>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>
      )}
      <button className="unfold" onClick={() => {
        setOpen(true);
        if (inAlmirah) requestAnimationFrame(() => input.current?.focus());
      }}>
        {inAlmirah ? "Try a note" : <><Face /> Ask me</>}
      </button>
      <form onSubmit={submit}>
        <label htmlFor="q">{inAlmirah ? "Tell LIFE OS" : <><Face /> Ask Sneh-AI</>}</label>
        <input id="q" ref={input} placeholder={hint} autoComplete="off" maxLength={inAlmirah ? 48 : 200} onFocus={() => setOpen(true)} />
        <button>{inAlmirah ? "Send it in" : "Ask"}</button>
      </form>
    </div>
  );
}

/** One question and its answer. Lines that start with a dash become rows. */
function Answer({ n }: { n: Note }) {
  const lines = n.text.split("\n").map((l) => l.trim()).filter(Boolean);
  const rows = [...lines.filter((l) => /^[-•*] /.test(l)).map((l) => ({ title: l.slice(2), note: undefined })), ...(n.list ?? [])];
  return (
    <div className="turn">
      <p className="bubble me">{n.q}</p>
      <div className="reply">
        {n.text ? lines.filter((l) => !/^[-•*] /.test(l)).map((l, i) => <p key={i}>{l}</p>) : <p><span className="dots" aria-label="Thinking"><i /><i /><i /></span></p>}
        {rows.length > 0 && (
          <ul>{rows.map((r, i) => <li key={i}><b>{r.title}</b>{r.note && <span>{r.note}</span>}</li>)}</ul>
        )}
        {n.link && (
          <a href={n.link.href} target={n.link.href.startsWith("http") ? "_blank" : undefined} rel="noopener">{n.link.label}</a>
        )}
        {n.ai && !n.busy && <small>Written by AI (Google Gemini) from Sneha&apos;s facts. It can make mistakes.</small>}
      </div>
    </div>
  );
}

/** The robot from the PromptProof stool, off duty. */
function Face() {
  return (
    <svg className="face" width="28" height="24" viewBox="0 0 28 24" aria-hidden>
      <rect x="0" y="8" width="4" height="8" rx="2" fill="#c8371b" />
      <rect x="24" y="8" width="4" height="8" rx="2" fill="#c8371b" />
      <rect x="2.5" y="2" width="23" height="20" rx="7" fill="#f6f0e2" />
      <rect x="6" y="6.5" width="16" height="11" rx="4" fill="#16181d" />
      <circle cx="10.8" cy="12" r="1.9" fill="#8ff5dc" />
      <circle cx="17.2" cy="12" r="1.9" fill="#8ff5dc" />
    </svg>
  );
}
