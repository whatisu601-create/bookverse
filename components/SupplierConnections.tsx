"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient, Session } from "@supabase/supabase-js";

type SupplierRow = { id:string; supplier_name:string; source_platform:string; integration_method:string; connection_status:string; catalog_sync_enabled:boolean; last_catalog_sync_at:string|null };
type ImportRow = { id:string; source_title:string; review_status:string; created_at:string };
type CsvProduct = { source_product_url:string; source_title:string; source_author:string|null; source_description:string|null; source_image_url:string|null; supplier_cost:number|null; currency_code:string; external_product_id:string|null };
const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const client=url&&anonKey?createClient(url,anonKey):null;
const platforms=[
 {id:"aliexpress",name:"AliExpress",mode:"API access subject to platform approval",note:"Potential sourcing; use authorized access and verify book resale rights."},
 {id:"alibaba",name:"Alibaba.com",mode:"Supplier / trade integration",note:"Confirm minimum order, sample quality, shipping and resale permission."},
 {id:"publisher",name:"Publishers",mode:"Direct partner feed",note:"Preferred route for legitimate book inventory and metadata."},
 {id:"wholesaler",name:"Book wholesalers",mode:"CSV or approved API",note:"Use catalogues and stock feeds only under agreed supplier terms."},
];

function parseCsv(text:string):string[][] {
 const rows:string[][]=[]; let row:string[]=[]; let cell=""; let quoted=false;
 for(let i=0;i<text.length;i++){const ch=text[i]; if(ch==='"'){if(quoted&&text[i+1]==='"'){cell+='"';i++;}else quoted=!quoted;} else if(ch===","&&!quoted){row.push(cell.trim());cell="";} else if((ch==="\\n"||ch==="\\r")&&!quoted){if(ch==="\\r"&&text[i+1]==="\\n")i++;row.push(cell.trim());if(row.some(Boolean))rows.push(row);row=[];cell="";}else cell+=ch;}
 row.push(cell.trim());if(row.some(Boolean))rows.push(row);return rows;
}
function validHttp(value:string){try{const u=new URL(value);return u.protocol==="https:"||u.protocol==="http:";}catch{return false;}}

export default function SupplierConnections(){
 const [session,setSession]=useState<Session|null>(null);
 const [authorized,setAuthorized]=useState(false);
 const [suppliers,setSuppliers]=useState<SupplierRow[]>([]);
 const [imports,setImports]=useState<ImportRow[]>([]);
 const [message,setMessage]=useState("Checking administrator access…");
 const [selectedSupplier,setSelectedSupplier]=useState("");
 const [preview,setPreview]=useState<CsvProduct[]>([]);
 const [fileName,setFileName]=useState("");
 const [busy,setBusy]=useState(false);
 const [importMessage,setImportMessage]=useState("");
 useEffect(()=>{if(!client){setMessage("Supplier connections unavailable: database configuration is missing.");return;}client.auth.getSession().then(({data})=>setSession(data.session));const {data:{subscription}}=client.auth.onAuthStateChange((_event,next)=>setSession(next));return()=>subscription.unsubscribe();},[]);
 useEffect(()=>{let active=true;async function load(){setAuthorized(false);if(!client||!session){setMessage("Sign in with a verified administrator account to manage supplier connections.");return;}const {data:role}=await client.from("user_roles").select("role").eq("user_id",session.user.id).maybeSingle();if(!active)return;if(role?.role!=="admin"){setMessage("Administrator access could not be verified. Supplier data remains private.");return;}const [s,i]=await Promise.all([client.from("partner_suppliers").select("id,supplier_name,source_platform,integration_method,connection_status,catalog_sync_enabled,last_catalog_sync_at").order("created_at",{ascending:false}),client.from("supplier_product_imports").select("id,source_title,review_status,created_at").order("created_at",{ascending:false}).limit(12)]);if(!active)return;if(s.error||i.error){setMessage("Supplier tables are present, but records could not be loaded.");return;}setSuppliers((s.data??[]) as SupplierRow[]);setImports((i.data??[]) as ImportRow[]);setAuthorized(true);setMessage("Private supplier workspace · catalogue sync remains disabled until a verified connection is approved.");}load();return()=>{active=false;};},[session]);
 const countFor=(platform:string)=>suppliers.filter(s=>s.source_platform===platform).length;
 const onFile=async(file:File|null)=>{setPreview([]);setImportMessage("");setFileName(file?.name??"");if(!file)return;if(!file.name.toLowerCase().endsWith(".csv")){setImportMessage("Please choose a .csv file.");return;}const rows=parseCsv(await file.text());if(rows.length<2){setImportMessage("The CSV needs a header row and at least one product.");return;}const headers=rows[0].map(h=>h.toLowerCase().replace(/\\s+/g,"_"));const col=(name:string)=>headers.indexOf(name);const required=["source_title","source_product_url"];if(required.some(h=>col(h)<0)){setImportMessage("Required CSV columns: source_title, source_product_url. Optional: author, description, image_url, supplier_cost, currency_code, external_product_id.");return;}const parsed:CsvProduct[]=[];const errors:string[]=[];rows.slice(1,51).forEach((r,index)=>{const get=(name:string)=>{const n=col(name);return n<0?"":(r[n]??"").trim();};const title=get("source_title"),productUrl=get("source_product_url");if(!title||!validHttp(productUrl)){errors.push("Row "+(index+2)+": missing title or invalid product URL.");return;}const image=get("image_url");if(image&&!validHttp(image)){errors.push("Row "+(index+2)+": invalid image URL.");return;}const costText=get("supplier_cost");const cost=costText?Number(costText):null;if(costText&&(!Number.isFinite(cost)||cost!<0)){errors.push("Row "+(index+2)+": supplier_cost must be zero or greater.");return;}parsed.push({source_title:title,source_product_url:productUrl,source_author:get("author")||null,source_description:get("description")||null,source_image_url:image||null,supplier_cost:cost,currency_code:(get("currency_code")||"USD").toUpperCase(),external_product_id:get("external_product_id")||null});});setPreview(parsed);setImportMessage(errors.length?errors.slice(0,4).join(" ")+(errors.length>4?" More invalid rows omitted.":""):parsed.length+" products ready for private review.");};
 const submitImport=async()=>{if(!client||!selectedSupplier||!preview.length)return;setBusy(true);setImportMessage("");const payload=preview.map(p=>({...p,supplier_id:selectedSupplier,import_method:"csv",review_status:"pending_review",rights_and_resale_verified:false}));const {error}=await client.from("supplier_product_imports").insert(payload);setBusy(false);if(error){setImportMessage("Import failed: "+error.message);return;}setImports(old=>[...preview.map((p,i)=>({id:"pending-"+Date.now()+"-"+i,source_title:p.source_title,review_status:"pending_review",created_at:new Date().toISOString()})),...old].slice(0,12));setPreview([]);setFileName("");setImportMessage("Imported successfully. All products are private and awaiting manual approval.");};
 return <section className="admin-panel supplier-connections-panel">
  <div className="admin-heading"><div><p className="eyebrow">CATALOG SOURCING / CONNECTORS</p><h2>Supplier connections.</h2><p className="muted">A Shopify-style sourcing workspace for authorized book suppliers.</p></div><span className="admin-status-draft">SYNC OFF</span></div>
  <p className="muted">{message}</p>
  <div className="supplier-platform-grid">{platforms.map(p=><article className="supplier-platform-card" key={p.id}><span className="supplier-platform-mark">{p.name.slice(0,1)}</span><h3>{p.name}</h3><p>{p.note}</p><small>{p.mode}</small>{authorized&&<span className="supplier-platform-count">{countFor(p.id)} supplier records</span>}<span className="supplier-platform-state">NOT CONNECTED</span></article>)}</div>
  {authorized&&<div className="supplier-import-review">
   <div><p className="eyebrow">CSV CATALOGUE IMPORT</p><h3>Bring in an authorized supplier catalogue.</h3><p className="muted">Choose an existing supplier, upload its CSV and stage up to 50 products for private review.</p>
    <label className="supplier-field-label" htmlFor="supplier-select">Supplier</label><select id="supplier-select" value={selectedSupplier} onChange={e=>setSelectedSupplier(e.target.value)}><option value="">Choose supplier…</option>{suppliers.map(s=><option key={s.id} value={s.id}>{s.supplier_name} · {s.source_platform}</option>)}</select>
    <label className="supplier-field-label" htmlFor="supplier-csv">CSV file</label><input id="supplier-csv" type="file" accept=".csv,text/csv" onChange={e=>onFile(e.target.files?.[0]??null)}/>
    <p className="muted">{fileName||"CSV files only. No automatic product publishing."}</p>
    <button type="button" className="supplier-import-button" disabled={!selectedSupplier||!preview.length||busy} onClick={submitImport}>{busy?"Importing…":"Import "+preview.length+" products for review"}</button>
    {importMessage&&<p className="supplier-import-feedback" role="status">{importMessage}</p>}
   </div>
   <div><p className="eyebrow">IMPORT REVIEW QUEUE</p><h3>Pending products stay private.</h3><div className="supplier-import-list">{imports.length?imports.map(item=><div className="supplier-import-row" key={item.id}><span>{item.source_title}</span><small>{item.review_status.replaceAll("_"," ")}</small></div>):<p className="muted">No imported products yet.</p>}</div>
    {preview.length>0&&<div className="supplier-preview"><strong>Preview · {preview.length} rows</strong>{preview.slice(0,5).map((p,i)=><div key={i}>{p.source_title}<small>{p.currency_code} {p.supplier_cost??"cost not supplied"}</small></div>)}</div>}
   </div>
  </div>}
  <p className="admin-footnote">No AliExpress or Alibaba API is connected. We do not scrape platforms or place supplier orders. Use only catalogues you are authorized to import. Product records remain private until an authorized reviewer verifies resale rights, metadata and current stock. Real supplier contracts and commercial accounts must be managed by an eligible adult.</p>
 </section>;
}
