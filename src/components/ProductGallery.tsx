'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, X, ZoomIn } from 'lucide-react';
import { useLang } from '@/i18n/LanguageContext';

const L = {
  pt: {
    noImage: 'Sem imagem',
    image: 'Imagem',
    thumb: 'Miniatura',
    zoom: 'Ampliar imagem',
    close: 'Fechar',
    prev: 'Imagem anterior',
    next: 'Imagem seguinte',
    viewer: 'Imagens do produto ampliadas',
  },
  en: {
    noImage: 'No image',
    image: 'Image',
    thumb: 'Thumbnail',
    zoom: 'Enlarge image',
    close: 'Close',
    prev: 'Previous image',
    next: 'Next image',
    viewer: 'Enlarged product images',
  },
} as const;

/** Distância mínima (px) para um arrasto contar como "passar à foto seguinte". */
const SWIPE_MIN = 40;

const ARROW =
  'absolute top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-stone-800 shadow-md transition-opacity hover:bg-white dark:bg-stone-900/90 dark:text-stone-100 dark:hover:bg-stone-900';

export default function ProductGallery({ images, alt }: { images: string[], alt: string }) {
  const [activeImage, setActiveImage] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const { lang } = useLang();
  const t = L[lang];

  const total = images?.length ?? 0;
  const go = useCallback(
    (dir: number) => setActiveImage((i) => (i + dir + total) % total),
    [total]
  );

  // Deslizar com o dedo: no telemóvel é o gesto que toda a gente tenta primeiro.
  const touchX = useRef<number | null>(null);
  const swiped = useRef(false);
  const onTouchStart = (e: React.TouchEvent) => {
    touchX.current = e.touches[0].clientX;
    swiped.current = false;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchX.current === null || total < 2) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    touchX.current = null;
    if (Math.abs(dx) < SWIPE_MIN) return;
    swiped.current = true; // evita que o arrasto também abra a ampliação
    go(dx < 0 ? 1 : -1);
  };

  // Ampliação: teclado (Esc, setas) e scroll da página travado enquanto aberta.
  const closeRef = useRef<HTMLButtonElement>(null);
  const zoomBtnRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!zoomed) return;
    const opener = zoomBtnRef.current;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoomed(false);
      else if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'ArrowLeft') go(-1);
    };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
      opener?.focus();
    };
  }, [zoomed, go]);

  if (!images || images.length === 0) {
    return (
      <div className="aspect-square bg-stone-100 dark:bg-white/5 rounded-2xl flex items-center justify-center border border-stone-200 dark:border-white/10">
        <span className="text-stone-400">{t.noImage}</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div
        className="group aspect-square relative rounded-2xl overflow-hidden border border-stone-200 dark:border-white/10 bg-stone-100 dark:bg-white/5"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        <button
          ref={zoomBtnRef}
          type="button"
          className="absolute inset-0 cursor-zoom-in"
          aria-label={t.zoom}
          onClick={() => {
            if (swiped.current) { swiped.current = false; return; }
            setZoomed(true);
          }}
        >
          <Image
            src={images[activeImage]}
            alt={`${alt} - ${t.image} ${activeImage + 1}`}
            fill
            className="object-contain"
            sizes="(max-width: 768px) 100vw, 50vw"
            priority
          />
        </button>

        <span className="pointer-events-none absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-stone-700 shadow-sm dark:bg-stone-900/90 dark:text-stone-200" aria-hidden="true">
          <ZoomIn className="h-4 w-4" />
        </span>

        {total > 1 && (
          <>
            {/* Setas: sempre visíveis ao toque, ao passar o rato no computador. */}
            <button type="button" onClick={() => go(-1)} aria-label={t.prev} className={`${ARROW} left-3 lg:opacity-0 lg:group-hover:opacity-100 lg:focus-visible:opacity-100`}>
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button type="button" onClick={() => go(1)} aria-label={t.next} className={`${ARROW} right-3 lg:opacity-0 lg:group-hover:opacity-100 lg:focus-visible:opacity-100`}>
              <ChevronRight className="h-5 w-5" />
            </button>
            <span className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-black/60 px-2.5 py-1 text-xs font-medium text-white tabular-nums">
              {activeImage + 1} / {total}
            </span>
          </>
        )}
      </div>

      {total > 1 && (
        <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
          {images.map((img, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setActiveImage(idx)}
              aria-current={activeImage === idx}
              className={`relative w-20 h-20 rounded-xl overflow-hidden flex-shrink-0 border-2 transition-colors ${
                activeImage === idx ? 'border-orange-500' : 'border-transparent opacity-60 hover:opacity-100'
              } bg-stone-100 dark:bg-white/5`}
            >
              <Image
                src={img}
                alt={`${alt} - ${t.thumb} ${idx + 1}`}
                fill
                className="object-contain"
                sizes="80px"
              />
            </button>
          ))}
        </div>
      )}

      {zoomed && (
        <div
          className="fixed inset-0 z-[200] bg-black/90"
          role="dialog"
          aria-modal="true"
          aria-label={t.viewer}
          onClick={() => setZoomed(false)}
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          <div className="absolute inset-4 sm:inset-10">
            <Image
              src={images[activeImage]}
              alt={`${alt} - ${t.image} ${activeImage + 1}`}
              fill
              className="object-contain"
              sizes="100vw"
            />
          </div>

          <button
            ref={closeRef}
            type="button"
            onClick={() => setZoomed(false)}
            aria-label={t.close}
            className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
          >
            <X className="h-5 w-5" />
          </button>

          {total > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); go(-1); }}
                aria-label={t.prev}
                className="absolute left-3 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); go(1); }}
                aria-label={t.next}
                className="absolute right-3 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
              <span className="pointer-events-none absolute bottom-5 left-1/2 -translate-x-1/2 rounded-full bg-white/15 px-3 py-1 text-sm font-medium text-white tabular-nums">
                {activeImage + 1} / {total}
              </span>
            </>
          )}
        </div>
      )}
    </div>
  );
}
