import Link from "next/link";
import AdminOverview from "../../components/AdminOverview";
import AdminOrderOperations from "../../components/AdminOrderOperations";
import SupplierConnections from "../../components/SupplierConnections";

export const metadata={title:"Administration · BOOKVERSE",robots:{index:false,follow:false}};

export default function AdminPage(){
 return <main className="page admin-page">
  <Link className="back-link" href="/">← BOOKVERSE</Link>
  <header className="admin-page-heading"><p className="eyebrow">PUBLISHING HOUSE / PRIVATE</p><h1>The control room.</h1><p className="muted">A protected workspace for the people responsible for the BOOKVERSE catalogue.</p></header>
  <AdminOverview/>
  <SupplierConnections/>
  <AdminOrderOperations/>
 </main>;
}
