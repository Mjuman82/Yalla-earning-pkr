"use client";

import { useState } from "react";

export default function DepositPage() {
  const [method, setMethod] = useState("JazzCash");

  return (
    <main style={{ maxWidth: "420px", margin: "0 auto", padding: "20px" }}>
      <h2>Deposit</h2>

      <button
        type="button"
        onClick={() => setMethod("JazzCash")}
        style={{ padding: "12px 20px", borderRadius: "10px", cursor: "pointer" }}
      >
        JazzCash
      </button>

      {method === "JazzCash" && (
        <div style={{
          background: "#ffffff",
          padding: "20px",
          borderRadius: "15px",
          textAlign: "center",
          marginTop: "20px"
        }}>
          <h3 style={{ color: "#1b4332" }}>
            JazzCash Payment
          </h3>

          <img
            src="/jazzcash-qr.jpg"
            alt="JazzCash QR Code"
            style={{
              width: "100%",
              maxWidth: "280px",
              borderRadius: "10px",
              margin: "15px auto",
              display: "block"
            }}
          />

          <a
            href="/jazzcash-qr.jpg"
            download="jazzcash-qr.jpg"
            style={{
              display: "block",
              background: "#1b4332",
              color: "white",
              padding: "13px",
              borderRadius: "10px",
              textDecoration: "none",
              fontWeight: "bold"
            }}
          >
            Download QR
          </a>
        </div>
      )}
    </main>
  );
}
