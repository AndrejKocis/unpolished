"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

type Strap = "tah" | "koza";
type Viewer = { vyber: (strap: Strap) => void; destroy: () => void };
type ViewerModule = {
  mount: (
    el: HTMLElement,
    options: { kotva: HTMLElement; onReady: () => void; onError: () => void },
  ) => Viewer;
};

// Predpripravený balík (three.js + hodinky), zdroj a zostavenie: scripts/hero3d.
const VIEWER_URL = "/hero/3d/viewer.v2.js";
const POSTER_URL = "/hero/watch-3d.v2.webp";

// Farby krúžkov zodpovedajú materiálom v 3D modeli.
const SWATCHES: Record<Strap, string> = {
  tah: "linear-gradient(135deg, #f1f1ef 0%, #b4b4b1 38%, #83837f 62%, #cfcfcc 100%)",
  koza: "#85492a",
};

// Živé 3D hodinky, ktoré ukazujú skutočný čas. Snímka pod nimi sa zobrazí hneď; model sa začne
// sťahovať až po načítaní stránky. Ak prehliadač nemá WebGL alebo sťahovanie zlyhá, ostane snímka.
export function HeroWatch3D({
  alt,
  label,
  strapLabel,
  straps,
}: {
  alt: string;
  label: string;
  strapLabel: string;
  straps: Record<Strap, string>;
}) {
  const box = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const viewer = useRef<Viewer | null>(null);
  const [ready, setReady] = useState(false);
  const [strap, setStrap] = useState<Strap>("tah");

  useEffect(() => {
    let cancelled = false;

    async function start() {
      try {
        const { mount }: ViewerModule = await import(/* webpackIgnore: true */ VIEWER_URL);
        if (cancelled || !box.current || !frame.current) return;
        viewer.current = mount(box.current, {
          kotva: frame.current,
          onReady: () => !cancelled && setReady(true),
          onError: () => {},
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
      {/* Plátno presahuje rámček až po okraje obrazovky, aby sa ťah pri otáčaní neorezal. Na mobile
          končí nad textom, od lg vypĺňa celú úvodnú sekciu (rodič je vtedy static). */}
      <div
        ref={box}
        role="img"
        aria-label={label}
        aria-hidden={!ready}
        tabIndex={ready ? 0 : -1}
        className={`absolute -inset-x-4 -top-8 bottom-0 cursor-grab touch-pan-y select-none transition-opacity duration-700 [mask-image:linear-gradient(transparent,#000_9%,#000_85%,transparent)] sm:-inset-x-6 sm:-top-12 lg:inset-0 ${ready ? "" : "pointer-events-none opacity-0"}`}
      />
      <div ref={frame} className="pointer-events-none relative aspect-square">
        <div className="hero-reveal absolute inset-0 [mask-image:linear-gradient(#000_78%,transparent)]">
          <Image
            src={POSTER_URL}
            alt={ready ? "" : alt}
            fill
            priority
            sizes="(min-width: 1024px) 50vw, 100vw"
            className={`object-cover transition-opacity duration-700 ${ready ? "opacity-0" : ""}`}
          />
        </div>
        {ready && (
          <div
            role="group"
            aria-label={strapLabel}
            className="pointer-events-auto absolute bottom-2 left-0 flex"
          >
            {(Object.keys(straps) as Strap[]).map((key) => (
              <button
                key={key}
                type="button"
                title={straps[key]}
                aria-label={straps[key]}
                aria-pressed={strap === key}
                onClick={() => {
                  viewer.current?.vyber(key);
                  setStrap(key);
                }}
                className="swatch group flex size-12 cursor-pointer items-center justify-center"
              >
                <span
                  className={`border p-[3px] transition-colors ${strap === key ? "border-ink" : "border-transparent group-hover:border-ink-muted"}`}
                >
                  <span
                    className="block size-7 border border-ink/15"
                    style={{ background: SWATCHES[key] }}
                  />
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
