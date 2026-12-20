import Link from "next/link";
import BookVerseDimensionalMark from "@/components/BookVerseDimensionalMark";

const faqs = [
  {
    question: "Can I buy a book right now?",
    answer: "Not yet. BOOKVERSE is currently in preview mode while account access and payment services are being prepared. No payment is collected on this site.",
  },
  {
    question: "Is The One-Person Business available?",
    answer: "The One-Person Business is currently presented as a free digital edition with an online reading experience and a download option. No payment is required.",
  },
  {
    question: "When will downloads be available?",
    answer: "The free edition currently has a reading and download option. Paid downloads and customer-library delivery will wait until secure sign-in, payment verification, and private file access have been tested.",
  },
  {
    question: "Which file formats will be supported?",
    answer: "The first planned edition is a PDF. Other formats may be added as the catalogue grows.",
  },
  {
    question: "How can I get help with an order?",
    answer: "Paid orders and customer support are not active yet. Please do not send payment details or sensitive personal information through this preview site.",
  },
];

export const metadata = {
  title: "Help & FAQ",
  description: "Answers about BOOKVERSE previews, purchases, downloads, and account access.",
};

export default function HelpPage() {
  return (
    <main className="page">
      <Link className="back-link" href="/">← BOOKVERSE</Link>
      <p className="eyebrow" style={{ marginTop: 42 }}>HELP & SUPPORT</p>
      <h1>Good to know.</h1>
      <div className="help-editorial">
        <div>
      <p className="muted" style={{ maxWidth: 680 }}>
        A few answers about the BOOKVERSE preview store and what is still being prepared.
      </p>
        </div>
        <BookVerseDimensionalMark variant="orbit"/>
      </div>
      <div className="book-panel" style={{ marginTop: 32 }}>
        {faqs.map((item, index) => (
          <section key={item.question} style={{ padding: "20px 0", borderBottom: index === faqs.length - 1 ? 0 : "1px solid var(--line, rgba(255,255,255,.12))" }}>
            <h2 style={{ fontSize: "1.15rem", marginBottom: 10 }}>{item.question}</h2>
            <p className="muted">{item.answer}</p>
          </section>
        ))}
      </div>
      <p style={{ marginTop: 28 }}><Link className="text-link" href="/books">Browse the catalogue ↗</Link></p>
    </main>
  );
}
