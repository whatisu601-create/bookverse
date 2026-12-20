import Link from "next/link";
import MemberAccess from "../../components/MemberAccess";
import BookVerseDimensionalMark from "@/components/BookVerseDimensionalMark";

export const metadata = { title: "Member Access" };

export default function LoginPage(){
  return <main className="page member-page">
    <Link className="back-link" href="/">← BOOKVERSE</Link>
    <section className="member-editorial">
      <div className="member-page-heading">
        <p className="eyebrow">A PLACE FOR YOUR IDEAS</p>
        <h1>Your BOOKVERSE.<br/><em>Your library.</em></h1>
        <p className="muted">A personal space for the digital editions you choose to keep.</p>
      </div>
      <BookVerseDimensionalMark variant="orbit"/>
    </section>
    <MemberAccess/>
    <p className="member-page-footnote"><Link href="/books">Explore the collection ↗</Link></p>
  </main>;
}
