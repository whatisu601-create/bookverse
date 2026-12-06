import Link from "next/link";
import BookModel3D from "../../components/BookModel3D";

const shelfBooks = [
  "The Art of Thinking Forward",
  "Quiet Focus",
  "The Creative Mind",
  "Ideas in Motion",
  "A Better Tomorrow",
  "The Curious Life",
];

export default function LibraryPage(){
  return <main className="page library-page">
    <Link className="back-link" href="/">← BOOKVERSE</Link>
    <section className="library-hero">
      <div><p className="eyebrow">YOUR PRIVATE READING ROOM</p><h1>Your library.</h1><p className="muted">A quiet space for the ideas you keep close.</p></div>
      <div className="library-window" aria-hidden="true"><span/><span/><span/></div>
    </section>
    <section className="library-room library-room-immersive" aria-label="Interactive real-time 3D preview bookshelf">
      <div className="library-room-glow"/>
      <div className="library-room-backwall" aria-hidden="true"/>
      <div className="library-shelf-3d">
        {shelfBooks.map((title,index)=><div className={`library-model-slot library-model-slot-${index+1}`} key={title} title={title}>
          <BookModel3D title={title} className="library-book-model"/>
          <span className="library-model-title">{title}</span>
        </div>)}
      </div>
      <div className="library-shelf-plank" aria-hidden="true"/>
      <div className="library-room-caption"><span>THE READING ROOM / 3D PREVIEW</span><span>MOVE OVER A BOOK TO EXPLORE ITS FORM</span></div>
    </section>
    <section className="library-empty"><div><span className="eyebrow">YOUR COLLECTION</span><h2>Your bookshelf is waiting.</h2><p className="muted">This is a preview of the reading-room environment, not your purchased collection. Sign-in and verified purchase access will be connected before downloads are enabled. Your private library will appear here when the secure account system is ready.</p><Link className="button button-outline" href="/login">Go to sign in ↗</Link></div><div className="library-empty-mark">B.</div></section>
  </main>
}
