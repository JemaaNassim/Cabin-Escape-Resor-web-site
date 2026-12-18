"use client";

import { useState } from "react";
import Image from "next/image";
import { PhotoIcon } from "@heroicons/react/24/outline";

function CabinImage({
  src,
  alt,
  sizes,
  className = "",
  priority = false,
}) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        role="img"
        aria-label={`${alt} — photo indisponible`}
        className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-primary-900 text-primary-400"
      >
        <PhotoIcon aria-hidden="true" className="h-10 w-10" />
        <span className="text-sm">Photo indisponible</span>
      </div>
    );
  }

  return (
    <Image
      src={src}
      fill
      sizes={sizes}
      alt={alt}
      className={className}
      priority={priority}
      unoptimized
      onError={() => setHasError(true)}
    />
  );
}

export default CabinImage;
