import Link from "next/link";
import BookVerseMotion from "@/components/BookVerseMotion";
import BookVerseDimensionalMark from "@/components/BookVerseDimensionalMark";
import BookModel3D from "../../components/BookModel3D";
import CustomerLibrary from "../../components/CustomerLibrary";
import { getPublishedBooks } from "../../lib/catalog";

export const revalidate = 60;

export default async function LibraryPage() {
  const books = await getPublishedBooks();

  return <main className="page library-page">\n    <BookVerseMotion />
    <Link className="back-link" href="/">← BOOKVERSE</Link>
    <section className="library-hero library-hero-dimensional" data-bookverse-reveal>
      <div><p className="eyebrow">YOUR PRIVATE READING ROOM</p><h1>Your library.</h1><p className="muted">A quiet space for the ideas you keep close.</p></div>
      <BookVerseDimensionalMark variant="orbit" /><div className="library-window" aria-hidden="true"><span/><span/><span/></div>
    </section>
    <section className="library-room library-room-immersive" data-bookverse-reveal aria-label="Interactive real-time 3D bookshelf with up to six featured editions">
      <div className="library-room-glow"/>
      <div className="library-room-backwall" aria-hidden="true"/>
      {books.length > 0 ? <div className="library-shelf-3d">
        {books.slice(0, 6).map((book, index) => <Link className={`library-model-slot library-model-slot-${index + 1}`} key={book.id} href={`/book/${book.slug}`} aria-label={`Explore ${book.title}`}>
          <BookModel3D title={book.title} coverUrl={book.cover_image_url} className="library-book-model"/>
          <span className="library-model-title">{book.title}</span>
        </Link>)}
      </div> : <div className="library-shelf-empty">
        <p className="eyebrow">THE COLLECTION IS BEING PREPARED</p>
        <p className="muted">Published editions will appear here as soon as they are available.</p>
      </div>}
      <div className="library-shelf-plank" aria-hidden="true"/>
      <div className="library-room-caption"><span>THE READING ROOM / LIVE EDITIONS</span><span>SELECT A 3D BOOK TO OPEN ITS EDITION</span></div>
    </section>
    <CustomerLibrary/>
  </main>;
}
