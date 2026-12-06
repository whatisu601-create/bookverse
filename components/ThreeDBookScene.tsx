"use client";

export default function ThreeDBookScene() {
  function tiltScene(event: React.PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "touch") return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    event.currentTarget.style.setProperty("--tilt-x", `${x * 13}deg`);
    event.currentTarget.style.setProperty("--tilt-y", `${-y * 10}deg`);
    event.currentTarget.style.setProperty("--tilt-left", `${-x * 5.85}deg`);
    event.currentTarget.style.setProperty("--tilt-right", `${-x * 4.55}deg`);
  }
  function resetScene(event: React.PointerEvent<HTMLDivElement>) {
    event.currentTarget.style.setProperty("--tilt-x", "0deg");
    event.currentTarget.style.setProperty("--tilt-y", "0deg");
    event.currentTarget.style.setProperty("--tilt-left", "0deg");
    event.currentTarget.style.setProperty("--tilt-right", "0deg");
  }

  return (
    <div className="book-scene" onPointerMove={tiltScene} onPointerLeave={resetScene} role="img" aria-label="An interactive floating arrangement of three dimensional digital books in a softly lit virtual library">
      <div className="scene-halo" />
      <div className="scene-orbit scene-orbit-one" />
      <div className="scene-orbit scene-orbit-two" />
      <div className="scene-spark scene-spark-one" />
      <div className="scene-spark scene-spark-two" />
      <div className="scene-book scene-book-main">
        <div className="book-pages" />
        <div className="book-spine" />
        <div className="book-cover">
          <span className="cover-kicker">BOOKVERSE ORIGINALS</span>
          <span className="cover-rule" />
          <strong>THE ART OF<br />THINKING<br /><em>FORWARD</em></strong>
          <span className="cover-author">A FIELD GUIDE TO NEW IDEAS</span>
          <span className="cover-mark">B.</span>
        </div>
      </div>
      <div className="scene-book scene-book-left">
        <div className="book-pages" />
        <div className="book-spine" />
        <div className="book-cover cover-olive">
          <span className="cover-kicker">A BOOKVERSE EDITION</span>
          <strong>QUIET<br /><em>FOCUS</em></strong>
          <span className="cover-author">MAKE SPACE FOR WHAT MATTERS</span>
          <span className="cover-mark">02</span>
        </div>
      </div>
      <div className="scene-book scene-book-right">
        <div className="book-pages" />
        <div className="book-spine" />
        <div className="book-cover cover-cream">
          <span className="cover-kicker">IDEAS / CULTURE / WORK</span>
          <strong>THE<br />CREATIVE<br /><em>MIND</em></strong>
          <span className="cover-author">NOTES ON MAKING THINGS</span>
          <span className="cover-mark">03</span>
        </div>
      </div>
      <div className="scene-floor" />
      <div className="scene-caption"><span>THE LIBRARY, REIMAGINED</span><span>VOL. 001 — 003</span></div>
    </div>
  );
}
