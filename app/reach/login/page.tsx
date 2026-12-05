"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import "../reach.css";
import styles from "./login.module.css";

export default function ReachLoginPage() {
  const [message, setMessage] = useState("");
  async function login(formData: FormData) {
    setMessage("Se verifică accesul…");
    const { error } = await createClient().auth.signInWithPassword({
      email: String(formData.get("email") || ""), password: String(formData.get("password") || ""),
    });
    if (error) return setMessage("Autentificarea nu a reușit. Verifică datele de acces.");
    window.location.assign("/reach");
  }
  return <main className={`reach-login ${styles.page}`}><form action={login} className={`reach-login-card ${styles.card}`}>
    <p className="reach-eyebrow">CIBERO · INTERN</p><h1>CibeRO <em>Reach</em></h1>
    <p>Acces exclusiv administratorilor autorizați.</p>
    <label>Email<input name="email" type="email" autoComplete="username" required /></label>
    <label>Parolă<input name="password" type="password" autoComplete="current-password" required /></label>
    <button type="submit">Autentificare</button><output aria-live="polite">{message}</output>
  </form></main>;
}
