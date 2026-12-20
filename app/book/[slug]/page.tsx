import BookModel3D from "../../../components/BookModel3D";
import Link from "next/link";
import BookVerseMotion from "@/components/BookVerseMotion";
import BookVerseDimensionalMark from "@/components/BookVerseDimensionalMark";
import { notFound } from "next/navigation";
import { getPublishedBook } from "../../../lib/catalog";

export const revalidate = 60;

function Detail({label,value}:{label:string;value:string|null|undefined}) {
  if(!value) return null;
  return <div className="edition-detail"><span>{label}</span><strong>{value}</strong></div>;
}

export default async function BookPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const book = await getPublishedBook(slug);
  if (!book) notFound();
  const previewImages = (book.preview_image_urls ?? []).filter(Boolean);
  const publicFreeEdition = book.slug === "the-one-person-business" && Number(book.price) === 0;

  return (
    <main className="page product-page">
      <Link className="back-link" href="/books">← BACK TO BOOKS</Link>
      <section className="product-showcase" data-bookverse-reveal>
        <div className="product-book-stage">
          <BookModel3D title={book.title} coverUrl={book.cover_image_url} className="product-book-canvas" />
          <div className="product-book-shadow" />
          <div className="product-stage-label">BOOKVERSE / REAL-TIME 3D EDITION</div>
          <span className="product-stage-hint">MOVE YOUR POINTER TO ROTATE</span>
        </div>
        <div className="product-copy">
          <p className="eyebrow">BOOKVERSE EDITION · DIGITAL BOOK</p>
          <h1>{book.title}</h1>
          {book.subtitle && <p className="preview-subtitle">{book.subtitle}</p>}
          <p className="muted">By {book.author ?? "BOOKVERSE"}</p>
          <div className="product-divider" />
          <p className="muted product-description">{book.description ?? "Discover this digital edition from BOOKVERSE."}</p>
          <p className="notice">{publicFreeEdition ? "FREE PUBLIC EDITION · Read online or download the PDF below." : book.price === 0 ? "FREE EDITION · Release access is being prepared." : "Purchases are not enabled yet. This book is displayed for catalogue preview only."}</p>
          {publicFreeEdition && <a className="button button-gold" href="#read-edition">Read this book ↘</a>}
          <Link className="button button-outline" href="/books">Back to the collection ↗</Link>
        </div>
      </section>

      {publicFreeEdition && <section className="public-reader-section" id="read-edition"><div className="edition-section-heading"><p className="eyebrow">THE BOOK · FREE ACCESS</p><h2>Read it here.</h2><p className="muted">The complete PDF opens in your browser. You can also save a copy for offline reading.</p><a className="button button-gold" href="/api/ebooks/the-one-person-business?download=1">Download free PDF ↓</a><a className="text-link reader-open-link" href="/api/ebooks/the-one-person-business" target="_blank" rel="noopener noreferrer">Open reader in a new tab ↗</a></div><div className="public-reader-frame"><iframe title={`Read ${book.title}`} src="/api/ebooks/the-one-person-business" loading="lazy" /></div></section>}

      <section className="edition-details-section" data-bookverse-reveal>
        <div className="edition-section-heading"><p className="eyebrow">THE EDITION</p><h2>Details that matter.</h2><p className="muted">Edition information supplied for this title.</p></div>
        <div className="edition-details-grid">
          <Detail label="FORMAT" value={book.format?.toUpperCase() ?? null}/>
          <Detail label="LENGTH" value={book.page_count ? `${book.page_count} pages` : null}/>
          <Detail label="LANGUAGE" value={book.language}/>
          <Detail label="PUBLISHER" value={book.publisher}/>
          <Detail label="ISBN" value={book.isbn}/>
          <Detail label="EDITION PRICE" value={Number(book.price)===0 ? "FREE" : book.price!==null ? `${book.currency ?? "USD"} ${Number(book.price).toFixed(2)}` : null}/>
        </div>
      </section>

      {previewImages.length>0&&<section className="edition-preview-section" data-bookverse-reveal><div className="edition-section-heading"><p className="eyebrow">A CLOSER LOOK</p><h2>Inside the edition.</h2></div><div className="edition-preview-grid">{previewImages.map((src,index)=><figure key={src}><img src={src} alt={`Preview page ${index+1} from ${book.title}`} loading="lazy"/><figcaption>PREVIEW / {String(index+1).padStart(2,"0")}</figcaption></figure>)}</div></section>}
      <section className="product-afterword product-afterword-dimensional"><BookVerseDimensionalMark variant="orbit" /><span className="eyebrow">A BOOKVERSE READING EXPERIENCE</span><p>Good ideas deserve a beautiful place to be discovered.</p></section>
    </main>
  );
}
