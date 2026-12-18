"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, Expand } from "lucide-react";
import CabinImage from "./CabinImage";

function Gallery({ images = [], name }) {
  const [active, setActive] = useState(0);

  if (!images.length) return null;

  const current = images[Math.min(active, images.length - 1)];
  const hasMultiple = images.length > 1;

  const goTo = (index) => {
    setActive((index + images.length) % images.length);
  };

  return (
    <div className="space-y-3">
      <div className="group relative aspect-[16/11] overflow-hidden rounded-[1.75rem] border border-white/10 shadow-card">
        <CabinImage
          src={current.image_url}
          alt={`Cabane ${name} — photo ${active + 1}`}
          sizes="(max-width: 1024px) 100vw, 780px"
          priority
          className="object-cover"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-primary-950/60 via-transparent to-primary-950/10" />

        <div className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-primary-950/70 px-3 py-1.5 text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-primary-100 backdrop-blur">
          <Expand className="h-3 w-3 text-accent-400" />
          {active + 1} / {images.length}
        </div>

        {hasMultiple && (
          <>
            <button
              type="button"
              onClick={() => goTo(active - 1)}
              className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/10 bg-primary-950/70 text-primary-100 opacity-0 backdrop-blur transition-all hover:bg-accent-500 hover:text-primary-950 group-hover:opacity-100"
              aria-label="Photo précédente"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => goTo(active + 1)}
              className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/10 bg-primary-950/70 text-primary-100 opacity-0 backdrop-blur transition-all hover:bg-accent-500 hover:text-primary-950 group-hover:opacity-100"
              aria-label="Photo suivante"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}
      </div>

      {hasMultiple && (
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-5">
          {images.map((image, index) => (
            <button
              key={image.id ?? image.image_url}
              type="button"
              onClick={() => setActive(index)}
              className={`relative aspect-[4/3] overflow-hidden rounded-xl border transition-all ${
                index === active
                  ? "border-accent-500 ring-1 ring-accent-500/50"
                  : "border-white/10 opacity-70 hover:opacity-100"
              }`}
              aria-label={`Afficher la photo ${index + 1}`}
            >
              <CabinImage
                src={image.image_url}
                alt={`Aperçu ${index + 1} de la cabane ${name}`}
                sizes="120px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default Gallery;
