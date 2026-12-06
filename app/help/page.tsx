import Link from "next/link";

const faqs = [
  {
    question: "Can I buy a book right now?",
    answer: "Not yet. BOOKVERSE is currently in preview mode while account access and payment services are being prepared. No payment is collected on this site.",
  },
  {
    question: "Is The One-Person Business available?",
    answer: "The book has a preview page in the catalogue. Its planned price is $2.99 USD, but it is not yet available to purchase or download.",
  },
  {
    question: "When will downloads be available?",
    answer: "Downloads will be enabled only after secure sign-in, verified payment records, and private file access have been tested.",
  },
  {
    question: "Which file formats will be supported?",
    answer: "The first planned edition is a PDF. Other formats may be added as the catalogue grows.",
  },
  {
    question: "How can I get help with an order?",
    answer: "Orders and customer support are not active yet. Please do not send payment details or sensitive personal information through this preview site.",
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
      <p className="muted" style={{ maxWidth: 680 }}>
        A few answers about the BOOKVERSE preview store and what is still being prepared.
      </p>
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
