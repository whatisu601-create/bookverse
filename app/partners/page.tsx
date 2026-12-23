import Link from "next/link";
import type { Metadata } from "next";
import { getPublishedPartnerBooks } from "@/lib/partners";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Partner Bookshelf",
  description: "Discover books from independent publishers and trusted retail partners, curated by BOOKVERSE.",
};

const shelves = [
  { number: "01", title: "Business & entrepreneurship", description: "Ideas for building, launching and growing thoughtful businesses.", tone: "violet" },
  { number: "02", title: "Leadership & strategy", description: "Books about making decisions, leading teams and thinking clearly.", tone: "blue" },
  { number: "03", title: "Productivity & personal growth", description: "Practical perspectives on focus, learning and meaningful progress.", tone: "cyan" },
  { number: "04", title: "Money & financial literacy", description: "Accessible learning about money, markets and financial foundations.", tone: "gold" },
];

export default async function PartnersPage() {
  const books = await getPublishedPartnerBooks();
  return (
    <main className="page partner-page">
      <Link className="back-link" href="/">← BOOKVERSE</Link>
      <header className="partner-hero">
        <p className="eyebrow">THE BOOKVERSE PARTNER BOOKSHELF</p>
        <h1>More ideas.<br /><em>More worlds to explore.</em></h1>
        <p className="muted partner-lede">A growing guide to worthwhile books from publishers and booksellers beyond our own catalogue.</p>
        <div className="partner-status"><span className="partner-status-dot" /> {books.length ? "VERIFIED PARTNER TITLES" : "PARTNER LINKS ARE NOT LIVE YET"}</div>
      </header>
      {books.length > 0 ? (
        <section className="partner-inventory" aria-label="Published partner books">
          {books.map((book) => {
            const outboundUrl = book.link_type === "affiliate" ? book.affiliate_url! : book.destination_url;
            return (
              <article className="partner-book-card" key={book.id}>
                {book.cover_image_url && <img className="partner-book-cover" src={book.cover_image_url} alt={`Cover of ${book.title}`} loading="lazy" />}
                <div className="partner-book-copy">
                  <p className="eyebrow">{book.category} · {book.publisher}</p>
                  <h2>{book.title}</h2>
                  <p className="muted">By {book.author}</p>
                  <p className="muted">{book.description}</p>
                  <p className="partner-retailer">Available from {book.retailer_name}</p>
                  {book.link_type === "affiliate" && <p className="partner-book-disclosure">{book.affiliate_disclosure}</p>}
                  <a className="text-link" href={outboundUrl} target="_blank" rel={book.link_type === "affiliate" ? "sponsored nofollow noopener noreferrer" : "nofollow noopener noreferrer"}>Visit retailer ↗</a>
                </div>
              </article>
            );
          })}
        </section>
      ) : (
        <section className="partner-empty" aria-live="polite">
          <span className="partner-empty-orbit" aria-hidden="true">✳</span>
          <p className="eyebrow">THE FIRST SHELF IS IN THE WORKS</p>
          <h2>Carefully chosen books.<br /><em>Verified before they arrive.</em></h2>
          <p className="muted">We are preparing the catalogue and checking publisher permissions, retailer destinations and partner terms. No partner book is being promoted until those checks are complete.</p>
        </section>
      )}
      <section className="partner-models" aria-labelledby="partner-models-title">
        <p className="eyebrow">TWO WAYS TO DISCOVER BOOKS</p>
        <h2 id="partner-models-title">One bookshelf. <em>Two fulfilment paths.</em></h2>
        <div className="partner-model-grid">
          <article className="partner-model-card partner-model-affiliate">
            <span className="partner-model-index">01 / PARTNER REFERRAL</span>
            <h3>Affiliate books</h3>
            <p>Readers discover a title on BOOKVERSE and complete the purchase on the publisher or retailer's website. The partner takes payment, ships the book and handles order support.</p>
            <span className="partner-model-state">PLANNED · LINKS NOT ACTIVE</span>
          </article>
          <article className="partner-model-card partner-model-dropship">
            <span className="partner-model-index">02 / SUPPLIER FULFILMENT</span>
            <h3>Dropshipped books</h3>
            <p>In a future phase, an approved supplier could dispatch a physical book directly to the reader after an order on BOOKVERSE. This requires verified stock, agreed pricing, delivery tracking, returns terms and a working checkout.</p>
            <span className="partner-model-state">FUTURE PHASE · CHECKOUT NOT ACTIVE</span>
          </article>
        </div>
        <p className="partner-model-footnote">We will not accept orders or display a book as available through dropshipping until the supplier agreement, fulfilment process, customer protections and payment setup have been reviewed and tested.</p>
      </section>
      <section className="partner-intro" aria-labelledby="partner-how">
        <div>
          <p className="eyebrow">HOW IT WILL WORK</p>
          <h2 id="partner-how">Discover here.<br /><em>Choose how it arrives.</em></h2>
        </div>
        <p className="muted">Affiliate purchases will be completed by the retailer. For future dropship orders, BOOKVERSE would coordinate checkout and order updates while an approved supplier packs and ships the book. The seller, delivery, cancellation and returns responsibilities will be explained before any order is accepted.</p>
      </section>
      <section className="partner-shelves" aria-label="Planned book categories">
        {shelves.map((shelf) => (
          <article className={`partner-shelf partner-shelf-${shelf.tone}`} key={shelf.number}>
            <span className="partner-shelf-number">{shelf.number}</span>
            <div><h3>{shelf.title}</h3><p>{shelf.description}</p></div>
            <span className="partner-shelf-mark" aria-hidden="true">✳</span>
          </article>
        ))}
      </section>
      <section className="partner-disclosure">
        <p className="eyebrow">TRANSPARENCY FIRST</p>
        <h2>Our recommendations should earn your trust.</h2>
        <p className="muted">BOOKVERSE will identify affiliate links before you visit a partner. A commission, where available, does not increase the price you pay through that link. We will only list books and retailers after checking the source, link destination and programme terms.</p>
        <p className="partner-note">Only approved records with verified metadata and rights confirmation can appear above. Affiliate links also require a recorded disclosure. No commission is active unless a real partner programme has been approved.</p>
        <Link className="text-link" href="/books">Explore the current BOOKVERSE collection ↗</Link>
      </section>
    </main>
  );
}
