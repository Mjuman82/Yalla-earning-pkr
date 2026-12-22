"use client";
import { useEffect, useState } from "react";

export default function Demo() {
  const [limit, setLimit] = useState("1.20");
  const [x, setX] = useState(1);
  const [flying, setFlying] = useState(false);

  useEffect(() => {
    if (!flying) return;
    const t = setTimeout(() => {
      if (x >= Number(limit)) setFlying(false);
      else setX(x + 0.01);
    }, 80);
    return () => clearTimeout(t);
  }, [flying, x, limit]);

  return (
    <main style={{ padding: 20, textAlign: "center" }}>
      <h3>REAL: sab paisa lagao</h3>
      <p>Operator tay karta hai jahaz kahan girega:</p>
      <input type="number" value={limit} disabled={flying}
        onChange={(e) => setLimit(e.target.value)} />
      <h1>✈️ {x.toFixed(2)}x</h1>
      <button disabled={flying}
        onClick={() => { setX(1); setFlying(true); }}>
        Start
      </button>
      {!flying && x > 1 && <p>Gir gaya, bilkul operator ke number par.</p>}
    </main>
  );
      }
