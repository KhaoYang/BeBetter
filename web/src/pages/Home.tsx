import StickyNote from '../components/StickyNote';

export default function Home() {
  return (
    <div className="px-6 pt-12 flex flex-col items-center gap-12">
      {/*main task card */}
      <StickyNote color="bg-note-cream" rotate={-2} className="w-[480px]">
        <p className="font-sans text-lg text-ink/70 mb-3">Tasks for today:</p>
        <h1 className="font-sans font-extrabold text-6xl text-ink">Be Better</h1>
      </StickyNote>

      {/*streak*/}
      <StickyNote color="bg-note-pink" rotate={3} className="w-[480px]">
        <h2 className="font-sans font-bold text-xl text-ink mb-2">
          Keep your streak going 
        </h2>
        <p className="font-sans text-base text-ink">
          Complete your daily task to stay on track.
        </p>
      </StickyNote>
    </div>
  );
}