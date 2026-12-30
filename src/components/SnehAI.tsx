"use client";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { ask, type Reply } from "@/lib/ask";
import { goTo, place } from "@/lib/scroll";
import { useWorld } from "@/lib/store";
import { skills } from "@/content/skills";
import { KEYS, LIFE } from "@/content/chapters";

const hints = ["What has she built?", "Does she know Spring Boot?", "Where does she work?", "What is LIFE OS?", "How do I reach her?"];
const notes = ["Parked at B2, pillar 14", "wifi password is chai@123", "Electricity bill due Friday", "Priya ko 200 diye"];
/** where the ride through the almirah starts and ends */
const RIDE = [0.205, 0.905] as const;
const lost: Reply = { text: "I don't have that one yet. Try her projects, her skills or how to reach her." };

/**
 * Sneh-AI: ask a question, and the desk moves to the answer.
 * Inside the almirah the same box becomes LIFE OS: your note rides the line.
 */
export function SnehAI() {
  const opened = useWorld((s) => s.opened);
  const inAlmirah = useWorld((s) => s.chapter === LIFE && s.station >= 0);
  const [turn, setTurn] = useState(0);
  const list = inAlmirah ? notes : hints;
  const hint = list[turn % list.length];
  const [reply, setReply] = useState<(Reply & { q: string }) | null>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const t = setInterval(() => setTurn((t) => t + 1), 3200);
    return () => clearInterval(t);
  }, []);

  // Press / anywhere to start typing.
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "/" && document.activeElement !== input.current) {
        e.preventDefault();
        input.current?.focus();
      }
      if (e.key === "Escape") setReply(null);
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, []);

  function submit(e: FormEvent) {
    e.preventDefault();
    const q = input.current!.value.trim() || hint;
    input.current!.value = "";
    if (inAlmirah) {
      setReply(null);
      input.current!.blur();
      goTo(LIFE, RIDE[0], true);
      useWorld.getState().set({ note: q, touring: true, tourEnd: place(LIFE, RIDE[1]) });
      return;
    }
    const found = ask(q) ?? lost;
    setReply({ ...found, q });
    useWorld.getState().set({ touring: false });
    if (found.chapter !== undefined)
      goTo(found.chapter, found.chapter === KEYS && found.skill !== undefined ? (found.skill + 0.3) / skills.length : found.chapter === LIFE ? 0.115 : 0);
  }

  return (
    <div className="snehai" data-on={opened}>
      {reply && (
        <div className="note" role="status">
          <p className="q">{reply.q}</p>
          <p>{reply.text}</p>
          {reply.link && (
            <a href={reply.link.href} target={reply.link.href.startsWith("http") ? "_blank" : undefined} rel="noopener">
              {reply.link.label}
            </a>
          )}
          <button aria-label="Close the answer" onClick={() => setReply(null)}>
            &times;
          </button>
        </div>
      )}
      <form onSubmit={submit}>
        <label htmlFor="q">{inAlmirah ? "Tell LIFE OS" : "Ask Sneh-AI"}</label>
        <input id="q" ref={input} placeholder={hint} autoComplete="off" maxLength={inAlmirah ? 48 : 160} />
        <button>{inAlmirah ? "Send it in" : "Ask"}</button>
      </form>
    </div>
  );
}
