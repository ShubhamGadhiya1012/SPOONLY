// Tiny shared state between the loading screen and heavy parts of the page (the home 3D scene).
// The loader plays on every full page load (first visit and every refresh); moving between
// pages inside the site does not reload, so it does not play again then.
//
// Order of a page load:
//   1. heavy work (home 3D scene build + shader compile) runs on the first render, so the plate is
//      already behind the loader; it calls holdLoader() first and the returned release() when ready
//   2. the logo intro plays once the main thread is free              -> markIntroDone()
//   3. the loader leaves once nothing holds it                        -> markLoaderDone()
let introDone = false;
let done = false;
let holds = 0;
const introSubs = [];
const doneSubs = [];
const freeSubs = [];

export const isIntroDone = () => introDone;
export const isLoaderDone = () => done;
export const isLoaderHeld = () => holds > 0;

export function markIntroDone() {
  if (introDone) return;
  introDone = true;
  introSubs.splice(0).forEach((fn) => fn());
}

export function markLoaderDone() {
  if (done) return;
  done = true;
  markIntroDone();
  doneSubs.splice(0).forEach((fn) => fn());
}

// keep the loader on screen until release() is called (safe to call release more than once)
export function holdLoader() {
  if (done) return () => {};
  holds += 1;
  let released = false;
  return () => {
    if (released) return;
    released = true;
    holds -= 1;
    if (holds === 0) freeSubs.splice(0).forEach((fn) => fn());
  };
}

const sub = (list, ready) => (fn) => {
  if (ready()) { fn(); return () => {}; }
  list.push(fn);
  return () => { const i = list.indexOf(fn); if (i > -1) list.splice(i, 1); };
};

export const onIntroDone = sub(introSubs, () => introDone);
export const onLoaderDone = sub(doneSubs, () => done);
export const onLoaderFree = sub(freeSubs, () => holds === 0);
