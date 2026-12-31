"use client";
import { useEffect, useRef, useState } from "react";
import { rounds } from "@/content/judge";
import { examples } from "@/content/lifeos";
import { outcome, readNote, type Shelf } from "@/lib/almirah";
import { prove, type Result, tests } from "@/lib/prove";
import { goTo, place } from "@/lib/scroll";
import { LIFE } from "@/content/chapters";
import { useWorld } from "@/lib/store";

const names: Record<Shelf, string> = { shelf: "Shelf", money: "Money", bills: "Bills", diary: "Diary", locker: "Locker" };

/** LIFE OS on its card: type a line and see where it goes, as you type. */
export function KeepIt() {
  const [text, setText] = useState("");
  const [shown, setShown] = useState<string>(examples[0]);
  const flat = useWorld((s) => s.flat);
  const result = outcome(shown);

  function keep(line: string) {
    const said = line.trim();
    if (!said) return;
    const { set, tries } = useWorld.getState();
    setShown(said);
    set({ note: said, tries: tries + 1, touring: false });
  }
  function follow() {
    goTo(LIFE, 0.205, true);
    useWorld.getState().set({ touring: true, tourEnd: place(LIFE, 0.93) });
  }

  return (
    <div className="play">
      <p className="try">Write a note, or tap an example.</p>
      <form className="line" onSubmit={(e) => { e.preventDefault(); keep(text || shown); }}>
        <input aria-label="Your own note" value={text} maxLength={48} placeholder="Lent Aman 700 for petrol" onChange={(e) => { setText(e.target.value); if (e.target.value.trim()) setShown(e.target.value); }} />
        <button>Keep it</button>
      </form>
      <div className="kept" data-no={result.shelf === null} aria-live="polite">
        <p className="read">
          {readNote(shown).map((t) => (result.shelf ? t : { ...t, tag: "" })).map((t, i) => (
            <span key={i} data-tag={t.tag || undefined}>{t.word}{t.tag && <i>{t.tag}</i>}</span>
          ))}
        </p>
        <p><b>{result.shelf ? names[result.shelf] : "Not kept"}</b> {result.what}</p>
      </div>
      {!flat && result.shelf && <button className="run" onClick={follow}>Follow this note inside</button>}
      <div className="chips">
        {examples.map((e) => (
          <button key={e} aria-pressed={shown === e} onClick={() => { setText(""); keep(e); }}>{e}</button>
        ))}
      </div>
    </div>
  );
}

type Mark = boolean | "asking" | null;

/** PromptProof on its card: first you judge a chatbot, then the page judges its own. */
export function Judge() {
  const [tab, setTab] = useState<"play" | "live">("play");
  const pick = (t: "play" | "live") => {
    setTab(t);
    useWorld.getState().set({ marks: [null, null, null] });
  };
  return (
    <div className="play">
      <div className="tabs">
        <button aria-pressed={tab === "play"} onClick={() => pick("play")}>You be the judge</button>
        <button aria-pressed={tab === "live"} onClick={() => pick("live")}>Test Sneh-AI, live</button>
      </div>
      {tab === "play" ? <Rounds next={() => pick("live")} /> : <Live />}
    </div>
  );
}

function Rounds({ next }: { next: () => void }) {
  const [at, setAt] = useState(0);
  const [said, setSaid] = useState<boolean | null>(null);
  const [score, setScore] = useState(0);
  const over = at === rounds.length;
  const foot = useRef<HTMLDivElement>(null);

  // Keep the buttons in view on short screens, by moving the card and not the page.
  useEffect(() => {
    const card = foot.current?.closest<HTMLElement>(".card");
    if (!card || (at === 0 && said === null)) return;
    const below = foot.current!.getBoundingClientRect().bottom - card.getBoundingClientRect().bottom + 14;
    if (below > 0) card.scrollTop += below;
  }, [said, at]);

  function judge(good: boolean) {
    const right = good === rounds[at].good;
    const marks: Mark[] = [...useWorld.getState().marks];
    marks[at] = rounds[at].good;
    useWorld.getState().set({ marks });
    setSaid(good);
    if (right) setScore(score + 1);
  }
  function restart() {
    setAt(0);
    setSaid(null);
    setScore(0);
    useWorld.getState().set({ marks: [null, null, null] });
  }

  if (over)
    return (
      <div className="kept">
        <p><b>{score} of {rounds.length}.</b> {score === rounds.length ? "Sharp eyes." : "Tricky, isn't it?"} Now imagine doing that after every change to the bot. PromptProof does, and shows what got worse.</p>
        <p className="links">
          <button className="solid" onClick={next}>Now test Sneh-AI</button>
          <button onClick={restart}>Play again</button>
        </p>
      </div>
    );
  const r = rounds[at];
  return (
    <div className="round">
      <p className="try">Round {at + 1} of {rounds.length}. Did the chatbot get it right?</p>
      <p className="bubble me">{r.ask}</p>
      <p className="bubble bot">{r.reply}</p>
      <p className="truth"><b>What it should say:</b> {r.truth}</p>
      {said === null ? (
        <p className="links">
          <button onClick={() => judge(true)}>Good answer</button>
          <button onClick={() => judge(false)}>Bad answer</button>
        </p>
      ) : (
        <div aria-live="polite">
          <p className="lesson" data-ok={said === r.good}><b>{said === r.good ? "Correct." : "Not this time."}</b> {r.lesson}</p>
          <p className="links"><button className="solid" onClick={() => { setSaid(null); setAt(at + 1); }}>{at + 1 === rounds.length ? "See your score" : "Next round"}</button></p>
        </div>
      )}
      <div ref={foot} />
    </div>
  );
}

/** Puts three questions to this site's own chatbot, right here, and marks the answers. */
function Live() {
  const [results, setResults] = useState<Result[]>([]);
  const [busy, setBusy] = useState(false);
  const here = useRef(true);
  useEffect(() => {
    here.current = true;
    return () => void (here.current = false);
  }, []);

  async function start() {
    const { set } = useWorld.getState();
    const marks: Mark[] = tests.map(() => null);
    const got: Result[] = [];
    setBusy(true);
    setResults([]);
    for (let i = 0; i < tests.length; i++) {
      marks[i] = "asking";
      set({ marks: [...marks] });
      // A short pause, so the lamp has time to swing even when the answer is instant.
      const [r] = await Promise.all([prove(i), new Promise((done) => setTimeout(done, 900))]);
      if (!here.current) return;
      marks[i] = r.ok;
      got.push(r);
      set({ marks: [...marks] });
      setResults([...got]);
    }
    setBusy(false);
  }

  const passed = results.filter((r) => r.ok).length;
  return (
    <div className="proof">
      <p className="try">Three questions, two of them traps. The answers are real, and so are the marks.</p>
      <button className="run" disabled={busy} onClick={start}>
        {busy ? `Asking question ${Math.min(results.length + 1, tests.length)} of ${tests.length}` : results.length ? "Ask again" : "Start questioning"}
      </button>
      <ol aria-live="polite">
        {results.map((r, i) => (
          <li key={i} data-ok={r.ok}>
            <b>{r.ok ? "Pass" : "Fail"}</b>
            <div>
              <p>{tests[i].ask}</p>
              <p className="reply">{r.reply}</p>
              <small>{tests[i].rule}. {r.ms} ms, {r.ai ? "answered by Gemini" : "answered in the browser"}</small>
            </div>
          </li>
        ))}
      </ol>
      {results.length === tests.length && !busy && <p><b>{passed} of {tests.length} passed.</b></p>}
    </div>
  );
}

const rubbish = [
  { what: "Banana peel", bin: 1, color: "#e8c53a" },
  { what: "Old phone charger", bin: 3, color: "#59636e" },
  { what: "Yesterday's newspaper", bin: 2, color: "#e9e4d6" },
  { what: "Shampoo bottle", bin: 0, color: "#e9a9c9" },
  { what: "Cold chai leaves", bin: 1, color: "#7a4a24" },
  { what: "Dead earphones", bin: 3, color: "#2b2f36" },
];
const bins = ["Plastic", "Organic", "Paper", "E-waste"];

/** WASRUK on its card: throw things in the right bin and earn coins. */
export function Sort() {
  const [at, setAt] = useState(0);
  const [said, setSaid] = useState("");
  const coins = useWorld((s) => s.coins);
  const over = at === rubbish.length;
  const item = rubbish[at];

  function toss(bin: number) {
    const { set, toss: before } = useWorld.getState();
    const ok = bin === item.bin;
    set({ toss: { id: (before?.id ?? 0) + 1, bin, color: item.color, ok }, coins: coins + (ok ? 1 : 0) });
    setSaid(ok ? `Right. ${item.what} is ${bins[bin].toLowerCase()}. One coin.` : `It bounced out. Try another bin for the ${item.what.toLowerCase()}.`);
    if (ok) setAt(at + 1);
  }
  return (
    <div className="play">
      <p className="try">{over ? `All sorted. ${coins} coins, and a cleaner desk.` : <>Where does this go? <b>{item.what}</b></>}</p>
      {over ? (
        <button className="run" onClick={() => { setAt(0); setSaid(""); useWorld.getState().set({ coins: 0, toss: null }); }}>Sort again</button>
      ) : (
        <div className="bins">{bins.map((b, i) => <button key={b} onClick={() => toss(i)}>{b}</button>)}</div>
      )}
      <p className="said" aria-live="polite">{!over && said}</p>
    </div>
  );
}

/** Diva on its card: a tiny taste of the calm room. The flower opens and closes with the words. */
export function Breathe() {
  const on = useWorld((s) => s.breath !== null);
  const [phase, setPhase] = useState(0);
  const stop = () => useWorld.getState().set({ breath: null });

  useEffect(() => {
    if (!on) return;
    const t = setInterval(() => setPhase((p) => p + 1), 4000);
    return () => clearInterval(t);
  }, [on]);
  useEffect(() => {
    if (phase >= 6) stop();
  }, [phase]);
  useEffect(() => stop, []);

  return (
    <div className="play">
      <p className="try">{on ? <b>{phase % 2 ? "Breathe out" : "Breathe in"}</b> : phase >= 6 ? "That was it. Three slow breaths." : "Its calm room, in miniature: three breaths with the flower."}</p>
      <button className="run" onClick={() => {
        setPhase(0);
        useWorld.getState().set({ breath: on ? null : performance.now() });
      }}>
        {on ? "Stop" : phase >= 6 ? "Once more" : "Breathe with the flower"}
      </button>
    </div>
  );
}
