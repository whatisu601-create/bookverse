import Link from "next/link";
import BookVerseR3FScene from "@/components/BookVerseR3FScene";
import BookVerseMotion from "@/components/BookVerseMotion";
import BookVerseDimensionalMark from "@/components/BookVerseDimensionalMark";

const links = [{href:"/books",label:"Explore books"},{href:"/partners",label:"Partner picks"},{href:"/library",label:"My library"},{href:"/login",label:"Sign in"},{href:"/help",label:"Help"}];

export default function Home() {
  return <main className="site-shell">
    <BookVerseMotion />
    <nav className="nav"><Link className="wordmark" href="/">BOOKVERSE<span>®</span></Link><div className="nav-links">{links.map(x=><Link key={x.href} href={x.href}>{x.label}</Link>)}<Link className="cart-link" href="/cart">Bag ↗</Link></div></nav>
    <section className="hero hero-3d">
      <div className="hero-content">
        <div className="eyebrow"><span className="eyebrow-line"/> THE DIGITAL BOOKSTORE FOR CURIOUS MINDS</div>
        <h1>Ideas worth<br/><em>getting lost in.</em></h1>
        <p className="hero-copy">A considered collection of digital books for curious minds, independent thinkers, and people building what comes next.</p>
        <div className="hero-actions"><Link className="button button-gold" href="/books">Discover our collection <span>↗</span></Link><Link className="text-link" href="/partners">Explore partner picks ↗</Link></div>
      </div>
      <BookVerseR3FScene />
      <div className="hero-foot"><span>READ. LEARN. BECOME.</span><span>INDEPENDENT IDEAS · DIGITAL EDITIONS</span></div>
    </section>
    <section className="intro intro-dimensional" data-bookverse-reveal><BookVerseDimensionalMark variant="orbit" /><div><p className="eyebrow">A WORLD OF KNOWLEDGE</p><h2>Good ideas have<br/><em>a place here.</em></h2></div><div className="intro-copy"><p>BOOKVERSE brings useful ideas and compelling perspectives together in one thoughtful digital space. Explore our own catalogue or discover books from future publishing partners.</p><Link className="text-link" href="/partners">Explore the partner bookshelf ↗</Link></div></section>
    <section className="experience-strip experience-dimensional" data-bookverse-reveal><BookVerseDimensionalMark /> <div><span className="eyebrow">A NEW DIMENSION OF READING</span><h2>Not just a bookstore.<br/><em>A world to explore.</em></h2></div><p>Discover thoughtfully selected digital editions in an immersive space built around the joy of ideas.</p><Link className="button button-outline" href="/books">Enter the bookstore ↗</Link></section>
    <footer className="footer"><Link className="wordmark" href="/">BOOKVERSE<span>®</span></Link><span>© {new Date().getFullYear()} BOOKVERSE. ALL RIGHTS RESERVED.</span><span><Link href="/partners">PARTNER BOOKSHELF</Link> · <Link href="/help">HELP & FAQ</Link></span></footer>
  </main>;
}
