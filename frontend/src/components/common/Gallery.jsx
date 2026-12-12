import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

// Product photo gallery, no side arrows:
//   desktop: a column of thumbnails beside the big photo (hover or click a thumbnail to show it)
//   phone:   swipe the photo, dots underneath show where you are
//   click the photo for full screen: swipe / keyboard arrows, thumbnails along the bottom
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

  const thumbs = (cls) => (
    <div className={cls}>
      {images.map((src, k) => (
        <button
          type="button" key={src + k} className={`g-thumb ${k === i ? 'active' : ''}`}
          onClick={(e) => { e.stopPropagation(); setI(k); }} onMouseEnter={() => setI(k)}
          aria-label={`Photo ${k + 1}`} aria-current={k === i ? 'true' : undefined}
        >
          <img src={src} alt="" loading="lazy" />
        </button>
      ))}
    </div>
  );

  return (
    <div className={`gallery ${n > 1 ? 'has-thumbs' : ''}`}>
      {n > 1 && thumbs('g-thumbs')}
      <div className="g-stage">
        <div className="g-main" onClick={() => setOpen(true)} {...swipe} role="button" tabIndex={0} aria-label="Open photo full screen" onKeyDown={(e) => e.key === 'Enter' && setOpen(true)}>
          <img key={i} src={images[i]} alt={`${alt} ${i + 1}`} />
          {n > 1 && <span className="g-count">{i + 1} / {n}</span>}
          <span className="g-zoom" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4M11 8v6M8 11h6" /></svg>
          </span>
        </div>
        {n > 1 && (
          <div className="g-dots">
            {images.map((src, k) => (
              <button type="button" key={src + k} className={k === i ? 'on' : ''} onClick={() => setI(k)} aria-label={`Photo ${k + 1}`} />
            ))}
          </div>
        )}
      </div>

      {/* rendered on <body>: the sticky photo column would otherwise keep it under the navbar */}
      {open && createPortal(
        <div className="lightbox" onClick={() => setOpen(false)} {...swipe}>
          <button type="button" className="lb-close" aria-label="Close" onClick={() => setOpen(false)}>✕</button>
          <img key={i} src={images[i]} alt={`${alt} ${i + 1}`} onClick={(e) => e.stopPropagation()} />
          {n > 1 && (
            <div className="lb-foot" onClick={(e) => e.stopPropagation()}>
              <span className="lb-count">{i + 1} / {n}</span>
              {thumbs('lb-thumbs')}
            </div>
          )}
        </div>,
        document.body,
      )}
    </div>
  );
}
