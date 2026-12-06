"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient, Session } from "@supabase/supabase-js";

const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabase=url&&anonKey?createClient(url,anonKey):null;

type PurchasedItem={id:string;title_snapshot:string;unit_price:number;quantity:number};
type PurchaseOrder={id:string;currency:string;total:number;created_at:string;order_items:PurchasedItem[]};

export default function CustomerLibrary(){
  const [session,setSession]=useState<Session|null>(null);
  const [ready,setReady]=useState(false);
  const [orders,setOrders]=useState<PurchaseOrder[]>([]);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState("");

  useEffect(()=>{
    if(!supabase){setReady(true);setLoading(false);return;}
    supabase.auth.getSession().then(({data})=>{setSession(data.session);setReady(true);});
    const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,next)=>{setSession(next);setReady(true);});
    return ()=>subscription.unsubscribe();
  },[]);

  useEffect(()=>{
    let active=true;
    async function load(){
      if(!ready)return;
      if(!supabase||!session){setOrders([]);setLoading(false);return;}
      setLoading(true);setError("");
      const {data,error:queryError}=await supabase.from("orders")
        .select("id,currency,total,created_at,order_items(id,title_snapshot,unit_price,quantity)")
        .eq("user_id",session.user.id)
        .eq("status","paid")
        .order("created_at",{ascending:false})
        .limit(50);
      if(!active)return;
      if(queryError)setError("Your purchase history could not be loaded. Please refresh and try again.");
      else setOrders((data??[]) as PurchaseOrder[]);
      setLoading(false);
    }
    load();
    return ()=>{active=false;};
  },[ready,session]);

  if(!ready||loading)return <section className="library-account-panel"><p className="eyebrow">YOUR COLLECTION</p><h2>Preparing your reading room…</h2></section>;
  if(!supabase)return <section className="library-account-panel"><p className="eyebrow">YOUR COLLECTION</p><h2>Member access is being configured.</h2><p className="muted">Please check back soon.</p></section>;
  if(!session)return <section className="library-account-panel"><p className="eyebrow">YOUR COLLECTION</p><h2>Your bookshelf is waiting.</h2><p className="muted">Sign in to view your account and verified purchases. Only paid orders appear here.</p><Link className="button button-outline" href="/login">Sign in to your library ↗</Link></section>;

  return <section className="library-account-panel">
    <div className="library-account-heading"><div><p className="eyebrow">YOUR COLLECTION</p><h2>Your bookshelf.</h2><p className="muted">Signed in as {session.user.email}</p></div><Link className="text-link" href="/login">Account settings ↗</Link></div>
    {error&&<p className="member-access-error" role="alert">{error}</p>}
    {!error&&orders.length===0&&<div className="library-no-purchases"><span className="library-empty-mark">B.</span><h3>Your next great idea starts here.</h3><p className="muted">No completed purchases yet. Books will appear here after a payment is independently verified and recorded as paid.</p><Link className="button button-gold" href="/books">Explore the collection ↗</Link></div>}
    {orders.map(order=><article className="library-order" key={order.id}><div className="library-order-meta"><span>ORDER / {order.id.slice(0,8).toUpperCase()}</span><span>{new Date(order.created_at).toLocaleDateString()}</span></div><div className="library-order-items">{order.order_items.map(item=><div className="library-purchased-book" key={item.id}><span className="library-purchased-mark">B.</span><div><strong>{item.title_snapshot}</strong><small>{item.quantity} edition{item.quantity===1?"":"s"} · {order.currency} {Number(item.unit_price).toFixed(2)}</small></div><span className="library-paid-label">PAID</span></div>)}</div></article>)}
    <p className="member-access-note">Purchases are shown from your own account under database row-level security. Secure downloads will be enabled only after the entitlement and delivery checks are completed.</p>
  </section>;
}
