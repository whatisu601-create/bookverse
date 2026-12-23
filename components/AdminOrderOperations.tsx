"use client";

import { useEffect, useState } from "react";
import { createClient, Session } from "@supabase/supabase-js";
import { BOOK_ORDER_STATUS_LABELS, BookOrder, LIVE_CHECKOUT_ENABLED } from "@/lib/orders";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabase = url && anonKey ? createClient(url, anonKey) : null;

export default function AdminOrderOperations() {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const [authorized, setAuthorized] = useState(false);
  const [orders, setOrders] = useState<BookOrder[]>([]);
  const [message, setMessage] = useState("Verifying administrator access…");

  useEffect(() => {
    if (!supabase) { setMessage("Order operations are unavailable: Supabase is not configured."); setReady(true); return; }
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setReady(true); });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, next) => { setSession(next); setReady(true); });
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!ready) return;
      setAuthorized(false);
      setOrders([]);
      if (!supabase) return;
      if (!session) { setMessage("Sign in with an administrator account to view order operations."); return; }
      const { data: role, error: roleError } = await supabase.from("user_roles").select("role").eq("user_id", session.user.id).maybeSingle();
      if (!active) return;
      if (roleError || role?.role !== "admin") { setMessage("Administrator access could not be verified. Order records remain restricted."); return; }
      setAuthorized(true);
      const { data, error } = await supabase.from("book_orders")
        .select("id,order_number,partner_book_id,supplier_id,item_title_snapshot,quantity,unit_price,currency_code,payment_status,fulfilment_status,supplier_order_reference,tracking_carrier,tracking_reference,dispatched_at,delivered_at,created_at,updated_at")
        .order("created_at", { ascending: false }).limit(50);
      if (!active) return;
      if (error) { setMessage("Order table is ready, but records could not be loaded."); return; }
      setOrders((data ?? []) as BookOrder[]);
      setMessage(data?.length ? "Latest order records" : "No customer orders have been accepted. Checkout is not active.");
    }
    load();
    return () => { active = false; };
  }, [ready, session]);

  return <section className="admin-panel admin-orders-panel">
    <div className="admin-heading"><div><p className="eyebrow">SUPPLIER FULFILMENT / ORDERS</p><h2>Order operations.</h2><p className="muted">Private, read-only order visibility for verified administrators.</p></div><span className="admin-status-draft">{LIVE_CHECKOUT_ENABLED ? "CHECKOUT ENABLED" : "CHECKOUT DISABLED"}</span></div>
    <p className="muted">{!ready ? "Verifying…" : message}</p>
    {authorized && orders.length > 0 && <div className="admin-order-list">{orders.map(order => <article className="admin-order-row" key={order.id}>
      <div><strong>{order.order_number}</strong><p className="muted">{order.item_title_snapshot} · Qty {order.quantity}</p><small>{new Date(order.created_at).toLocaleString()}</small></div>
      <div><span className="admin-status-draft">{BOOK_ORDER_STATUS_LABELS[order.fulfilment_status]}</span><p className="muted">{order.payment_status.replaceAll("_", " ")}</p></div>
      <div className="admin-order-tracking"><strong>{order.tracking_carrier ?? "No carrier"}</strong><p className="muted">{order.tracking_reference ?? "Tracking not added"}</p></div>
    </article>)}</div>}
    <p className="admin-footnote">This screen does not accept orders, collect customer addresses, charge payments or change fulfilment status. It is an operations foundation, not a live checkout.</p>
  </section>;
}
