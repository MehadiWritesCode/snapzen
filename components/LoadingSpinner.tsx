export default function LoadingSpinner() {
  return (
    <div className="flex flex-col items-center gap-5">
      <div className="relative h-16 w-16">
        <span className="absolute inset-0 rounded-full border-4 border-accent/15" />
        <span className="absolute inset-0 rounded-full border-4 border-transparent border-t-accent border-r-coral animate-spin" />
        <span className="absolute inset-4 rounded-full bg-[image:var(--brand-gradient)] opacity-80 animate-pulse" />
      </div>
      <div className="text-center">
        <p className="font-display text-xl font-extrabold text-paper">
          Cutting background…
        </p>
        <p className="sz-hint mt-1">This only takes a moment</p>
      </div>
    </div>
  );
}
