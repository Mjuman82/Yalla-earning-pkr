"use client";

import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

const USDT_WALLET =
  "0xc691f1d8982ad581b85969a7c68cfe1cf447ac85";

const RATE = 280;
const MIN_USDT = 2;

const BG = "#081c15";
const DARK = "#1b4332";
const CARD = "#2d6a4f";
const GREEN = "#40916c";
const LIGHT = "#d8f3dc";

export default function Deposit() {
  const [user, setUser] = useState(null);
  const [method, setMethod] = useState("jazzcash");
  const [amount, setAmount] = useState("");
  const [trxId, setTrxId] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState("");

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

  function goBack() {
    if (window.history.length > 1) {
      window.history.back();
    } else {
      window.location.href = "/dashboard";
    }
  }

  async function copyText(value, type) {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(type);
      setTimeout(() => setCopied(""), 2000);
    } catch (e) {
      setMsg("Copy nahi hua. Khud copy karein.");
    }
  }

  async function submit() {
    setMsg("");

    const amt = Number(amount);

    if (!Number.isFinite(amt) || amt <= 0) {
      return setMsg("Sahi amount likhein.");
    }

    if (method === "usdt" && amt < MIN_USDT) {
      return setMsg("Minimum USDT deposit 2 USDT hai.");
    }

    if (!trxId.trim()) {
      return setMsg("Transaction ID likhein.");
    }

    if (!user) return;

    setBusy(true);

    const depositData = {
      user_id: user.id,
      amount: method === "usdt" ? amt * RATE : amt,
      trx_id: trxId.trim(),
      payment_method: method,
    };

    const { error } = await supabase
      .from("deposits")
      .insert(depositData);

    setBusy(false);

    if (error) {
      return setMsg("Error: " + error.message);
    }

    setAmount("");
    setTrxId("");

    setMsg(
      "Deposit request bhej di gayi. Admin approval ke baad balance add hoga."
    );
  }

  const input = {
    width: "100%",
    padding: 14,
    borderRadius: 12,
    border: "1px solid " + GREEN,
    fontSize: 16,
    marginTop: 8,
    boxSizing: "border-box",
    background: "#fff",
    color: "#111",
    outline: "none",
  };

  const smallButton = {
    padding: "11px 16px",
    borderRadius: 10,
    border: "none",
    background: LIGHT,
    color: DARK,
    fontWeight: "bold",
    fontSize: 14,
    cursor: "pointer",
  };

  if (!user) {
    return (
      <main style={{
        minHeight: "100vh",
        background: BG,
        color: "#fff",
        padding: 24
      }}>
        Loading...
      </main>
    );
  }

  return (
    <main style={{
      minHeight: "100vh",
      background: BG,
      color: "#fff",
      padding: 24,
      paddingBottom: 40,
      fontFamily: "sans-serif"
    }}>

      <button
        onClick={goBack}
        style={{
          background: "transparent",
          color: LIGHT,
          border: "none",
          fontSize: 18,
          padding: 0,
          cursor: "pointer"
        }}
      >
        ← Back
      </button>

      <h1 style={{ marginTop: 28 }}>Deposit</h1>

      <div style={{
        display: "flex",
        gap: 10,
        marginBottom: 20
      }}>

        <button
          onClick={() => {
            setMethod("jazzcash");
            setMsg("");
          }}
          style={{
            flex: 1,
            padding: 14,
            borderRadius: 12,
            border: "1px solid " + GREEN,
            background: method === "jazzcash" ? CARD : DARK,
            color: "#fff",
            fontWeight: "bold",
            fontSize: 15
          }}
        >
          JazzCash
        </button>

        <button
          onClick={() => {
            setMethod("usdt");
            setMsg("");
          }}
          style={{
            flex: 1,
            padding: 14,
            borderRadius: 12,
            border: "1px solid " + GREEN,
            background: method === "usdt" ? CARD : DARK,
            color: "#fff",
            fontWeight: "bold",
            fontSize: 15
          }}
        >
          USDT BEP20
        </button>

      </div>

      <div style={{
        background: DARK,
        border: "1px solid " + GREEN,
        borderRadius: 20,
        padding: 20
      }}>

        {method === "jazzcash" ? (
          <>
            <div style={{ color: LIGHT }}>
              JazzCash QR Code scan karke payment bhejein:
            </div>

            <img
              src="/jazzcash-qr.jpg"
              alt="JazzCash QR Code"
              style={{
                width: "100%",
                maxWidth: 260,
                display: "block",
                margin: "20px auto",
                borderRadius: 15,
                background: "#fff",
                padding: 10,
                boxSizing: "border-box"
              }}
            />

            <a
              href="/jazzcash-qr.jpg"
              download="JazzCash-QR.jpg"
              style={{
                display: "block",
                width: "fit-content",
                margin: "15px auto",
                padding: "13px 24px",
                borderRadius: 10,
                background: GREEN,
                color: "#fff",
                fontWeight: "bold",
                textDecoration: "none",
                textAlign: "center"
              }}
            >
              ⬇ Download QR Code
            </a>

            <p style={{
              textAlign: "center",
              color: LIGHT
            }}>
              JazzCash se QR scan karein aur payment complete karein.
            </p>
          </>
        ) : (
          <>
            <div style={{ color: LIGHT }}>
              USDT payment details:
            </div>

            <h2>USDT (BEP20)</h2>

            <p>Network: BNB Smart Chain</p>

            <div style={{
              background: BG,
              border: "1px solid " + GREEN,
              padding: 14,
              borderRadius: 12,
              wordBreak: "break-all",
              lineHeight: 1.6
            }}>
              {USDT_WALLET}
            </div>

            <button
              onClick={() => copyText(USDT_WALLET, "usdt")}
              style={{
                ...smallButton,
                marginTop: 12
              }}
            >
              {copied === "usdt" ? "Copied ✓" : "Copy Wallet Address"}
            </button>

            <p>Minimum Deposit: 2 USDT</p>
            <p>Exchange Rate: 1 USDT = Rs. 280</p>

            <p style={{ color: "#ffd166" }}>
              Sirf BEP20 network use karein.
            </p>
          </>
        )}

      </div>

      <div style={{ marginTop: 24 }}>
        <label>
          {method === "usdt" ? "Amount (USDT)" : "Amount (Rs.)"}
        </label>

        <input
          type="number"
          min={method === "usdt" ? 2 : 1}
          step="any"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          style={input}
          placeholder={method === "usdt" ? "Minimum 2 USDT" : "Enter amount"}
        />

        {method === "usdt" && Number(amount) >= 2 && (
          <p style={{ color: LIGHT, fontWeight: "bold" }}>
            PKR Value: Rs. {(Number(amount) * RATE).toFixed(2)}
          </p>
        )}
      </div>

      <div style={{ marginTop: 18 }}>
        <label>Transaction ID / TXID</label>

        <input
          value={trxId}
          onChange={(e) => setTrxId(e.target.value)}
          style={input}
          placeholder="Transaction ID likhein"
        />
      </div>

      <button
        onClick={submit}
        disabled={busy}
        style={{
          marginTop: 24,
          padding: 16,
          borderRadius: 12,
          border: "none",
          fontSize: 17,
          width: "100%",
          fontWeight: "bold",
          background: GREEN,
          color: "#fff",
          opacity: busy ? 0.7 : 1
        }}
      >
        {busy ? "Bhej rahe hain..." : "Submit Deposit"}
      </button>

      {msg && (
        <div style={{
          marginTop: 18,
          padding: 14,
          borderRadius: 12,
          background: DARK,
          border: "1px solid " + GREEN,
          color: LIGHT
        }}>
          {msg}
        </div>
      )}

    </main>
  );
}
