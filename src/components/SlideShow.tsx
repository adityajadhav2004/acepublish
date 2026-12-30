const DECK_URL = 'https://managedservicesintelligenceace.netlify.app/';

export const SlideShow = () => (
  <div className="max-w-2xl mx-auto">
    <div className="aspect-video rounded-2xl overflow-hidden border border-neutral-200 bg-neutral-950 shadow-lg">
      <iframe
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
