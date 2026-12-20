"use client";

import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export default function Withdraw() {
  const [user, setUser] = useState(null);
  const [balance, setBalance] = useState(0);
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("Easypaisa");
  const [accNumber, setAccNumber] = useState("");
  const [accName, setAccName] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    async function load() {
      const { data } = await supabase.auth.getUser();
      if (!data.user) {
        window.location.href = "/login";
        return;
      }
      setUser(data.user);

      const { data: profile } = await supabase
        .from("profiles")
        .select("balance")
        .eq("id", data.user.id)
        .single();

      if (profile) setBalance(Number(profile.balance));
    }
    load();
  }, []);

  async function submit() {
    setMsg("");
    const amt = Number(amount);
    if (!amt || amt <= 0) return setMsg("Sahi amount likhein.");
    if (amt > balance) return setMsg("Balance se zyada amount nahi nikal sakte.");
    if (!accNumber.trim() || !accName.trim()) return setMsg("Account ki details likhein.");

    setBusy(true);
    const { error } = await supabase.from("withdrawals").insert({
      user_id: user.id,
      amount: amt,
      payment_method: method,
      payment_number: accNumber.trim(),
      account_number: accNumber.trim(),
      account_name: accName.trim(),
    });
    setBusy(false);

    if (error) return setMsg("Error: " + error.message);
    setAmount("");
    setAccNumber("");
    setAccName("");
    setMsg("Withdraw request bhej di gayi. Approval ke baad payment hogi.");
  }

  const input = {
    width: "100%",
    padding: 12,
    borderRadius: 10,
    border: "none",
    fontSize: 16,
    marginTop: 8,
    boxSizing: "border-box",
  };

  if (!user) {
    return (
      <main style={{ minHeight: "100vh", background: "#081423", color: "#fff", padding: 24 }}>
        Loading...
      </main>
    );
  }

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
      <a href="/dashboard" style={{ color: "#fff", textDecoration: "none" }}>
        ← Dashboard
      </a>
      <h1>Withdraw</h1>

      <div style={{ background: "#13345a", borderRadius: 20, padding: 20 }}>
        <div style={{ opacity: 0.8 }}>Your Balance</div>
        <div style={{ fontSize: 32, fontWeight: "bold", marginTop: 8 }}>
          Rs. {balance.toFixed(2)}
        </div>
      </div>

      <div style={{ marginTop: 24 }}>
        <label>Amount (Rs.)</label>
        <input
          type="number"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          style={input}
        />
      </div>

      <div style={{ marginTop: 16 }}>
        <label>Method</label>
        <select value={method} onChange={(e) => setMethod(e.target.value)} style={input}>
          <option>Easypaisa</option>
          <option>JazzCash</option>
          <option>Bank</option>
        </select>
      </div>

      <div style={{ marginTop: 16 }}>
        <label>Account Number</label>
        <input value={accNumber} onChange={(e) => setAccNumber(e.target.value)} style={input} />
      </div>

      <div style={{ marginTop: 16 }}>
        <label>Account Name</label>
        <input value={accName} onChange={(e) => setAccName(e.target.value)} style={input} />
      </div>

      <button
        onClick={submit}
        disabled={busy}
        style={{
          marginTop: 24,
          padding: "12px 18px",
          borderRadius: 10,
          border: "none",
          fontSize: 16,
          width: "100%",
        }}
      >
        {busy ? "Bhej rahe hain..." : "Submit Withdraw"}
      </button>

      {msg && <p style={{ marginTop: 16 }}>{msg}</p>}
    </main>
  );
}
