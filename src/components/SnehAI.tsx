"use client";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { HELLO, KEYS, LIFE } from "@/content/chapters";
import { type Action, doors, order } from "@/lib/actions";
import { ask } from "@/lib/ask";
import { chat, type Turn } from "@/lib/chat";
import { perform } from "@/lib/perform";
import { goTo, place } from "@/lib/scroll";
import { useWorld } from "@/lib/store";

const hello = ["What does she do?", "Make it night", "Does she know Spring Boot?", "Dance!", "How do I reach her?"];
const later = ["Why should we hire her?", "What has she built?", "Make it night", "Where does she work?", "Dance!"];
const notes = ["Parked at B2, pillar 14", "wifi password is chai@123", "Electricity bill due Friday", "Priya ko 200 diye"];
/** where the ride through the almirah starts and ends */
const RIDE = [0.205, 0.905] as const;
const lost = "I don't have that one yet. Try her projects, her skills or how to reach her.";
const limit = "That's a lot of questions for one small helper. Give me a minute, or write to her directly.";

type Note = { q: string; text: string; link?: { label: string; href: string }; ai?: boolean; busy?: boolean };

/**
 * Sneh-AI. Plain orders and known questions are handled right here, for free.
 * Everything else goes to a language model that can also move the desk.
 * Inside the almirah the same box becomes LIFE OS: your note rides the line.
 */
export function SnehAI() {
  const chapter = useWorld((s) => s.chapter);
  const inAlmirah = useWorld((s) => s.chapter === LIFE && s.station >= 0);
  const [turn, setTurn] = useState(0);
  const list = inAlmirah ? notes : chapter === HELLO ? hello : later;
  const hint = list[turn % list.length];
  const [note, setNote] = useState<Note | null>(null);
  /** phones only: the box is folded into a button until it's wanted */
  const [unfolded, setUnfolded] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const past = useRef<Turn[]>([]);
  const asking = useRef<AbortController | null>(null);

  useEffect(() => {
    const t = setInterval(() => setTurn((t) => t + 1), 3200);
    return () => clearInterval(t);
  }, []);

  function close() {
    asking.current?.abort();
    useWorld.getState().set({ talking: false });
    setNote(null);
    setUnfolded(false);
  }

  // Press / anywhere to start typing.
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "/" && document.activeElement !== input.current) {
        e.preventDefault();
        input.current?.focus();
      }
      if (e.key === "Escape") close();
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, []);

  /** Answer from the facts in the browser. */
  function answerHere(q: string) {
    const found = ask(q);
    if (found?.skill !== undefined) perform([{ skill: found.skill }]);
    else if (found?.chapter !== undefined) perform([{ go: found.chapter }]);
    const text = found?.text ?? lost;
    setNote({ q, text, link: found?.link });
    remember(q, text);
  }

  const remember = (q: string, a: string) => (past.current = [...past.current, { q, a }].slice(-3));

  async function askAI(q: string) {
    const mine = (asking.current = new AbortController());
    const { set } = useWorld.getState();
    const current = () => asking.current === mine && !mine.signal.aborted;
    // If nothing has arrived by now, the browser answers instead.
    const slow = setTimeout(() => mine.abort("slow"), 12000);
    let text = "";
    setNote({ q, text: "", ai: true, busy: true });
    set({ talking: true });
    try {
      const done = await chat(q, past.current, {
        act(actions: Action[]) {
          clearTimeout(slow);
          if (!current()) return;
          perform(actions);
          const door = actions.find((a) => "open" in a);
          if (door) setNote((n) => n && { ...n, link: doors[door.open] });
        },
        say(words) {
          clearTimeout(slow);
          text += words;
          if (current()) setNote((n) => n && { ...n, text });
        },
      }, mine.signal);
      if (!current()) return;
      if (done === "limit") setNote({ q, text: limit, link: doors.email });
      else if (!done) answerHere(q);
      else {
        remember(q, text);
        setNote((n) => n && { ...n, busy: false });
      }
    } catch {
      // Closed or replaced by a newer question: stay quiet. Otherwise use what we have.
      if (asking.current !== mine || (mine.signal.aborted && mine.signal.reason !== "slow")) return;
      if (text) setNote((n) => n && { ...n, busy: false });
      else answerHere(q);
    } finally {
      clearTimeout(slow);
      if (asking.current === mine) set({ talking: false });
    }
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    const q = input.current!.value.trim() || hint;
    input.current!.value = "";
    asking.current?.abort();
    if (inAlmirah) {
      setNote(null);
      setUnfolded(false);
      input.current!.blur();
      goTo(LIFE, RIDE[0], true);
      useWorld.getState().set({ note: q, touring: true, tourEnd: place(LIFE, RIDE[1]) });
      return;
    }
    useWorld.getState().set({ touring: false, talking: false });
    const told = order(q);
    if (told) {
      perform(told.actions);
      setNote({ q, text: told.text });
    } else if (ask(q)?.sure) answerHere(q);
    else void askAI(q);
  }

  return (
    <div className="snehai" data-open={unfolded || note !== null}>
      {note && (
        <div className="note" role="status" aria-busy={note.busy ?? false}>
          <p className="q">{note.q}</p>
          <p>{note.text || <span className="dots" aria-label="Thinking"><i /><i /><i /></span>}</p>
          {note.link && (
            <a href={note.link.href} target={note.link.href.startsWith("http") ? "_blank" : undefined} rel="noopener">
              {note.link.label}
            </a>
          )}
          {note.ai && !note.busy && <small>Written by AI (Google Gemini) from Sneha&apos;s facts. It can make mistakes.</small>}
          <button aria-label="Close the answer" onClick={close}>
            &times;
          </button>
        </div>
      )}
      <button className="unfold" onClick={() => {
        setUnfolded(true);
        requestAnimationFrame(() => input.current?.focus());
      }}>
        {inAlmirah ? "Try a note" : "Ask AI"}
      </button>
      <form onSubmit={submit}>
        <label htmlFor="q">{inAlmirah ? "Tell LIFE OS" : "Ask Sneh-AI"}</label>
        <input id="q" ref={input} placeholder={hint} autoComplete="off" maxLength={inAlmirah ? 48 : 200} />
        <button>{inAlmirah ? "Send it in" : "Ask"}</button>
      </form>
    </div>
  );
}
