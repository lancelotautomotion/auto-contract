"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ChevronLeft, X } from "lucide-react";
import { TOURS, type TourId, type TourStep } from "./tours";

export const TOUR_EVENT = "kordia:tour";
const seenKey = (id: TourId) => `kordia:tour:${id}`;

const TourContext = createContext<{ auto: boolean; multi: boolean; guesthouse: boolean }>({ auto: false, multi: false, guesthouse: false });
export function TourProvider({ auto, multi, guesthouse, children }: { auto: boolean; multi: boolean; guesthouse: boolean; children: React.ReactNode }) {
  return <TourContext.Provider value={{ auto, multi, guesthouse }}>{children}</TourContext.Provider>;
}

export function startTour() {
  window.dispatchEvent(new CustomEvent(TOUR_EVENT));
}

function visible(el: Element) {
  const r = el.getBoundingClientRect();
  if (r.width === 0 || r.height === 0) return false;
  const st = getComputedStyle(el);
  return st.visibility !== "hidden" && st.display !== "none";
}
function findTarget(sel: string): HTMLElement | null {
  for (const el of Array.from(document.querySelectorAll<HTMLElement>(sel))) if (visible(el)) return el;
  return null;
}

type Box = { top: number; left: number; width: number; height: number };
const PAD = 8;

export default function Tour({ id }: { id: TourId }) {
  const ctx = useContext(TourContext);
  const reduce = useReducedMotion();
  const [steps, setSteps] = useState<TourStep[] | null>(null);
  const [index, setIndex] = useState(0);
  const [box, setBox] = useState<Box | null>(null);
  const [vp, setVp] = useState({ w: 0, h: 0 });
  const primaryRef = useRef<HTMLButtonElement>(null);
  const targetRef = useRef<HTMLElement | null>(null);

  const begin = useCallback(() => {
    const mobile = window.matchMedia("(max-width: 1024px)").matches;
    const all = TOURS[id]({ ...ctx, mobile });
    const available = all.filter(s => findTarget(s.target));
    if (available.length === 0) return;
    try { localStorage.setItem(seenKey(id), "1"); } catch { /* navigation privée */ }
    setIndex(0);
    setSteps(available);
  }, [id, ctx]);

  useEffect(() => {
    const onStart = () => begin();
    window.addEventListener(TOUR_EVENT, onStart);
    let t: ReturnType<typeof setTimeout> | undefined;
    if (ctx.auto) {
      let seen = false;
      try { seen = !!localStorage.getItem(seenKey(id)); } catch { seen = true; }
      if (!seen) t = setTimeout(begin, 900);
    }
    return () => { window.removeEventListener(TOUR_EVENT, onStart); if (t) clearTimeout(t); };
  }, [begin, ctx.auto, id]);

  const close = useCallback(() => { setSteps(null); setBox(null); targetRef.current = null; }, []);

  const measure = useCallback(() => {
    const el = targetRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const h = window.innerHeight;
    const top = Math.max(r.top - PAD, 6);
    const bottom = Math.min(r.bottom + PAD, h - 6);
    const w = window.innerWidth;
    const left = Math.max(r.left - PAD, 4);
    const right = Math.min(r.right + PAD, w - 4);
    setBox({ top, left, width: Math.max(right - left, 24), height: Math.max(bottom - top, 24) });
    setVp({ w, h });
  }, []);

  // Cible de l'étape courante : défilement doux puis mesure.
  useEffect(() => {
    if (!steps) return;
    const el = findTarget(steps[index].target);
    targetRef.current = el;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const behavior: ScrollBehavior = reduce ? "auto" : "smooth";
    if (r.height < window.innerHeight * 0.6) el.scrollIntoView({ block: "center", inline: "center", behavior });
    else window.scrollBy({ top: r.top - (window.innerWidth <= 1024 ? 72 : 24), behavior });
    const t1 = setTimeout(measure, 30);
    const t2 = setTimeout(measure, reduce ? 60 : 420);
    const t3 = setTimeout(() => primaryRef.current?.focus({ preventScroll: true }), 450);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, [steps, index, measure, reduce]);

  useEffect(() => {
    if (!steps) return;
    let raf = 0;
    const onMove = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(measure); };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") setIndex(i => Math.min(i + 1, steps.length - 1));
      if (e.key === "ArrowLeft") setIndex(i => Math.max(i - 1, 0));
    };
    window.addEventListener("scroll", onMove, true);
    window.addEventListener("resize", onMove);
    document.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onMove, true);
      window.removeEventListener("resize", onMove);
      document.removeEventListener("keydown", onKey);
    };
  }, [steps, measure, close]);

  if (!steps || typeof document === "undefined") return null;
  const step = steps[index];
  const last = index === steps.length - 1;
  const next = () => (last ? close() : setIndex(index + 1));

  // Bulle sous la zone si la place le permet, sinon au-dessus ; collée en bas si la zone remplit l'écran.
  const W = Math.min(360, (vp.w || 360) - 24);
  let pop: React.CSSProperties = { width: W };
  if (box && vp.h) {
    const left = Math.min(Math.max(box.left + box.width / 2 - W / 2, 12), vp.w - W - 12);
    const below = vp.h - (box.top + box.height);
    const above = box.top;
    const right = vp.w - (box.left + box.width);
    const sideTop = Math.min(Math.max(box.top + 12, 12), vp.h - 260);
    if (below >= 230) pop = { ...pop, left, top: box.top + box.height + 12 };
    else if (above >= 230) pop = { ...pop, left, bottom: vp.h - box.top + 12 };
    else if (right >= W + 28) pop = { ...pop, left: box.left + box.width + 16, top: sideTop };
    else if (box.left >= W + 28) pop = { ...pop, left: box.left - W - 16, top: sideTop };
    else pop = { ...pop, left: (vp.w - W) / 2, bottom: "calc(16px + env(safe-area-inset-bottom, 0px))" };
  }

  const spring = reduce ? { duration: 0 } : { type: "spring" as const, stiffness: 320, damping: 32 };

  return createPortal(
    <div className="tour" role="dialog" aria-modal="true" aria-labelledby="tour-title">
      <div className="tour-catch" onClick={e => e.stopPropagation()} />
      {box && (
        <motion.div
          className="tour-hole"
          initial={false}
          animate={{ top: box.top, left: box.left, width: box.width, height: box.height }}
          transition={spring}
          aria-hidden
        />
      )}
      <AnimatePresence mode="wait">
        {box && (
          <motion.div
            key={index}
            className="tour-pop"
            style={pop}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -4, scale: 0.98 }}
            transition={reduce ? { duration: 0.1 } : { type: "spring", stiffness: 420, damping: 30 }}
          >
            <div className="tour-top">
              <span className="tour-count">Étape {index + 1} sur {steps.length}</span>
              <button type="button" className="tour-x" onClick={close} aria-label="Fermer la visite"><X size={15} strokeWidth={2.2} /></button>
            </div>
            <h3 id="tour-title" className="tour-title">{step.title}</h3>
            <p className="tour-text">{step.text}</p>
            <div className="tour-foot">
              <div className="tour-dots" aria-hidden>
                {steps.map((_, i) => <span key={i} className={i === index ? "on" : i < index ? "done" : ""} />)}
              </div>
              <div className="tour-btns">
                {index > 0 && (
                  <button type="button" className="tour-btn ghost" onClick={() => setIndex(index - 1)} aria-label="Étape précédente">
                    <ChevronLeft size={16} strokeWidth={2.2} />
                  </button>
                )}
                <button ref={primaryRef} type="button" className="tour-btn primary" onClick={next}>
                  {last ? "C'est parti" : "Suivant"}{!last && <ArrowRight size={15} strokeWidth={2.2} />}
                </button>
              </div>
            </div>
            {!last && <button type="button" className="tour-skip" onClick={close}>Passer la visite</button>}
          </motion.div>
        )}
      </AnimatePresence>
    </div>,
    document.body,
  );
}
