"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

type Strap = "tah" | "koza" | "brus";
type Viewer = { vyber: (strap: Strap) => void; destroy: () => void };
type ViewerModule = {
  mount: (el: HTMLElement, options: { onReady: () => void; onError: () => void }) => Viewer;
};

// Predpripravený balík (three.js + hodinky), zdroj a zostavenie: scripts/hero3d.
const VIEWER_URL = "/hero/3d/viewer.v1.js";
const POSTER_URL = "/hero/watch-3d.v1.webp";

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
  const viewer = useRef<Viewer | null>(null);
  const [ready, setReady] = useState(false);
  const [strap, setStrap] = useState<Strap>("tah");

  useEffect(() => {
    let cancelled = false;

    async function start() {
      try {
        const { mount }: ViewerModule = await import(/* webpackIgnore: true */ VIEWER_URL);
        if (cancelled || !box.current) return;
        viewer.current = mount(box.current, {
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
    <div className="absolute inset-0">
      <div className="absolute inset-0 [mask-image:linear-gradient(#000_78%,transparent)]">
        <Image
          src={POSTER_URL}
          alt={ready ? "" : alt}
          fill
          priority
          sizes="(min-width: 1024px) 50vw, 100vw"
          className={`object-cover transition-opacity duration-700 ${ready ? "opacity-0" : ""}`}
        />
        <div
          ref={box}
          role="img"
          aria-label={label}
          aria-hidden={!ready}
          tabIndex={ready ? 0 : -1}
          className={`absolute inset-0 cursor-grab touch-pan-y select-none transition-opacity duration-700 ${ready ? "" : "pointer-events-none opacity-0"}`}
        />
      </div>
      {ready && (
        <div
          role="group"
          aria-label={strapLabel}
          className="absolute bottom-3 left-1/2 flex -translate-x-1/2 border border-line bg-white"
        >
          {(Object.keys(straps) as Strap[]).map((key) => (
            <button
              key={key}
              type="button"
              aria-pressed={strap === key}
              onClick={() => {
                viewer.current?.vyber(key);
                setStrap(key);
              }}
              className={`cursor-pointer whitespace-nowrap px-3 py-3 text-13 transition-colors sm:px-4 ${strap === key ? "bg-ink text-white" : "text-ink hover:opacity-70"}`}
            >
              {straps[key]}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
