"use client";

import { useEffect, useState } from "react";
import { createClient, Session } from "@supabase/supabase-js";

type SupplierRow = {
  id: string;
  supplier_name: string;
  source_platform: string;
  integration_method: string;
  connection_status: string;
  catalog_sync_enabled: boolean;
  last_catalog_sync_at: string | null;
};
type ImportRow = { id: string; source_title: string; review_status: string; created_at: string };

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const client = url && anonKey ? createClient(url, anonKey) : null;

const platforms = [
  { id: "aliexpress", name: "AliExpress", mode: "API access subject to platform approval", note: "Potential product sourcing; use authorized API access and verify book resale rights." },
  { id: "alibaba", name: "Alibaba.com", mode: "Supplier / trade integration", note: "Potential wholesale suppliers; confirm MOQ, sample quality, shipping and resale permission." },
  { id: "publisher", name: "Publishers", mode: "Direct partner feed", note: "Preferred route for legitimate book inventory and metadata." },
  { id: "wholesaler", name: "Book wholesalers", mode: "CSV or approved API", note: "Catalogues and stock feeds only under agreed supplier terms." },
];

export default function SupplierConnections() {
  const [session, setSession] = useState<Session | null>(null);
  const [authorized, setAuthorized] = useState(false);
  const [suppliers, setSuppliers] = useState<SupplierRow[]>([]);
  const [imports, setImports] = useState<ImportRow[]>([]);
  const [message, setMessage] = useState("Checking administrator access…");

  useEffect(() => {
    if (!client) { setMessage("Supplier connections are unavailable: database configuration is missing."); return; }
    client.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: { subscription } } = client.auth.onAuthStateChange((_event, next) => setSession(next));
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    let active = true;
    async function load() {
      setAuthorized(false);
      if (!client || !session) { setMessage("Sign in with a verified administrator account to manage supplier connections."); return; }
      const { data: role } = await client.from("user_roles").select("role").eq("user_id", session.user.id).maybeSingle();
      if (!active) return;
      if (role?.role !== "admin") { setMessage("Administrator access could not be verified. Supplier data remains private."); return; }
      const [supplierResult, importResult] = await Promise.all([
        client.from("partner_suppliers").select("id,supplier_name,source_platform,integration_method,connection_status,catalog_sync_enabled,last_catalog_sync_at").order("created_at", { ascending: false }),
        client.from("supplier_product_imports").select("id,source_title,review_status,created_at").order("created_at", { ascending: false }).limit(8),
      ]);
      if (!active) return;
      if (supplierResult.error || importResult.error) { setMessage("Supplier tables are present, but records could not be loaded."); return; }
      setSuppliers((supplierResult.data ?? []) as SupplierRow[]);
      setImports((importResult.data ?? []) as ImportRow[]);
      setAuthorized(true);
      setMessage("Private supplier workspace · catalog sync is disabled until a verified connection is approved.");
    }
    load();
    return () => { active = false; };
  }, [session]);

  const countFor = (platform: string) => suppliers.filter((s) => s.source_platform === platform).length;

  return <section className="admin-panel supplier-connections-panel">
    <div className="admin-heading"><div><p className="eyebrow">CATALOG SOURCING / CONNECTORS</p><h2>Supplier connections.</h2><p className="muted">A Shopify-style sourcing workspace, adapted for authorized book suppliers.</p></div><span className="admin-status-draft">SYNC OFF</span></div>
    <p className="muted">{message}</p>
    <div className="supplier-platform-grid">
      {platforms.map((platform) => <article className="supplier-platform-card" key={platform.id}>
        <span className="supplier-platform-mark">{platform.name.slice(0, 1)}</span>
        <h3>{platform.name}</h3><p>{platform.note}</p>
        <small>{platform.mode}</small>
        {authorized && <span className="supplier-platform-count">{countFor(platform.id)} supplier records</span>}
        <span className="supplier-platform-state">NOT CONNECTED</span>
      </article>)}
    </div>
    {authorized && <div className="supplier-import-review">
      <div><p className="eyebrow">IMPORT REVIEW QUEUE</p><h3>Imported products stay private until approved.</h3><p className="muted">Only metadata is staged. No supplier images, descriptions, prices or stock claims are published automatically.</p></div>
      <div className="supplier-import-list">{imports.length ? imports.map((item) => <div className="supplier-import-row" key={item.id}><span>{item.source_title}</span><small>{item.review_status.replaceAll("_", " ")}</small></div>) : <p className="muted">No imported products yet.</p>}</div>
    </div>}
    <p className="admin-footnote">No AliExpress or Alibaba API is connected. We do not scrape either platform or store supplier API secrets in browser code. Real connectors require approved platform access, supplier authorization, book resale-rights checks and adult-managed commercial agreements. Start with an authorized CSV or manual catalogue import; add API sync only after access is granted.</p>
  </section>;
}
