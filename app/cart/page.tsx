import Link from "next/link";
import BookVerseDimensionalMark from "@/components/BookVerseDimensionalMark";

export default function CartPage(){
  return <main className="page cart-page">
    <Link className="back-link" href="/books">← CONTINUE BROWSING</Link>
    <section className="cart-editorial">
      <div className="cart-editorial-copy">
        <p className="eyebrow" style={{marginTop:42}}>YOUR BAG</p>
        <h1>Your reading list.</h1>
        <p className="muted">A considered collection of ideas, ready when the BOOKVERSE shop opens.</p>
      </div>
      <BookVerseDimensionalMark variant="orbit"/>
    </section>
    <div className="book-panel cart-empty-panel">
      <h2>Your bag is empty.</h2>
      <p className="muted">Books you choose will appear here when shopping is enabled.</p>
      <Link className="text-link" href="/books">Explore the collection ↗</Link>
    </div>
    <p className="notice" style={{marginTop:24,maxWidth:700}}>Checkout is not active yet. No payments will be collected on this site.</p>
  </main>;
}
