"use client";

import { useState, useRef } from "react";
import { ChevronRight, ChevronLeft, X, Expand } from "lucide-react";

export default function ListingGallery({ images }: { images: string[] }) {
  const [index, setIndex] = useState(0);
  const [lightbox, setLightbox] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const go = (delta: number) => {
    setIndex((i) => (i + delta + images.length) % images.length);
  };

  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const delta = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(delta) > 40) go(delta > 0 ? -1 : 1);
    touchStartX.current = null;
  };

  if (images.length === 0) return null;

  return (
    <div className="flex flex-col">
      <div
        className="relative h-80 sm:h-96 bg-navy-deep/5 select-none"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={images[index]}
          alt=""
          className="w-full h-full object-cover cursor-zoom-in"
          onClick={() => setLightbox(true)}
        />
        <button
          type="button"
          onClick={() => setLightbox(true)}
          aria-label="عرض بالحجم الكامل"
          className="absolute bottom-3 left-3 bg-navy-deep/60 text-white rounded-lg p-2 hover:bg-navy-deep/80 transition-colors"
        >
          <Expand className="w-4 h-4" />
        </button>
        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="الصورة السابقة"
              className="absolute top-1/2 -translate-y-1/2 right-2 bg-white/85 rounded-full p-2 hover:bg-white transition-colors shadow"
            >
              <ChevronRight className="w-5 h-5 text-navy" />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="الصورة التالية"
              className="absolute top-1/2 -translate-y-1/2 left-2 bg-white/85 rounded-full p-2 hover:bg-white transition-colors shadow"
            >
              <ChevronLeft className="w-5 h-5 text-navy" />
            </button>
            <span className="absolute top-3 left-3 bg-navy-deep/60 text-white text-xs font-bold rounded-full px-2.5 py-1">
              {index + 1} / {images.length}
            </span>
          </>
        )}
      </div>

      {images.length > 1 && (
        <div className="flex gap-2 p-3 overflow-x-auto border-b border-line">
          {images.map((url, i) => (
            <button
              type="button"
              key={url + i}
              onClick={() => setIndex(i)}
              className={`shrink-0 rounded-lg overflow-hidden border-2 transition-colors ${
                i === index ? "border-teal" : "border-transparent"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={url} alt="" className="w-16 h-16 object-cover" />
            </button>
          ))}
        </div>
      )}

      {lightbox && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setLightbox(false)}
        >
          <button
            type="button"
            onClick={() => setLightbox(false)}
            aria-label="إغلاق"
            className="absolute top-4 left-4 text-white bg-white/10 rounded-full p-2 hover:bg-white/20 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); go(-1); }}
                aria-label="الصورة السابقة"
                className="absolute top-1/2 -translate-y-1/2 right-4 text-white bg-white/10 rounded-full p-3 hover:bg-white/20 transition-colors"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); go(1); }}
                aria-label="الصورة التالية"
                className="absolute top-1/2 -translate-y-1/2 left-4 text-white bg-white/10 rounded-full p-3 hover:bg-white/20 transition-colors"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
            </>
          )}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={images[index]}
            alt=""
            className="max-w-full max-h-full object-contain"
            onClick={(e) => e.stopPropagation()}
            onTouchStart={onTouchStart}
            onTouchEnd={onTouchEnd}
          />
        </div>
      )}
    </div>
  );
}
