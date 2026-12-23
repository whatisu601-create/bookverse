import Link from "next/link";
import type { Metadata } from "next";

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

export default function PartnersPage() {
  return (
    <main className="page partner-page">
      <Link className="back-link" href="/">← BOOKVERSE</Link>
      <header className="partner-hero">
        <p className="eyebrow">THE BOOKVERSE PARTNER BOOKSHELF</p>
        <h1>More ideas.<br /><em>More worlds to explore.</em></h1>
        <p className="muted partner-lede">A growing guide to worthwhile books from publishers and booksellers beyond our own catalogue.</p>
        <div className="partner-status"><span className="partner-status-dot" /> PARTNER LINKS ARE NOT LIVE YET</div>
      </header>

      <section className="partner-intro" aria-labelledby="partner-how">
        <div>
          <p className="eyebrow">HOW IT WILL WORK</p>
          <h2 id="partner-how">Discover here.<br /><em>Purchase with our partners.</em></h2>
        </div>
        <p className="muted">When a partner programme is approved, a book page may link to the publisher or retailer. If a qualifying purchase earns BOOKVERSE a commission, that relationship will be disclosed clearly. The partner handles the sale, payment, delivery and customer service.</p>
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
        <p className="partner-note">This is a preview of the partner bookshelf. No affiliate relationship, tracking link, purchase or commission is active on this page yet.</p>
        <Link className="text-link" href="/books">Explore the current BOOKVERSE collection ↗</Link>
      </section>
    </main>
  );
}
