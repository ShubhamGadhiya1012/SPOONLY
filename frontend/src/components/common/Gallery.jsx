import { useEffect, useRef, useState } from 'react';

// Product photo gallery: big picture, thumbnails, swipe on phones, full screen view with keyboard arrows
export default function Gallery({ images = [], alt = '' }) {
  const [i, setI] = useState(0);
  const [open, setOpen] = useState(false);
  const touch = useRef(null);
  const n = images.length;
  const key = images.join('|');

  useEffect(() => { setI(0); }, [key]);

  const go = (d) => setI((cur) => (cur + d + n) % n);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
      if (e.key === 'ArrowLeft') go(-1);
      if (e.key === 'ArrowRight') go(1);
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [open, n]); // eslint-disable-line

  if (!n) return null;

  const swipe = {
    onTouchStart: (e) => { touch.current = e.touches[0].clientX; },
    onTouchEnd: (e) => {
      if (touch.current === null) return;
      const dx = e.changedTouches[0].clientX - touch.current;
      touch.current = null;
      if (Math.abs(dx) > 40 && n > 1) go(dx < 0 ? 1 : -1);
    },
  };

  return (
    <div className="gallery">
      <div className="g-main" onClick={() => setOpen(true)} {...swipe} role="button" tabIndex={0} aria-label="Open photo full screen" onKeyDown={(e) => e.key === 'Enter' && setOpen(true)}>
        <img src={images[i]} alt={`${alt} ${i + 1}`} />
        {n > 1 && (
          <>
            <button type="button" className="g-nav prev" aria-label="Previous photo" onClick={(e) => { e.stopPropagation(); go(-1); }}>‹</button>
            <button type="button" className="g-nav next" aria-label="Next photo" onClick={(e) => { e.stopPropagation(); go(1); }}>›</button>
            <span className="g-count">{i + 1} / {n}</span>
          </>
        )}
      </div>
      {n > 1 && (
        <div className="g-thumbs">
          {images.map((src, k) => (
            <button type="button" key={src + k} className={`g-thumb ${k === i ? 'active' : ''}`} onClick={() => setI(k)} aria-label={`Photo ${k + 1}`}>
              <img src={src} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      )}

      {open && (
        <div className="lightbox" onClick={() => setOpen(false)} {...swipe}>
          <button type="button" className="lb-close" aria-label="Close" onClick={() => setOpen(false)}>✕</button>
          {n > 1 && <button type="button" className="g-nav prev" aria-label="Previous photo" onClick={(e) => { e.stopPropagation(); go(-1); }}>‹</button>}
          <img src={images[i]} alt={`${alt} ${i + 1}`} onClick={(e) => e.stopPropagation()} />
          {n > 1 && <button type="button" className="g-nav next" aria-label="Next photo" onClick={(e) => { e.stopPropagation(); go(1); }}>›</button>}
          <span className="lb-count">{i + 1} / {n}</span>
        </div>
      )}
    </div>
  );
}
