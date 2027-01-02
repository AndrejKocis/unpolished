"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { serviceContactLinks } from "@/lib/constants";

type Repair = "cistenie" | "pruzina" | "vlasok" | "beat" | "kamen" | "cap" | "magnet" | "rotor" | "kotva";
type Reading = {
  amp: number;
  signal: boolean;
  rate: number;
  be: number;
  res: number;
  sum: number;
};
type Viewer = {
  hraj: (repair: Repair, step?: number) => void;
  krok: (step: number) => void;
  pauza: (paused: boolean) => void;
  destroy: () => void;
};
type ViewerModule = {
  mount: (
    el: HTMLElement,
    options: {
      onKrok: (step: number) => void;
      onKoniec: () => void;
      onStav: (reading: Reading) => void;
      onPriebeh: (step: number, progress: number) => void;
    },
  ) => Promise<Viewer | undefined>;
};
type Step = { title: string; text: string };
type Texts = {
  title: string;
  intro: string;
  choose: string;
  alt: string;
  hint: string;
  healthy: Step;
  previous: string;
  next: string;
  pause: string;
  play: string;
  again: string;
  step: string;
  contact: {
    title: string;
    text: string;
    whatsapp: string;
    email: string;
    message: string;
    subject: string;
  };
  readings: {
    title: string;
    example: string;
    amplitude: string;
    rate: string;
    rateUnit: string;
    beat: string;
    reserve: string;
    trace: string;
  };
  items: Record<Repair, { name: string; sign: string; steps: Step[] }>;
};

// Predpripravený balík (three.js + strojček), zdroj a zostavenie: scripts/hero3d. Poradie krokov určuje poruchy.js.
const VIEWER_URL = "/hero/3d/servis.v8.js";
const POSTER_URL = "/service/caliber.v1.webp";
const REPAIRS: Repair[] = ["cistenie", "pruzina", "kamen", "cap", "rotor", "vlasok", "magnet", "beat", "kotva"];
const FULL_RESERVE = 39;
const HEALTHY: Reading = { amp: 300, signal: true, rate: 6, be: 0.3, res: FULL_RESERVE, sum: 0 };
const TICK_COLOR = "#d9a441";
const TOCK_COLOR = "#e0457f";

// Záznam ako na timegrapheri: každé tiknutie je bod. Sklon radu je odchýlka chodu, vzdialenosť
// dvoch radov beat error, rozptyl nepravidelný chod. Mierka je skutočná: výška záznamu = 24 ms.
function drawTrace(canvas: HTMLCanvasElement, points: { y: number; tick: boolean }[], shift: number) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) {
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
  }
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = getComputedStyle(canvas).color;
  ctx.globalAlpha = 0.15;
  for (const y of [0.25, 0.5, 0.75]) ctx.fillRect(0, Math.round(h * y), w, 1);
  ctx.globalAlpha = 1;
  points.forEach((point, n) => {
    const x = w - 6 - (points.length - 1 - n + shift) * DOT_STEP;
    if (x < 0 || Number.isNaN(point.y)) return;
    ctx.fillStyle = point.tick ? TICK_COLOR : TOCK_COLOR;
    ctx.beginPath();
    ctx.arc(x, point.y * h, 1.8, 0, Math.PI * 2);
    ctx.fill();
  });
}
const DOT_STEP = 5;
const BEAT = 0.2; // 18 000 tiknutí za hodinu
const WINDOW_MS = 24;

function Readings({
  texts,
  decimal,
  reading,
}: {
  texts: Texts["readings"];
  decimal: string;
  reading: React.RefObject<Reading>;
}) {
  const panel = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const amplitude = useRef<HTMLElement>(null);
  const rate = useRef<HTMLElement>(null);
  const beat = useRef<HTMLElement>(null);
  const reserve = useRef<HTMLElement>(null);
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const points: { y: number; tick: boolean }[] = [];
    let phase = 0.5;
    let tick = true;
    let clock = 0;
    let last = performance.now();
    let frame = 0;
    let updated = 0;

    function add() {
      const r = reading.current;
      phase -= (r.rate / 86400) * BEAT * (1000 / WINDOW_MS);
      const noise = r.sum * (Math.random() - 0.5) * 3 + (Math.random() - 0.5) * 0.25;
      const y = phase + ((tick ? -1 : 1) * r.be * 0.5 + noise) / WINDOW_MS;
      points.push({ y: r.signal ? y - Math.floor(y) : NaN, tick });
      if (points.length > 260) points.shift();
      tick = !tick;
    }

    function numbers() {
      const r = reading.current;
      const fixed = (value: number) => value.toFixed(1).replace(".", decimal);
      if (amplitude.current) amplitude.current.textContent = r.amp ? `${Math.round(r.amp)}°` : "0°";
      if (rate.current)
        rate.current.textContent = r.signal ? `${r.rate > 0 ? "+" : ""}${Math.round(r.rate)}` : "–";
      if (beat.current) beat.current.textContent = r.signal ? fixed(r.be) : "–";
      if (reserve.current) reserve.current.textContent = `${Math.round(r.res)} h`;
      if (bar.current) bar.current.style.transform = `scaleX(${Math.max(0, Math.min(1, r.res / FULL_RESERVE))})`;
    }

    function draw(now: number) {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      clock += dt;
      while (clock >= BEAT) {
        clock -= BEAT;
        add();
      }
      if (now - updated > 120) {
        updated = now;
        numbers();
      }
      // pri obmedzenom pohybe sa záznam neposúva plynule, len sa raz za čas prekreslí
      if (!still || Math.floor(now / 1000) !== Math.floor((now - dt * 1000) / 1000))
        drawTrace(el!, points, still ? 0 : clock / BEAT);
      frame = requestAnimationFrame(draw);
    }

    for (let n = 0; n < 200; n++) add();
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      last = performance.now();
      if (entry.isIntersecting) frame = requestAnimationFrame(draw);
    });
    observer.observe(panel.current ?? el);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [decimal, reading]);

  const cells = [
    { label: texts.amplitude, ref: amplitude, value: "300°", unit: "" },
    { label: texts.rate, ref: rate, value: "+6", unit: texts.rateUnit },
    { label: texts.beat, ref: beat, value: `0${decimal}3`, unit: "ms" },
  ];

  return (
    <div ref={panel} className="border-t border-line pt-4">
      <p className="flex justify-between gap-4 text-13 text-ink-muted">
        <span>{texts.title}</span>
        <span>{texts.example}</span>
      </p>
      <dl className="mt-3 grid grid-cols-3 gap-4">
        {cells.map((cell) => (
          <div key={cell.label}>
            <dt className="text-13 text-ink-muted">{cell.label}</dt>
            <dd className="mt-1 whitespace-nowrap">
              <span ref={cell.ref} className="font-serif text-24 leading-none tabular-nums">
                {cell.value}
              </span>
              {cell.unit && <span className="ml-1 text-13 text-ink-muted">{cell.unit}</span>}
            </dd>
          </div>
        ))}
      </dl>
      <canvas ref={canvas} role="img" aria-label={texts.trace} className="mt-4 block h-20 w-full text-ink" />
      <div className="mt-4 flex items-baseline justify-between gap-4 text-13 text-ink-muted">
        <span>{texts.reserve}</span>
        <span ref={reserve} className="text-15 text-ink tabular-nums">
          {FULL_RESERVE} h
        </span>
      </div>
      <div className="mt-2 h-1 bg-line">
        <div ref={bar} className="h-full origin-left" style={{ backgroundColor: TICK_COLOR }} />
      </div>
    </div>
  );
}

// Strojček Longines 19ASD, na ktorom sa prehrajú najčastejšie opravy. Balík sa stiahne, až keď sa sekcia
// priblíži k obrazovke; dovtedy a bez WebGL je na jej mieste snímka a kroky sa dajú čítať ďalej.
export function ServiceWatch3D({ texts, decimal }: { texts: Texts; decimal: string }) {
  const section = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const viewer = useRef<Viewer | null>(null);
  const reading = useRef<Reading>(HEALTHY);
  const bars = useRef<(HTMLSpanElement | null)[]>([]);
  const wanted = useRef<Repair | null>(null);
  const [ready, setReady] = useState(false);
  const [repair, setRepair] = useState<Repair | null>(null);
  const [step, setStep] = useState(0);
  const [state, setState] = useState<"playing" | "paused" | "done">("playing");

  useEffect(() => {
    let cancelled = false;
    async function start() {
      try {
        const { mount }: ViewerModule = await import(/* webpackIgnore: true */ VIEWER_URL);
        if (cancelled || !box.current) return;
        const mounted = await mount(box.current, {
          onKrok: (next) => !cancelled && setStep(next),
          onKoniec: () => !cancelled && setState("done"),
          onStav: (next) => {
            reading.current = next;
          },
          onPriebeh: (current, progress) =>
            bars.current.forEach((bar, n) => {
              if (bar) bar.style.transform = `scaleX(${n < current ? 1 : n > current ? 0 : progress})`;
            }),
        });
        if (cancelled || !mounted) {
          mounted?.destroy();
          return;
        }
        viewer.current = mounted;
        setReady(true);
        if (wanted.current) mounted.hraj(wanted.current);
      } catch {
        // Bez WebGL alebo bez siete ostane snímka a texty krokov.
      }
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        start();
      },
      { rootMargin: "500px" },
    );
    if (section.current) observer.observe(section.current);
    return () => {
      cancelled = true;
      observer.disconnect();
      viewer.current?.destroy();
      viewer.current = null;
    };
  }, []);

  function choose(next: Repair) {
    wanted.current = next;
    setRepair(next);
    setStep(0);
    setState("playing");
    viewer.current?.hraj(next);
    // na úzkej obrazovke je strojček pod tlačidlami, mimo záberu
    if (window.matchMedia("(max-width: 1023px)").matches)
      section.current?.scrollIntoView({
        block: "start",
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      });
  }
  function go(next: number) {
    setStep(next);
    setState("playing");
    viewer.current?.krok(next);
  }
  function toggle() {
    if (!repair) return;
    if (state === "done") return choose(repair);
    setState(state === "playing" ? "paused" : "playing");
    viewer.current?.pauza(state === "playing");
  }

  const steps = repair ? texts.items[repair].steps : [];
  const current = repair ? steps[step] : texts.healthy;
  const contact =
    repair && serviceContactLinks(texts.contact.message, texts.contact.subject, texts.items[repair].name);
  const control =
    "flex h-11 cursor-pointer items-center text-15 underline underline-offset-[3px] hover:opacity-70 disabled:cursor-default disabled:no-underline disabled:opacity-40";

  return (
    <section className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 lg:py-16">
      <h2 className="font-serif text-24">{texts.title}</h2>
      <p className="mt-2 max-w-[640px] text-15 text-ink-muted">{texts.intro}</p>
      <div role="group" aria-label={texts.choose} className="mt-8 grid grid-cols-2 gap-2 sm:grid-cols-3">
        {REPAIRS.map((key) => (
          <button
            key={key}
            type="button"
            aria-pressed={repair === key}
            onClick={() => choose(key)}
            data-umami-event="service-3d"
            data-umami-event-repair={key}
            className={`flex cursor-pointer flex-col border p-3 max-sm:last:col-span-2 text-left transition-colors sm:p-4 ${repair === key ? "border-ink bg-ink text-white" : "border-line hover:border-ink"}`}
          >
            <span className="block text-15">{texts.items[key].name}</span>
            <span className={`mt-1 block text-13 ${repair === key ? "opacity-70" : "text-ink-muted"}`}>
              {texts.items[key].sign}
            </span>
          </button>
        ))}
      </div>

      <div ref={section} className="mt-6 grid scroll-mt-16 gap-6 lg:grid-cols-12 lg:gap-10">
        <div className="relative aspect-square lg:col-span-7 lg:aspect-[7/6]">
          <Image
            src={POSTER_URL}
            alt={ready ? "" : texts.alt}
            fill
            sizes="(min-width: 1024px) 720px, 100vw"
            className={`object-contain transition-opacity duration-500 ${ready ? "opacity-0" : ""}`}
          />
          <div
            ref={box}
            role="img"
            aria-label={texts.alt}
            aria-hidden={!ready}
            tabIndex={ready ? 0 : -1}
            className={`absolute inset-0 cursor-grab touch-pan-y select-none overflow-clip transition-opacity duration-500 ${ready ? "" : "pointer-events-none opacity-0"}`}
          />
        </div>

        <div className="flex flex-col gap-6 lg:col-span-5 lg:justify-center">
          <div className="min-h-[232px] sm:min-h-[168px]">
            <div aria-live="polite">
              {repair && (
                <p className="text-13 text-ink-muted">
                  {texts.step} {step + 1}/{steps.length}
                </p>
              )}
              <h3 className="mt-1 font-serif text-24">{current.title}</h3>
              <p className="mt-2 text-15 leading-relaxed">{current.text}</p>
            </div>
            {!repair && <p className="mt-2 text-15 text-ink-muted">{texts.hint}</p>}
          </div>
          {repair && (
            <div>
              <div className="flex gap-1">
                {steps.map((item, n) => (
                  <button
                    key={item.title}
                    type="button"
                    aria-label={`${texts.step} ${n + 1}: ${item.title}`}
                    aria-current={n === step ? "step" : undefined}
                    onClick={() => go(n)}
                    className="group flex h-8 flex-1 cursor-pointer items-center"
                  >
                    <span className="block h-1 w-full overflow-hidden bg-line group-hover:bg-ink-muted">
                      <span
                        ref={(el) => {
                          bars.current[n] = el;
                        }}
                        className="block h-full origin-left bg-ink"
                        style={{ transform: `scaleX(${n < step ? 1 : 0})` }}
                      />
                    </span>
                  </button>
                ))}
              </div>
              <div className="flex gap-6">
                <button type="button" disabled={step === 0} onClick={() => go(step - 1)} className={control}>
                  {texts.previous}
                </button>
                <button
                  type="button"
                  disabled={!ready}
                  onClick={toggle}
                  className={`${control} motion-reduce:hidden`}
                >
                  {state === "done" ? texts.again : state === "paused" ? texts.play : texts.pause}
                </button>
                <button
                  type="button"
                  disabled={step === steps.length - 1}
                  onClick={() => go(step + 1)}
                  className={control}
                >
                  {texts.next}
                </button>
              </div>
            </div>
          )}
          <Readings texts={texts.readings} decimal={decimal} reading={reading} />
          {contact && (
            <div className="border-t border-line pt-4">
              <h3 className="font-serif text-18">{texts.contact.title}</h3>
              <p className="mt-1 text-15 text-ink-muted">{texts.contact.text}</p>
              <div className="mt-1 flex flex-wrap gap-x-6">
                <a
                  href={contact.whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-umami-event="whatsapp-click"
                  data-umami-event-watch={`service-${repair}`}
                  className={control}
                >
                  {texts.contact.whatsapp}
                </a>
                <a
                  href={contact.email}
                  data-umami-event="email-click"
                  data-umami-event-watch={`service-${repair}`}
                  className={control}
                >
                  {texts.contact.email}
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
