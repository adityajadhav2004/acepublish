import { useEffect, useRef } from 'react';

const DECK_URL = 'https://managedservicesintelligenceace.netlify.app/';
const SLIDE_COUNT = 6; // update if slides are added to or removed from the deck
const SLIDE_MS = 5000;

export const SlideShow = () => {
  const frame = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    let slide = 1;
    const timer = setInterval(() => {
      slide = (slide % SLIDE_COUNT) + 1;
      // The deck jumps to the slide named in the URL hash; replace() keeps the back button clean
      frame.current?.contentWindow?.location.replace(`${DECK_URL}#${slide}`);
    }, SLIDE_MS);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="max-w-2xl mx-auto">
      <div className="aspect-video rounded-2xl overflow-hidden border border-neutral-200 bg-neutral-950 shadow-lg">
        <iframe
          ref={frame}
          src={DECK_URL}
          title="Brandwatch for the CMO presentation"
          loading="lazy"
          allowFullScreen
          className="w-full h-full border-0"
        />
      </div>
      <a
        href={DECK_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-3 block text-center text-xs font-mono font-bold tracking-widest text-neutral-500 hover:text-neutral-900 uppercase"
      >
        Open full screen
      </a>
    </div>
  );
};
