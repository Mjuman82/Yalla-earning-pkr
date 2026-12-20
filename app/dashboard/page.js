"use client";

import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

const BG = "#d8f3dc";
const DARK = "#1b4332";
const CARD = "#2d6a4f";
const LINE = "#95d5b2";

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [balance, setBalance] = useState(0);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("home");
  const [history, setHistory] = useState([]);
  const [notices, setNotices] = useState([]);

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

      const { data: dep } = await supabase
        .from("deposits")
        .select("id,amount,status,created_at")
        .eq("user_id", data.user.id);
      const { data: wd } = await supabase
        .from("withdrawals")
        .select("id,amount,status,created_at")
        .eq("user_id", data.user.id);

      const all = [
        ...(dep || []).map((d) => ({ ...d, type: "Deposit" })),
        ...(wd || []).map((d) => ({ ...d, type: "Withdraw" })),
      ].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      setHistory(all);

      // Approved notifications (jo user ne abhi tak dekhe nahi)
      let seen = [];
      try {
        seen = JSON.parse(localStorage.getItem("seen_approved") || "[]");
      } catch (e) {}
      const fresh = all
        .filter((x) => x.status === "approved" && !seen.includes(x.type + x.id))
        .map((x) => ({
          key: x.type + x.id,
          text:
            x.type + " Rs. " + Number(x.amount).toFixed(2) + " approve ho gaya",
        }));
      setNotices(fresh);

      setLoading(false);
    }
    load();
  }, []);

  function dismissNotices() {
    try {
      const seen = JSON.parse(localStorage.getItem("seen_approved") || "[]");
      const all = [...seen, ...notices.map((n) => n.key)];
      localStorage.setItem("seen_approved", JSON.stringify(all));
    } catch (e) {}
    setNotices([]);
  }

  async function logOut() {
    await supabase.auth.signOut();
    window.location.href = "/login";
  }

  const globalCss = <style>{`body{margin:0;background:${BG}}`}</style>;

  if (loading) {
    return (
      <main style={{ minHeight: "100vh", background: BG, color: DARK, padding: 24 }}>
        {globalCss}
        Loading...
      </main>
    );
  }

  const card = {
    background: CARD,
    color: "#fff",
    borderRadius: 20,
    padding: 20,
    marginTop: 16,
  };
  const bigBtn = {
    flex: 1,
    padding: "14px 0",
    borderRadius: 12,
    background: DARK,
    color: "#fff",
    textAlign: "center",
    fontWeight: "bold",
    fontSize: 16,
    textDecoration: "none",
  };
  const statusColor = (s) =>
    s === "approved" ? "#95f2b0" : s === "pending" ? "#ffd166" : "#ff9f9f";

  const tabs = [
    { id: "home", icon: "🏠", label: "Home" },
    { id: "me", icon: "👤", label: "Me" },
  ];

  return (
    <main
      style={{
        minHeight: "100vh",
        background: BG,
        color: DARK,
        padding: 24,
        paddingBottom: 100,
        fontFamily: "sans-serif",
      }}
    >
      {globalCss}
      <h1 style={{ margin: 0 }}>Yalla Earning PKR</h1>

      {notices.length > 0 && (
        <div style={{ ...card, background: "#2e7d32", marginTop: 16 }}>
          {notices.map((n) => (
            <div key={n.key} style={{ marginTop: 6, fontWeight: "bold" }}>
              ✅ {n.text}
            </div>
          ))}
          <button
            onClick={dismissNotices}
            style={{
              marginTop: 12,
              padding: "8px 18px",
              borderRadius: 10,
              border: "none",
              fontWeight: "bold",
              background: "#fff",
              color: DARK,
            }}
          >
            OK
          </button>
        </div>
      )}

      {tab === "home" && (
        <div>
          <div style={{ ...card, marginTop: 20, padding: 24 }}>
            <div style={{ fontSize: 16, opacity: 0.85 }}>Balance</div>
            <div style={{ fontSize: 40, fontWeight: "bold", marginTop: 8 }}>
              Rs. {balance.toFixed(2)}
            </div>
          </div>

          <div style={{ display: "flex", gap: 16, marginTop: 24 }}>
            <a href="/withdraw" style={{ ...bigBtn, padding: "24px 0", fontSize: 18 }}>
              Withdraw
            </a>
          </div>
        </div>
      )}

      {tab === "me" && (
        <div>
          <div style={card}>
            <div style={{ opacity: 0.8 }}>Email</div>
            <div style={{ fontSize: 18, fontWeight: "bold", marginTop: 6 }}>
              {user.email}
            </div>
          </div>

          <h2 style={{ marginTop: 24 }}>Transaction History</h2>
          {history.length === 0 && (
            <p style={{ opacity: 0.7 }}>Abhi koi transaction nahi hai.</p>
          )}
          {history.map((h, i) => (
            <div
              key={i}
              style={{
                ...card,
                marginTop: 10,
                padding: 14,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <div>
                <div style={{ fontWeight: "bold" }}>{h.type}</div>
                <div style={{ fontSize: 12, opacity: 0.7, marginTop: 4 }}>
                  {new Date(h.created_at).toLocaleDateString()}
                </div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontWeight: "bold" }}>
                  Rs. {Number(h.amount).toFixed(2)}
                </div>
                <div
                  style={{
                    fontSize: 12,
                    marginTop: 4,
                    color: statusColor(h.status),
                  }}
                >
                  {h.status}
                </div>
              </div>
            </div>
          ))}

          <button
            onClick={logOut}
            style={{
              marginTop: 24,
              padding: "12px 18px",
              borderRadius: 10,
              border: "none",
              fontSize: 16,
              background: DARK,
              color: "#fff",
            }}
          >
            Logout
          </button>
        </div>
      )}

      <nav
        style={{
          position: "fixed",
          left: 0,
          right: 0,
          bottom: 0,
          display: "flex",
          background: "#fff",
          borderTop: "1px solid " + LINE,
        }}
      >
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            style={{
              flex: 1,
              padding: "10px 0",
              background: "none",
              border: "none",
              color: tab === t.id ? DARK : "#74a58b",
              fontSize: 12,
              fontWeight: tab === t.id ? "bold" : "normal",
            }}
          >
            <div style={{ fontSize: 22 }}>{t.icon}</div>
            {t.label}
          </button>
        ))}
      </nav>
    </main>
  );
}
