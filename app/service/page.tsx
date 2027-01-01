import type { Metadata } from "next";
import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { SectionDivider } from "@/components/SectionDivider";
import { getLocale } from "@/lib/i18n/server";
import { dictionaries } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/lib/i18n/locale";
import { Localized } from "@/components/Localized";
import { ServiceWatch3D } from "@/components/ServiceWatch3D";

// Dočasná ilustračná fotka (nie vlastná dielňa): Wikimedia Commons, CC0,
// https://commons.wikimedia.org/wiki/File:Roscheiderhof-lg1-uhrmacher-2a.jpg
const HERO_IMAGE = "/service/workshop.jpg";

// Vlastné reels z Instagramu, bez zvuku (hudba z Instagramu nemá licenciu pre web).
const VIDEOS = [
  { key: "hamilton", name: "Hamilton Thin-O-Matic", file: "hamilton-thin-o-matic", reel: "DgOIMkYNKG6" },
  { key: "longines", name: "Longines Heritage Classic Tuxedo", file: "longines-tuxedo", reel: "DgcnHmCtOJg" },
  { key: "prim", name: "Prim Brusel", file: "prim-brusel", reel: "DfFi8RVtSCq" },
  { key: "seiko", name: "Seiko Sportsmatic", file: "seiko-sportsmatic", reel: "DgFWdYwNt8j" },
] as const;

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const dict = dictionaries[locale];
  return {
    title: dict.service.title,
    description: dict.service.metaDescription,
  };
}

export default function ServicePage() {
  return <Localized>{(locale) => <ServicePageContent locale={locale} />}</Localized>;
}

function ServicePageContent({ locale }: { locale: Locale }) {
  const dict = dictionaries[locale].service;

  return (
    <div>
      {/* Farby textu sú pevné: na stmavenej fotke musí ostať svetlý v oboch režimoch. */}
      <section className="relative flex min-h-[360px] sm:min-h-[480px] items-end overflow-hidden bg-[#151515]">
        <Image src={HERO_IMAGE} alt={dict.heroAlt} fill priority sizes="100vw" className="object-cover" />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/20" />
        <div className="relative w-full max-w-[1280px] mx-auto px-4 sm:px-6 py-8 sm:py-12 text-[#f4f4f4]">
          <h1 className="font-serif text-32 lg:text-48">{dict.title}</h1>
          <p className="text-15 sm:text-18 mt-3">{dict.lead}</p>
        </div>
      </section>

      <ServiceWatch3D texts={dict.repairs} decimal={locale === "en" ? "." : ","} />

      <SectionDivider />

      <section className="max-w-[720px] mx-auto px-4 sm:px-6 py-12 lg:py-16 text-15 leading-relaxed">
        <h2 className="font-serif text-24 mb-4">{dict.processTitle}</h2>
        <div className="flex flex-col gap-4">
          {dict.process.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </section>

      <SectionDivider />

      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 py-12 lg:py-16">
        <h2 className="font-serif text-24">{dict.videosTitle}</h2>
        <p className="text-15 text-ink-muted mt-2">{dict.videosSubtitle}</p>
        <ul className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-10">
          {VIDEOS.map((video) => (
            <li key={video.key} className="flex flex-col">
              <video
                src={`/service/${video.file}.mp4`}
                poster={`/service/${video.file}.jpg`}
                controls
                muted
                playsInline
                preload="none"
                aria-label={`${dict.videoLabel}: ${video.name}`}
                className="aspect-[9/16] w-full bg-paper object-cover"
              />
              <h3 className="font-serif text-18 mt-4">{video.name}</h3>
              <p className="text-15 text-ink-muted mt-1 mb-3">{dict.videos[video.key]}</p>
              <a
                href={`https://www.instagram.com/reel/${video.reel}/`}
                target="_blank"
                rel="noopener noreferrer"
                data-umami-event="instagram-click"
                aria-label={`${dict.instagramLink}: ${video.name}`}
                className="mt-auto text-15 underline underline-offset-[3px]"
              >
                {dict.instagramLink}
              </a>
            </li>
          ))}
        </ul>
      </section>

      <SectionDivider />

      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 py-12 lg:py-16 flex flex-col items-start gap-4">
        <h2 className="font-serif text-24">{dict.contactTitle}</h2>
        <p className="text-15">{dict.contactText}</p>
        <Button href="/contact" fullWidthOnMobile>
          {dict.contactCta}
        </Button>
      </section>
    </div>
  );
}
