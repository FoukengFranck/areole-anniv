"use client";

import { useState } from "react";
import Image from "next/image";
import { ImageOff, Play } from "lucide-react";
import type { MemoryMedia } from "@/lib/types";
import { siteConfig } from "@/lib/config";

type MemoryCardProps = {
  item: MemoryMedia;
  /** true pour les cartes visibles en premier : chargement immédiat */
  eager: boolean;
};

export default function MemoryCard({ item, eager }: MemoryCardProps) {
  const [failed, setFailed] = useState(false);

  const isVideo = item.type === "video";
  const imageSrc = isVideo ? item.poster : item.src;
  const showImage = Boolean(imageSrc) && !failed;
  const photoMissing = !isVideo && failed;

  return (
    <figure className="m-0 flex h-full w-full select-none flex-col overflow-hidden rounded-2xl bg-ivory p-3 shadow-lifted ring-1 ring-bronze/20">
      <div className="relative min-h-0 flex-1 overflow-hidden rounded-xl bg-butter/60">
        {showImage && imageSrc ? (
          <Image
            src={imageSrc}
            alt={item.alt}
            fill
            sizes="(max-width: 640px) 80vw, 320px"
            quality={80}
            draggable={false}
            loading={eager ? "eager" : "lazy"}
            onError={() => setFailed(true)}
            className="object-cover"
          />
        ) : photoMissing ? (
          <div className="flex h-full flex-col items-center justify-center gap-3 px-4 text-center">
            <ImageOff className="h-8 w-8 text-bronze" aria-hidden="true" />
            <p className="font-body text-sm text-ink/70">
              {siteConfig.memories.mediaMissing}
            </p>
          </div>
        ) : (
          <div
            aria-hidden="true"
            className="h-full w-full"
            style={{
              background:
                "linear-gradient(135deg, #F8E7A1 0%, #F4D76E 55%, #C9A45C 100%)",
            }}
          />
        )}

        {isVideo && (
          <span
            aria-hidden="true"
            className="absolute inset-0 flex items-center justify-center"
          >
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-ivory/85 text-ink shadow-soft">
              <Play className="h-6 w-6 translate-x-0.5" fill="currentColor" />
            </span>
          </span>
        )}
      </div>

      <figcaption className="flex h-16 flex-col items-center justify-center pt-2 text-center">
        <span className="line-clamp-2 font-hand text-2xl leading-[1.05] text-ink">
          {item.caption}
        </span>
        {item.date && (
          <span className="mt-1 font-body text-[0.7rem] uppercase tracking-[0.2em] text-ink/70">
            {item.date}
          </span>
        )}
      </figcaption>
    </figure>
  );
}
