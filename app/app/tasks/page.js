"use client";

import { useState } from "react";

const TASKS = [
  { id: 1, title: "Daily Check-in", reward: 5 },
  { id: 2, title: "Watch a Video", reward: 10 },
  { id: 3, title: "Share with a Friend", reward: 15 },
  { id: 4, title: "Complete Your Profile", reward: 20 },
];

export default function Tasks() {
  const [done, setDone] = useState([]);

  const earned = TASKS.filter((t) => done.includes(t.id)).reduce(
    (sum, t) => sum + t.reward,
    0
  );

  function complete(id) {
    if (!done.includes(id)) setDone([...done, id]);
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
      <a href="/dashboard" style={{ color: "#7fb4ff" }}>
        ← Back to Dashboard
      </a>
      <h1 style={{ marginTop: 16 }}>Daily Tasks</h1>
      <p>Aaj ki kamai: Rs. {earned}.00</p>

      {TASKS.map((t) => {
        const isDone = done.includes(t.id);
        return (
          <div
            key={t.id}
            style={{
              background: "#13345a",
              borderRadius: 16,
              padding: 16,
              marginTop: 12,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <div>
              <div style={{ fontWeight: "bold" }}>{t.title}</div>
              <div style={{ opacity: 0.8 }}>Reward: Rs. {t.reward}</div>
            </div>
            <button
              onClick={() => complete(t.id)}
              disabled={isDone}
              style={{
                padding: "8px 14px",
                borderRadius: 10,
                border: "none",
                background: isDone ? "#2e7d32" : "#fff",
                color: isDone ? "#fff" : "#000",
              }}
            >
              {isDone ? "Done ✓" : "Start"}
            </button>
          </div>
        );
      })}
    </main>
  );
}
