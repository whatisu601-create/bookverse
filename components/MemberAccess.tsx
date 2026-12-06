"use client";

import { FormEvent, useEffect, useState } from "react";
import { createClient, Session } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabase = url && anonKey ? createClient(url, anonKey) : null;

export default function MemberAccess(){
  const [email,setEmail]=useState("");
  const [session,setSession]=useState<Session|null>(null);
  const [loading,setLoading]=useState(false);
  const [message,setMessage]=useState("");
  const [error,setError]=useState("");

  useEffect(()=>{
    if(!supabase)return;
    supabase.auth.getSession().then(({data})=>setSession(data.session));
    const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,next)=>setSession(next));
    return ()=>subscription.unsubscribe();
  },[]);

  async function requestLink(event:FormEvent<HTMLFormElement>){
    event.preventDefault();
    if(!supabase){setError("Member access is not configured yet. Please try again later.");return;}
    setLoading(true);setError("");setMessage("");
    const {error:authError}=await supabase.auth.signInWithOtp({
      email:email.trim(),
      options:{emailRedirectTo:`${window.location.origin}/login`,shouldCreateUser:true}
    });
    if(authError)setError(authError.message);
    else setMessage("Your secure sign-in link has been sent. Check your email, then open the link on this device.");
    setLoading(false);
  }

  async function signOut(){
    if(!supabase)return;
    setLoading(true);
    const {error:authError}=await supabase.auth.signOut();
    if(authError)setError(authError.message);
    else {setMessage("You have signed out.");setSession(null);}
    setLoading(false);
  }

  if(session){
    return <section className="member-access-card">
      <span className="eyebrow">SIGNED IN</span>
      <h2>Welcome to your reading room.</h2>
      <p className="muted">Signed in as <strong>{session.user.email}</strong>.</p>
      <p className="member-access-note">Your library will show purchased editions after verified purchase access is enabled. No downloads are available from this preview.</p>
      <button className="button button-outline" type="button" onClick={signOut} disabled={loading}>{loading?"Signing out…":"Sign out"}</button>
      {message&&<p className="member-access-message" role="status">{message}</p>}
      {error&&<p className="member-access-error" role="alert">{error}</p>}
    </section>;
  }

  return <section className="member-access-card">
    <span className="eyebrow">PASSWORDLESS MEMBER ACCESS</span>
    <h2>Sign in with your email.</h2>
    <p className="muted">We’ll send you a one-time sign-in link. No password to remember.</p>
    <form className="member-access-form" onSubmit={requestLink}>
      <label htmlFor="member-email">EMAIL ADDRESS</label>
      <input id="member-email" type="email" autoComplete="email" required maxLength={254} value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/>
      <button className="button button-gold" type="submit" disabled={loading}>{loading?"Sending link…":"Send secure sign-in link ↗"}</button>
    </form>
    {message&&<p className="member-access-message" role="status">{message}</p>}
    {error&&<p className="member-access-error" role="alert">{error}</p>}
    <p className="member-access-note">Email sign-in is handled by Supabase Auth. Purchase and download access remain separate and are not granted by signing in.</p>
  </section>;
}
