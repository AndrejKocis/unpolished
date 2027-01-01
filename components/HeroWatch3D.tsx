"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

type Watch = "longines" | "omega";
type Viewer = {
  hodinky: (watch: Watch) => void;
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
    },
  ) => Viewer;
};

// Predpripravený balík (three.js + hodinky), zdroj a zostavenie: scripts/hero3d.
const VIEWER_URL = "/hero/3d/viewer.v4.js";
const MODEL_URL = "/hero/3d/model.v2.glb";
const DATA_URLS = [
  MODEL_URL,
  "/hero/3d/draco/draco_wasm_wrapper.js",
  "/hero/3d/draco/draco_decoder.wasm",
];
const POSTER_URL = "/hero/watch-3d.v4.webp";

// Omega je zatiaľ schovaná: bez nej sa nesťahuje a prepínač hodiniek sa neukáže.
const SHOW_OMEGA: boolean = false;

const WATCHES: Record<Watch, string> = { longines: "Longines", omega: "Omega" };

async function loadModel() {
  const response = await fetch(MODEL_URL, { priority: "low" });
  if (!response.ok) throw new Error(`3D model: ${response.status}`);
  return response.arrayBuffer();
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
  beat: { value: string; rate: string; slow: string };
}) {
  const box = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const viewer = useRef<Viewer | null>(null);
  const [ready, setReady] = useState(false);
  const [watch, setWatch] = useState<Watch>("longines");
  const [omegaReady, setOmegaReady] = useState(false);
  // 0 nič, 1 zotrvačka je vybratá pred kamerou, 2 spomalený záber na vlások
  const [detail, setDetail] = useState(0);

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
        className={`absolute -inset-x-4 -top-8 bottom-0 cursor-grab touch-pan-y select-none transition-opacity duration-700 [mask-image:linear-gradient(transparent,#000_9%,#000_85%,transparent)] sm:-inset-x-6 sm:-top-12 lg:inset-0 ${ready ? "" : "pointer-events-none opacity-0"}`}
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
        {/* Frekvencia kalibru vedľa vybratej zotrvačky */}
        <div
          aria-hidden={!detail}
          className={`absolute bottom-0 left-0 transition-opacity duration-700 md:bottom-[18%] lg:bottom-0 lg:-left-6 ${detail ? "" : "opacity-0"}`}
        >
          <p className="font-serif text-32 leading-none text-ink lg:text-48">{beat.value}</p>
          <p className="mt-2 text-sm text-ink-muted">{beat.rate}</p>
          <p
            className={`text-sm text-ink-muted transition-opacity duration-700 ${detail === 2 ? "" : "opacity-0"}`}
          >
            {beat.slow}
          </p>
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
    </>
  );
}
