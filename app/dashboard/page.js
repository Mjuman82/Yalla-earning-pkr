"use client";

import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) {
        window.location.href = "/login";
      } else {
        setUser(data.user);
        setLoading(false);
      }
    });
  }, []);

  async function logOut() {
    await supabase.auth.signOut();
    window.location.href = "/login";
  }

  if (loading) {
    return (
      <main style={{ minHeight: "100vh", background: "#081423", color: "#fff", padding: 24 }}>
        Loading...
      </main>
    );
  }

  const item = { padding: "10px 0", fontSize: 20 };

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
      <p style={{ opacity: 0.8 }}>{user.email}</p>
      <h2>Welcome to Dashboard</h2>

      <div
        style={{
          background: "#13345a",
          borderRadius: 20,
          padding: 24,
          marginTop: 16,
        }}
      >
        <div style={{ fontSize: 20, fontWeight: "bold" }}>Your Balance</div>
        <div style={{ fontSize: 40, fontWeight: "bold", marginTop: 12 }}>
          Rs. 0.00
        </div>
      </div>

      <h2 style={{ marginTop: 32 }}>My Account</h2>

      <div style={item}>
        <a href="/tasks" style={{ color: "#fff", textDecoration: "none" }}>
          Daily Tasks →
        </a>
      </div>
      <div style={item}>My Referrals</div>
      <div style={item}>Deposit</div>
      <div style={item}>Withdraw</div>
      <div style={item}>Transaction History</div>

      <button
        onClick={logOut}
        style={{
          marginTop: 24,
          padding: "12px 18px",
          borderRadius: 10,
          border: "none",
          fontSize: 16,
        }}
      >
        Logout
      </button>
    </main>
  );
}
