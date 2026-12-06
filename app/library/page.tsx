import Link from "next/link";
const shelfBooks = ["The Art of Thinking Forward","Quiet Focus","The Creative Mind","Ideas in Motion","A Better Tomorrow","The Curious Life"];

export default function LibraryPage(){
  return <main className="page library-page">
    <Link className="back-link" href="/">← BOOKVERSE</Link>
    <section className="library-hero">
      <div><p className="eyebrow">YOUR PRIVATE READING ROOM</p><h1>Your library.</h1><p className="muted">A quiet space for the ideas you keep close.</p></div>
      <div className="library-window"><span/><span/><span/></div>
    </section>
    <section className="library-room" aria-label="Illustrated 3D library shelves">
      <div className="library-room-glow"/>
      <div className="library-shelf">
        {shelfBooks.map((title,index)=><div className={`shelf-book shelf-book-${index+1}`} key={title} aria-label={title}><span>{title}</span></div>)}
      </div>
      <div className="library-shelf-base"/>
      <div className="library-room-caption"><span>THE READING ROOM</span><span>YOUR NEXT CHAPTER AWAITS</span></div>
    </section>
    <section className="library-empty"><div><span className="eyebrow">YOUR COLLECTION</span><h2>Your bookshelf is waiting.</h2><p className="muted">Sign-in and verified purchase access will be connected before downloads are enabled. Your private library will appear here when the secure account system is ready.</p><Link className="button button-outline" href="/login">Go to sign in ↗</Link></div><div className="library-empty-mark">B.</div></section>
  </main>
}
