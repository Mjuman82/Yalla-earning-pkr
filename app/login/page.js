"use client";

import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");

  // Link se ?ref=... aaye to phone mein save kar lo
  useEffect(() => {
    try {
      const ref = new URLSearchParams(window.location.search).get("ref");
      if (ref) localStorage.setItem("ref", ref);
    } catch (e) {}
  }, []);

  async function signUp() {
    setMsg("Please wait...");
    const { error } = await supabase.auth.signUp({ email, password });
    setMsg(error ? error.message : "Account ban gaya. Ab Login dabayein.");
  }

  async function logIn() {
    setMsg("Please wait...");
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) setMsg(error.message);
    else window.location.href = "/dashboard";
  }

  const input = {
    display: "block",
    width: "100%",
    padding: 12,
    marginTop: 12,
    borderRadius: 10,
    border: "none",
    fontSize: 16,
    boxSizing: "border-box",
  };
  const btn = {
    padding: "12px 18px",
    marginTop: 16,
    marginRight: 10,
    borderRadius: 10,
    border: "none",
    fontSize: 16,
  };

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#081423",
        color: "#fff",
        padding: 24,
        fontFamily: "sans-serif",
      }}
    >
      <h1>Yalla Earning PKR</h1>
      <h2>Login / Sign up</h2>
      <input
        style={input}
        type="email"
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <input
        style={input}
        type="password"
        placeholder="Password (kam az kam 6 characters)"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <button style={btn} onClick={logIn}>
        Login
      </button>
      <button style={btn} onClick={signUp}>
        Sign up
      </button>
      <p>{msg}</p>
    </main>
  );
}
