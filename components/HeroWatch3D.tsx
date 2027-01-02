"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";

type Watch = "longines" | "omega";
type Viewer = {
  hodinky: (watch: Watch) => void;
  opravit: () => void;
  destroy: () => void;
};
type ViewerModule = {
  mount: (
    el: HTMLElement,
    options: {
      kotva: HTMLElement;
      model: Promise<ArrayBuffer>;
      onReady: () => void;
      onError: () => void;
      onOmega?: () => void;
      onHodinky: (watch: Watch) => void;
      onDetail: (detail: number) => void;
      onOprava: (running: boolean) => void;
    },
  ) => Viewer;
};

// Predpripravený balík (three.js + hodinky), zdroj a zostavenie: scripts/hero3d.
const VIEWER_URL = "/hero/3d/viewer.v7.js";
const MODEL_URL = "/hero/3d/model.v2.glb";
const DATA_URLS = [
  MODEL_URL,
  "/hero/3d/draco/draco_wasm_wrapper.js",
  "/hero/3d/draco/draco_decoder.wasm",
];
const POSTER_URL = "/hero/watch-3d.v4.webp";

// Omega je zatiaľ schovaná: bez nej sa nesťahuje a prepínač hodiniek sa neukáže.
const SHOW_OMEGA: boolean = false;

type Beat = {
  value: string;
  rate: string;
  slow: string;
  jewel: { title: string; text: string };
  lift: { title: string; text: string };
  error: { title: string; text: string; before: string; tick: string; tock: string; axis: string; centre: string; example: string; fix: string };
};

const WATCHES: Record<Watch, string> = { longines: "Longines", omega: "Omega" };

async function loadModel() {
  const response = await fetch(MODEL_URL, { priority: "low" });
  if (!response.ok) throw new Error(`3D model: ${response.status}`);
  return response.arrayBuffer();
}

function Caption({
  visible,
  title,
  wide = false,
  children,
}: {
  visible: boolean;
  title: string;
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <div
      aria-hidden={!visible}
      className={`[grid-area:1/1] transition-opacity duration-500 ${wide ? "max-w-lg" : "max-w-[13rem]"} ${visible ? "delay-500" : "opacity-0"}`}
    >
      <p className="whitespace-nowrap font-serif text-32 leading-none text-ink lg:text-48">{title}</p>
      <div className="mt-2 text-sm text-ink-muted">{children}</div>
    </div>
  );
}

// Kmit zotrvačky ako sínusoida. Zlatá čiara je os kotvy, ružová stred kmitu; kde vlna pretne os, hodinky tiknú.
// Kým stredy nesedia, trvá tik a tak rôzne dlho. Čísla sú skutočné (pri 18 000 tiknutiach za hodinu trvá tik
// 200 ms), posun vlny je zväčšený, aby bolo vidno aj 1 ms. Pero vpravo kreslí súčasný stav a záznam
// odchádza doľava, takže po pootočení objímky vidno, ako sa ružová čiara ohne a dobehne na os.
const BEAT_ERROR = [9, 1, 0.1];
const WAVE_PER_MS = 0.07;
const AXIS_COLOR = "#d9a441";
const CENTRE_COLOR = "#e0457f";

function BeatTrace({ step, running, error }: { step: 0 | 1 | 2; running: boolean; error: Beat["error"] }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const readout = useRef<HTMLSpanElement>(null);
  const target = useRef(0);
  const comma = error.before.includes(",");

  useEffect(() => {
    target.current = step;
  }, [step]);

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!running || !el || !ctx) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const w = el.clientWidth;
    const h = el.clientHeight;
    el.width = w * ratio;
    el.height = h * ratio;
    ctx.scale(ratio, ratio);
    const style = getComputedStyle(el);
    const ink = style.color;
    ctx.font = `11px ${style.fontFamily}`;
    ctx.textAlign = "center";
    const axis = h * 0.38;
    const amp = h * 0.25;
    const period = 190; // šírka jedného kmitu v px
    const speed = 60; // px za sekundu
    const k = (Math.PI * 2) / period;
    const pen = w - 46;
    const format = (ms: number) => ms.toFixed(1).replace(".", comma ? "," : ".");
    const history: { at: number; ms: number }[] = [];
    let level = 0;
    let from = BEAT_ERROR[0];
    let ms = from;
    let progress = 1;
    let shift = 0;
    let last = performance.now();
    let frame = 0;

    // plocha medzi vlnou a osou od jedného tiknutia po druhé; keď je úsek celý, pod ním je jeho trvanie
    function beat(x0: number, x1: number, below: boolean, done: boolean, error0: number, wave: Float32Array) {
      ctx!.fillStyle = ink;
      ctx!.globalAlpha = below ? 0.2 : 0.07;
      ctx!.beginPath();
      ctx!.moveTo(x0, axis);
      for (let x = Math.max(0, Math.ceil(x0)); x < x1; x++) ctx!.lineTo(x, wave[x]);
      ctx!.lineTo(x1, axis);
      ctx!.fill();
      ctx!.globalAlpha = 1;
      if (done && x0 > -40)
        ctx!.fillText(
          `${below ? error.tick : error.tock} ${format(below ? 200 + error0 : 200 - error0)}`,
          (x0 + x1) / 2,
          h - 3,
        );
    }

    function draw(now: number) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (target.current !== level) {
        level = target.current;
        from = ms;
        progress = 0;
      }
      // rovnako dlho, ako sa pri hodinkách posúva ružová čiara
      progress = Math.min(1, progress + dt / 1.3);
      ms = from + (BEAT_ERROR[level] - from) * progress * progress * (3 - 2 * progress);
      shift += dt * speed;
      history.push({ at: shift, ms });
      while (history.length > 2 && history[1].at < shift - pen - period) history.shift();
      ctx!.clearRect(0, 0, w, h);

      // stav v mieste x je ten, ktorý platil, keď tadiaľ prešlo pero
      const errors = new Float32Array(pen + period + 1);
      for (let x = pen, n = history.length - 1; x >= -period; x--) {
        while (n > 0 && history[n].at > shift - (pen - x)) n--;
        errors[x + period] = history[n].ms;
      }
      const swing = (x: number) => errors[x + period] * WAVE_PER_MS + Math.sin(k * (x + shift));
      const wave = new Float32Array(pen + 1);
      for (let x = 0; x <= pen; x++) wave[x] = axis + swing(x) * amp;

      // tiknutia: miesta, kde vlna pretne os
      const ticks: number[] = [];
      for (let x = 1 - period; x <= pen; x++) {
        const a = swing(x - 1);
        const b = swing(x);
        if (a > 0 !== b > 0) ticks.push(x - 1 + a / (a - b));
      }
      ticks.forEach((x0, n) => {
        const x1 = ticks[n + 1] ?? pen;
        if (x1 <= 0) return;
        const middle = Math.round((x0 + x1) / 2);
        beat(x0, x1, swing(middle) > 0, n + 1 < ticks.length, errors[middle + period], wave);
      });

      // os kotvy a stred kmitu, pri pere s vyznačeným rozdielom
      const gap = ms * WAVE_PER_MS * amp;
      ctx!.globalAlpha = 0.3;
      ctx!.fillStyle = CENTRE_COLOR;
      ctx!.fillRect(pen + 10, axis, w - pen - 14, gap);
      ctx!.globalAlpha = 1;
      ctx!.lineWidth = 2;
      ctx!.strokeStyle = CENTRE_COLOR;
      ctx!.beginPath();
      for (let x = 0; x <= pen; x++) ctx!.lineTo(x, axis + errors[x + period] * WAVE_PER_MS * amp);
      ctx!.lineTo(w, axis + gap);
      ctx!.stroke();
      ctx!.strokeStyle = AXIS_COLOR;
      ctx!.lineWidth = 1.5;
      ctx!.setLineDash([7, 4]);
      ctx!.beginPath();
      ctx!.moveTo(0, axis);
      ctx!.lineTo(w, axis);
      ctx!.stroke();
      ctx!.setLineDash([]);

      ctx!.strokeStyle = ctx!.fillStyle = ink;
      ctx!.lineWidth = 2;
      ctx!.beginPath();
      wave.forEach((y, x) => ctx!.lineTo(x, y));
      ctx!.stroke();
      for (const x of ticks) {
        ctx!.globalAlpha = 0.3;
        ctx!.fillRect(x - 0.5, axis, 1, h - axis);
        ctx!.globalAlpha = 1;
        ctx!.beginPath();
        ctx!.arc(x, axis, 3, 0, Math.PI * 2);
        ctx!.fill();
      }
      ctx!.beginPath();
      ctx!.arc(pen, wave[pen], 4.5, 0, Math.PI * 2);
      ctx!.fill();
      if (readout.current) readout.current.textContent = `${format(ms)} ms`;
      frame = requestAnimationFrame(draw);
    }
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [running, comma, error.tick, error.tock]);

  return (
    <>
      <canvas
        ref={canvas}
        className="mt-3 block h-24 w-full text-ink [mask-image:linear-gradient(90deg,transparent,#000_8%)]"
      />
      <span className="mt-2 flex flex-wrap items-baseline gap-x-4">
        <span>
          <span ref={readout} className="font-serif text-24 leading-none text-ink tabular-nums">
            {error.before}
          </span>{" "}
          {error.example}
        </span>
        {[
          [AXIS_COLOR, error.axis],
          [CENTRE_COLOR, error.centre],
        ].map(([color, label]) => (
          <span key={color} className="inline-flex items-center gap-1.5">
            <span className="h-0.5 w-4" style={{ backgroundColor: color }} />
            {label}
          </span>
        ))}
      </span>
    </>
  );
}

// Živé 3D hodinky, ktoré ukazujú skutočný čas. Snímka pod nimi sa zobrazí hneď; skript
// a model sa sťahujú súbežne na pozadí a hodinky sa spustia až po načítaní stránky. Omega sa
// stiahne až potom a s Longines sa striedajú; ťah a remienok Longines sa striedajú tiež samy. Ak prehliadač nemá WebGL alebo sťahovanie zlyhá, ostane snímka.
export function HeroWatch3D({
  alt,
  labels,
  watchLabel,
  beat,
}: {
  alt: string;
  labels: Record<Watch, string>;
  watchLabel: string;
  beat: Beat;
}) {
  const box = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const viewer = useRef<Viewer | null>(null);
  const [ready, setReady] = useState(false);
  const [watch, setWatch] = useState<Watch>("longines");
  const [omegaReady, setOmegaReady] = useState(false);
  // 0 nič, 1 zotrvačka je vybratá pred kamerou, 2 spomalený záber na vlások, 3 impulzný kameň, 4 uhol zdvihu, 5 beat error, 6 po prvom pootočení, 7 opravený
  const [detail, setDetail] = useState(0);
  const [fixing, setFixing] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const model = loadModel();
    model.catch(() => {}); // chybu spracuje prehliadač modelu cez onError
    async function start() {
      try {
        const { mount }: ViewerModule = await import(
          /* webpackIgnore: true */ VIEWER_URL
        );
        if (cancelled || !box.current || !frame.current) return;
        viewer.current = mount(box.current, {
          kotva: frame.current,
          model,
          onReady: () => !cancelled && setReady(true),
          onError: () => {},
          onOmega: SHOW_OMEGA ? () => !cancelled && setOmegaReady(true) : undefined,
          onHodinky: (next) => !cancelled && setWatch(next),
          onDetail: (next) => !cancelled && setDetail(next),
          onOprava: (next) => !cancelled && setFixing(next),
        });
      } catch {
        // Bez WebGL alebo bez siete ostane statická snímka.
      }
    }

    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });

    return () => {
      cancelled = true;
      window.removeEventListener("load", start);
      viewer.current?.destroy();
      viewer.current = null;
    };
  }, []);

  return (
    <>
      {/* Sťahovanie začne už z HTML, súbežne so stránkou; nízka priorita ho drží za textom a snímkou. */}
      <link rel="modulepreload" href={VIEWER_URL} fetchPriority="low" />
      {DATA_URLS.map((url) => (
        <link
          key={url}
          rel="preload"
          as="fetch"
          href={url}
          crossOrigin="anonymous"
          fetchPriority="low"
        />
      ))}
      {/* Plátno presahuje rámček až po okraje obrazovky, aby sa ťah pri otáčaní neorezal. Na mobile
          končí nad textom, od lg vypĺňa celú úvodnú sekciu (rodič je vtedy static). */}
      <div
        ref={box}
        role="img"
        aria-label={labels[watch]}
        aria-hidden={!ready}
        tabIndex={ready ? 0 : -1}
        className={`absolute -inset-x-4 -top-8 bottom-16 motion-reduce:bottom-0 cursor-grab touch-pan-y select-none transition-opacity duration-700 [mask-image:linear-gradient(transparent,#000_9%,#000_85%,transparent)] sm:-inset-x-6 sm:-top-12 lg:inset-0 ${ready ? "" : "pointer-events-none opacity-0"}`}
      />
      <div ref={frame} className="pointer-events-none relative aspect-square">
        {/* Snímka je 1,5× väčšia než rámček, aby sa na nej zmestil rozopnutý ťah; okraje miznú rovnako ako plátno. */}
        <div className="hero-reveal absolute -inset-[25%] [mask-image:linear-gradient(transparent_11%,#000_18%,#000_73%,transparent_83%)] lg:[mask-image:linear-gradient(transparent_11%,#000_18%,#000_77%,transparent_89%)]">
          <Image
            src={POSTER_URL}
            alt={ready ? "" : alt}
            fill
            priority
            sizes="(min-width: 1024px) 70vw, 150vw"
            className={`object-cover transition-opacity duration-700 ${ready ? "opacity-0" : ""}`}
          />
        </div>
        {/* Popis k záberu na zotrvačku; bloky ležia na sebe a striedajú sa podľa kroku animácie */}
        <div
          aria-hidden={!detail}
          className="absolute inset-x-0 bottom-0 grid items-end md:bottom-[18%] lg:bottom-0 lg:-left-6"
        >
          <Caption visible={detail === 1 || detail === 2} title={beat.value}>
            {beat.rate}
            <span
              className={`block transition-opacity duration-700 ${detail === 2 ? "" : "opacity-0"}`}
            >
              {beat.slow}
            </span>
          </Caption>
          <Caption visible={detail === 3} title={beat.jewel.title}>
            {beat.jewel.text}
          </Caption>
          <Caption visible={detail === 4} title={beat.lift.title}>
            {beat.lift.text}
          </Caption>
          <Caption wide visible={detail >= 5} title={beat.error.title}>
            {beat.error.text}
            <BeatTrace running={detail >= 5} step={detail === 5 ? 0 : detail === 6 ? 1 : 2} error={beat.error} />
          </Caption>
        </div>
        {omegaReady && (
          <div role="group" aria-label={watchLabel} className="pointer-events-auto absolute bottom-2 left-0 flex">
            {(Object.keys(WATCHES) as Watch[]).map((key) => (
              <button
                key={key}
                type="button"
                aria-pressed={watch === key}
                onClick={() => viewer.current?.hodinky(key)}
                className={`flex h-11 cursor-pointer items-center px-2 text-sm transition-colors ${watch === key ? "text-ink" : "text-ink-muted hover:text-ink"}`}
              >
                <span
                  className={`border-b pb-0.5 ${watch === key ? "border-ink" : "border-transparent"}`}
                >
                  {WATCHES[key]}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
      {/* Beat error a jeho oprava sa prehrajú len na požiadanie; pri obmedzenom pohybe sa strojček nerozoberá.
          Na mobile je tlačidlo pod hodinkami, od lg v pravom dolnom rohu rámčeka. */}
      <div className="pointer-events-none relative mt-2 flex justify-end motion-reduce:hidden lg:-mt-14">
        <Button
          variant="secondary"
          fullWidthOnMobile
          disabled={!ready || fixing}
          onClick={() => viewer.current?.opravit()}
          className={`pointer-events-auto h-14 cursor-pointer lg:disabled:pointer-events-none lg:disabled:opacity-0 ${ready ? "" : "invisible"}`}
          style={{ backgroundColor: "var(--white)" }}
        >
          {beat.error.fix}
        </Button>
      </div>
    </>
  );
}
