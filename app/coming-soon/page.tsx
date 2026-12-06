import Link from "next/link";

export const metadata = {
  title: "The One-Person Business | BOOKVERSE",
  description: "A preview of the upcoming BOOKVERSE Originals digital edition.",
};

export default function ComingSoonPage() {
  return (
    <main className="page preview-page-3d">
      <Link className="back-link" href="/books">← BACK TO THE COLLECTION</Link>
      <section className="preview-layout preview-layout-3d">
        <div className="preview-book-stage">
          <div className="preview-book-3d">
            <div className="preview-book-pages"/>
            <div className="preview-book-spine"/>
            <div className="preview-cover" role="img" aria-label="The One-Person Business book cover" style={{ backgroundImage: 'url("https://vviusaelmkvoelqnckcp.supabase.co/storage/v1/object/public/book-covers./One-Person%20Business_%20Build%20and%20Grow.png")' }}/>
          </div>
          <div className="product-book-shadow"/>
          <span className="product-stage-label">BOOKVERSE ORIGINALS / VOL. 001</span>
        </div>
        <div className="preview-copy">
          <p className="eyebrow">BOOKVERSE ORIGINALS · COMING SOON</p>
          <h1>The One-Person Business</h1>
          <p className="preview-subtitle">Build, Launch, and Grow a Profitable Business from Scratch</p>
          <p className="muted">By BOOKVERSE Editorial Team</p>
          <p className="preview-price">$2.99 <span>USD · planned price</span></p>
          <div className="notice">This title is being prepared for the BOOKVERSE collection. It is not available to purchase or download yet.</div>
          <h2>Inside the book</h2>
          <p className="muted">A practical introduction to validating a business idea, understanding customers, shaping an offer, pricing and budgeting, building a brand and online presence, marketing and sales, creating operating systems, and planning the first 90 days.</p>
          <p className="muted">Includes eight practical worksheets. 50 pages · English · PDF edition planned.</p>
          <Link className="text-link" href="/books">Explore the collection</Link>
        </div>
      </section>
    </main>
  );
}
