import StickyNote from '../components/StickyNote';

export default function Home() {
  return (
    <div className="px-6 pt-10 flex flex-col items-center gap-10">
      {/* Main task card */}
      <StickyNote
        color="bg-note-cream"
        rotate={-2}
        className="w-64"
      >
        <p className="font-sans text-sm text-ink/70 mb-2">Tasks for today:</p>
        <h1 className="font-sans font-extrabold text-4xl text-ink">
          Be Better
        </h1>
      </StickyNote>

      {/*streak reminder*/}
      <StickyNote
        color="bg-note-pink"
        rotate={3}
        className="w-64"
      >
        <h2 className="font-sans font-bold text-base text-ink mb-1">
          Keep your streak going 
        </h2>
        <p className="font-sans text-sm text-ink">
          Complete your daily task to stay on track.
        </p>
      </StickyNote>
    </div>
  );
}