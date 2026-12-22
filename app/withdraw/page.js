"use client";

import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

const RATE = 280;
const MIN_USDT = 2;

const BG = "#081c15";
const DARK = "#1b4332";
const CARD = "#2d6a4f";
const GREEN = "#40916c";
const LIGHT = "#d8f3dc";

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

  function goBack() {
    if (window.history.length > 1) {
      window.history.back();
    } else {
      window.location.href = "/dashboard";
    }
  }

  async function submit() {
    setMsg("");

    const amt = Number(amount);

    if (!Number.isFinite(amt) || amt <= 0) {
      return setMsg("Sahi amount likhein.");
    }

    if (method === "USDT BEP20" && amt < MIN_USDT) {
      return setMsg("Minimum USDT withdrawal 2 USDT hai.");
    }

    const pkrAmount =
      method === "USDT BEP20" ? amt * RATE : amt;

    if (pkrAmount > balance) {
      return setMsg("Aapka balance kafi nahi hai.");
    }

    if (!accNumber.trim()) {
      return setMsg(
        method === "USDT BEP20"
          ? "USDT wallet address likhein."
          : "Account number likhein."
      );
    }

    if (method !== "USDT BEP20" && !accName.trim()) {
      return setMsg("Account name likhein.");
    }

    if (!user) return;

    setBusy(true);

    const withdrawalData = {
      user_id: user.id,
      amount: pkrAmount,
      payment_method: method,
      payment_number: accNumber.trim(),
      account_number: accNumber.trim(),
      account_name:
        method === "USDT BEP20"
          ? "USDT BEP20"
          : accName.trim(),
      crypto_amount:
        method === "USDT BEP20" ? amt : null,
    };

    const { error } = await supabase
      .from("withdrawals")
      .insert(withdrawalData);

    setBusy(false);

    if (error) {
      return setMsg("Error: " + error.message);
    }

    setAmount("");
    setAccNumber("");
    setAccName("");

    setMsg(
      "Withdraw request bhej di gayi. Admin approval ke baad payment hogi."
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

      <h1 style={{ marginTop: 28 }}>Withdraw</h1>

      <div style={{
        background: DARK,
        border: "1px solid " + GREEN,
        borderRadius: 20,
        padding: 20
      }}>
        <div style={{ color: LIGHT }}>Your Balance</div>

        <div style={{
          fontSize: 32,
          fontWeight: "bold",
          marginTop: 8
        }}>
          Rs. {balance.toFixed(2)}
        </div>
      </div>

      <div style={{ marginTop: 24 }}>
        <label>Withdrawal Method</label>

        <select
          value={method}
          onChange={(e) => {
            setMethod(e.target.value);
            setMsg("");
            setAmount("");
            setAccNumber("");
            setAccName("");
          }}
          style={input}
        >
          <option value="Easypaisa">Easypaisa</option>
          <option value="JazzCash">JazzCash</option>
          <option value="Bank">Bank</option>
          <option value="USDT BEP20">USDT BEP20</option>
        </select>
      </div>

      {method === "USDT BEP20" && (
        <div style={{
          marginTop: 18,
          background: DARK,
          border: "1px solid " + GREEN,
          borderRadius: 16,
          padding: 16
        }}>
          <h3 style={{ marginTop: 0 }}>USDT Withdrawal</h3>

          <p>Network: BNB Smart Chain (BEP20)</p>

          <p>Minimum Withdrawal: 2 USDT</p>

          <p>Exchange Rate: 1 USDT = Rs. 280</p>

          <p style={{ color: "#ffd166", fontSize: 14 }}>
            Apna BEP20 wallet address sahi likhein.
            Ghalat address par payment bhejne se funds
            recover nahi ho sakte.
          </p>
        </div>
      )}

      <div style={{ marginTop: 24 }}>
        <label>
          {method === "USDT BEP20"
            ? "Amount (USDT)"
            : "Amount (Rs.)"}
        </label>

        <input
          type="number"
          min={method === "USDT BEP20" ? 2 : 1}
          step="any"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          style={input}
          placeholder={
            method === "USDT BEP20"
              ? "Minimum 2 USDT"
              : "Enter amount"
          }
        />

        {method === "USDT BEP20" && Number(amount) >= 2 && (
          <p style={{ color: LIGHT, fontWeight: "bold" }}>
            PKR Value: Rs. {(Number(amount) * RATE).toFixed(2)}
          </p>
        )}
      </div>

      <div style={{ marginTop: 18 }}>
        <label>
          {method === "USDT BEP20"
            ? "Your BEP20 Wallet Address"
            : "Account Number"}
        </label>

        <input
          value={accNumber}
          onChange={(e) => setAccNumber(e.target.value)}
          style={input}
          placeholder={
            method === "USDT BEP20"
              ? "0x wallet address"
              : "Account number"
          }
        />
      </div>

      {method !== "USDT BEP20" && (
        <div style={{ marginTop: 18 }}>
          <label>Account Name</label>

          <input
            value={accName}
            onChange={(e) => setAccName(e.target.value)}
            style={input}
            placeholder="Account holder name"
          />
        </div>
      )}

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
        {busy ? "Bhej rahe hain..." : "Submit Withdraw"}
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
