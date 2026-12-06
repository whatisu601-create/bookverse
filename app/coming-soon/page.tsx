import BookModel3D from "../../components/BookModel3D";
import Link from "next/link";

export const metadata = {
  title: "The One-Person Business | BOOKVERSE",
  description: "Explore the planned free digital edition of The One-Person Business from BOOKVERSE Originals.",
};

export default function ComingSoonPage() {
  return (
    <main className="page preview-page-3d">
      <Link className="back-link" href="/books">← BACK TO THE COLLECTION</Link>
      <section className="preview-layout preview-layout-3d">
        <div className="preview-book-stage">
          <BookModel3D title="The One-Person Business" coverUrl="https://vviusaelmkvoelqnckcp.supabase.co/storage/v1/object/public/book-covers./One-Person%20Business_%20Build%20and%20Grow.png" className="product-book-canvas"/>
          <div className="product-book-shadow"/>
          <span className="product-stage-label">BOOKVERSE ORIGINALS / VOL. 001 · REAL-TIME 3D</span>
        </div>
        <div className="preview-copy">
          <p className="eyebrow">BOOKVERSE ORIGINALS · FREE EDITION IN PREPARATION</p>
          <h1>The One-Person Business</h1>
          <p className="preview-subtitle">Build, Launch, and Grow a Profitable Business from Scratch</p>
          <p className="muted">By BOOKVERSE Editorial Team</p>
          <p className="preview-price">FREE <span>planned launch edition</span></p>
          <div className="notice">BOOKVERSE is preparing this title as a free public edition. Online reading and PDF download are not active yet; the original file remains private until distribution approval is confirmed.</div>
          <h2>Explore the edition</h2>
          <p className="muted">A practical introduction to validating a business idea, understanding customers, shaping an offer, pricing and budgeting, building a brand and online presence, marketing and sales, creating operating systems, and planning the first 90 days.</p>
          <p className="muted">Includes eight practical worksheets. 50 pages · English · PDF edition planned.</p>\n          <div className="notice">The public release will include two ways to access the edition: a browser-based reader and a direct PDF download. Neither will require payment.</div>
          <Link className="text-link" href="/books">Explore the collection</Link>
        </div>
      </section>
    </main>
  );
}
