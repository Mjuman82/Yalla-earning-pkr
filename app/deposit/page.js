"use client";

import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

const PAY_METHOD = "Easypaisa";
const PAY_NUMBER = "03181582851";
const PAY_NAME = "Muhammad Juman";

export default function Deposit() {
  const [user, setUser] = useState(null);
  const [amount, setAmount] = useState("");
  const [trxId, setTrxId] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    async function load() {
      const { data } = await supabase.auth.getUser();
      if (!data.user) {
        window.location.href = "/login";
        return;
      }
      setUser(data.user);
    }
    load();
  }, []);

  async function copyNumber() {
    try {
      await navigator.clipboard.writeText(PAY_NUMBER);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {
      setMsg("Copy nahi hua, number khud copy kar lein.");
    }
  }

  async function submit() {
    setMsg("");
    const amt = Number(amount);
    if (!amt || amt <= 0) return setMsg("Sahi amount likhein.");
    if (!trxId.trim()) return setMsg("Transaction ID likhein.");

    setBusy(true);
    const { error } = await supabase.from("deposits").insert({
      user_id: user.id,
      amount: amt,
      trx_id: trxId.trim(),
    });
    setBusy(false);

    if (error) return setMsg("Error: " + error.message);
    setAmount("");
    setTrxId("");
    setMsg("Request bhej di gayi. Approval ke baad balance add hoga.");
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
      <h1>Deposit</h1>

      <div style={{ background: "#13345a", borderRadius: 20, padding: 20 }}>
        <div style={{ opacity: 0.8 }}>Is account par payment bhejein:</div>
        <div style={{ fontSize: 20, fontWeight: "bold", marginTop: 8 }}>{PAY_METHOD}</div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginTop: 4,
          }}
        >
          <div style={{ fontSize: 24, fontWeight: "bold" }}>{PAY_NUMBER}</div>
          <button
            onClick={copyNumber}
            style={{
              padding: "8px 14px",
              borderRadius: 8,
              border: "none",
              fontSize: 14,
              fontWeight: "bold",
              background: copied ? "#2ecc71" : "#fff",
              color: "#081423",
            }}
          >
            {copied ? "Copied ✓" : "Copy"}
          </button>
        </div>

        <div style={{ opacity: 0.8, marginTop: 4 }}>{PAY_NAME}</div>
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
        <label>Transaction ID</label>
        <input value={trxId} onChange={(e) => setTrxId(e.target.value)} style={input} />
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
        {busy ? "Bhej rahe hain..." : "Submit Deposit"}
      </button>

      {msg && <p style={{ marginTop: 16 }}>{msg}</p>}
    </main>
  );
}
