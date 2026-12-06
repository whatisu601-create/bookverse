"use client";

import Link from "next/link";
import { useEffect,useState } from "react";
import { createClient,Session } from "@supabase/supabase-js";

const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabase=url&&anonKey?createClient(url,anonKey):null;

type Counts={total:number;published:number;drafts:number;orders:number};
type AuditBook={id:string;title:string;slug:string;status:string;author:string|null;description:string|null;cover_image_url:string|null;price:number|null;currency:string|null;page_count:number|null;language:string|null;publisher:string|null};
type AuditFile={book_id:string;format:string};
type AuditCategory={book_id:string;category_id:string};

export default function AdminOverview(){
 const [session,setSession]=useState<Session|null>(null);
 const [ready,setReady]=useState(false);
 const [authorized,setAuthorized]=useState(false);
 const [counts,setCounts]=useState<Counts|null>(null);
 const [books,setBooks]=useState<AuditBook[]>([]);
 const [files,setFiles]=useState<AuditFile[]>([]);
 const [categoryLinks,setCategoryLinks]=useState<AuditCategory[]>([]);
 const [loading,setLoading]=useState(true);
 const [message,setMessage]=useState("");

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
   setLoading(true);setAuthorized(false);setCounts(null);setBooks([]);setFiles([]);setCategoryLinks([]);setMessage("");
   if(!supabase){setMessage("Supabase is not configured.");setLoading(false);return;}
   if(!session){setMessage("Sign in with an account that has an administrator role.");setLoading(false);return;}
   const {data:role,error:roleError}=await supabase.from("user_roles").select("role").eq("user_id",session.user.id).maybeSingle();
   if(!active)return;
   if(roleError){setMessage("Administrator access could not be verified. Check the user_roles read policy.");setLoading(false);return;}
   if(role?.role!=="admin"){setMessage("This account does not have an administrator role. Access is denied.");setLoading(false);return;}
   setAuthorized(true);
   const [all,published,drafts,orders,bookRows,fileRows,categoryRows]=await Promise.all([
    supabase.from("books").select("id",{count:"exact",head:true}),
    supabase.from("books").select("id",{count:"exact",head:true}).eq("status","published"),
    supabase.from("books").select("id",{count:"exact",head:true}).eq("status","draft"),
    supabase.from("orders").select("id",{count:"exact",head:true}),
    supabase.from("books").select("id,title,slug,status,author,description,cover_image_url,price,currency,page_count,language,publisher").order("created_at",{ascending:false}),
    supabase.from("book_files").select("book_id,format"),
    supabase.from("book_categories").select("book_id,category_id")
   ]);
   if(!active)return;
   if(all.error||published.error||drafts.error||orders.error)setMessage("Some overview metrics are hidden by database permissions.");
   if(bookRows.error||fileRows.error||categoryRows.error)setMessage("The catalogue audit is partially restricted by database policies. No permissions were changed.");
   setCounts({total:all.count??0,published:published.count??0,drafts:drafts.count??0,orders:orders.count??0});
   setBooks((bookRows.data??[]) as AuditBook[]);
   setFiles((fileRows.data??[]) as AuditFile[]);
   setCategoryLinks((categoryRows.data??[]) as AuditCategory[]);
   setLoading(false);
  }
  load();
  return ()=>{active=false;};
 },[ready,session]);

 if(!ready||loading)return <section className="admin-panel"><p className="eyebrow">PRIVATE WORKSPACE</p><h2>Verifying access…</h2></section>;
 if(!authorized)return <section className="admin-panel admin-denied"><p className="eyebrow">RESTRICTED AREA</p><h2>Administrator access only.</h2><p className="muted">{message}</p><Link className="button button-outline" href="/login">Member sign in ↗</Link><Link className="admin-back-link" href="/">Return to BOOKVERSE</Link></section>;

 const metrics=[["BOOKS",counts?.total??0],["PUBLISHED",counts?.published??0],["DRAFTS",counts?.drafts??0],["ORDERS",counts?.orders??0]];
 const audit=(book:AuditBook)=>{
  const hasFile=files.some(file=>file.book_id===book.id);
  const hasCategory=categoryLinks.some(link=>link.book_id===book.id);
  return [
   {label:"Cover",ok:Boolean(book.cover_image_url)},
   {label:"Description",ok:Boolean(book.description?.trim())},
   {label:"Author",ok:Boolean(book.author?.trim())},
   {label:"Price",ok:book.price!==null&&book.price>=0},
   {label:"Category",ok:hasCategory},
   {label:"Private file",ok:hasFile}
  ];
 };
 return <div className="admin-workspace">
  <section className="admin-panel"><div className="admin-heading"><div><p className="eyebrow">BOOKVERSE / CONTROL ROOM</p><h2>Publishing overview.</h2><p className="muted">Signed in as {session?.user.email}</p></div><span className="admin-verified">ADMIN ROLE VERIFIED</span></div>
   <div className="admin-metrics">{metrics.map(([label,value])=><article className="admin-metric" key={label}><span>{label}</span><strong>{value}</strong></article>)}</div>
   {message&&<p className="admin-notice">{message}</p>}
  </section>
  <section className="admin-panel"><div className="admin-heading"><div><p className="eyebrow">CATALOGUE QUALITY</p><h2>Book readiness audit.</h2><p className="muted">A read-only checklist of the metadata and private file records for each title.</p></div><span className="admin-verified">{books.length} RECORDS</span></div>
   {books.length===0?<p className="muted">No catalogue records are available to audit, or read access is restricted.</p>:<div className="admin-audit-list">{books.map(book=>{const checks=audit(book);const complete=checks.filter(x=>x.ok).length;return <article className="admin-audit-book" key={book.id}>
    <div className="admin-audit-title"><div><span className="admin-workflow-icon">{book.status==="published"?"LIVE":"DRAFT"}</span><h3>{book.title}</h3><p className="muted">{book.author??"Author not set"} · {book.slug}</p></div><span className={book.status==="published"?"admin-status-live":"admin-status-draft"}>{book.status.toUpperCase()}</span></div>
    <div className="admin-audit-progress"><span>{complete}/{checks.length} checks present</span><div><i style={{width:`${(complete/checks.length)*100}%`}}/></div></div>
    <div className="admin-audit-checks">{checks.map(check=><span className={check.ok?"audit-check-ok":"audit-check-missing"} key={check.label}>{check.ok?"✓":"—"} {check.label}</span>)}</div>
    <p className="admin-audit-footnote">{book.currency??"Currency not set"} {book.price===null?"· price missing":Number(book.price).toFixed(2)} · {book.page_count??"Page count not set"} pages · {book.language??"Language not set"} · {book.publisher??"Publisher not set"}</p>
   </article>})}</div>}
  </section>
  <section className="admin-panel"><p className="eyebrow">WORKFLOWS</p><h2>Publishing tools.</h2><div className="admin-workflow-grid">
   <article><span className="admin-workflow-icon">01</span><h3>Book catalogue</h3><p>Review the public collection and draft status.</p><Link href="/books">Open catalogue ↗</Link></article>
   <article><span className="admin-workflow-icon">02</span><h3>Store preview</h3><p>Check the storefront presentation before publishing.</p><Link href="/">View storefront ↗</Link></article>
   <article><span className="admin-workflow-icon">03</span><h3>Customer library</h3><p>Review the customer-facing purchase library.</p><Link href="/library">Open library ↗</Link></article>
  </div></section>
  <p className="admin-footnote">Read-only overview. Publishing, customer data access, refunds and payment operations are intentionally not exposed. Payment and publishing remain disabled until the required adult-managed setup is complete.</p>
 </div>;
}
