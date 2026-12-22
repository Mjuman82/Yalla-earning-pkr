"use client";

import { useEffect, useRef, useState } from "react";

export default function Aviator() {
  const [multiplier, setMultiplier] = useState(1);
  const [running, setRunning] = useState(false);
  const [message, setMessage] = useState("Ready to fly!");
  const timer = useRef(null);

  function startGame() {
    if (running) return;

    setMultiplier(1);
    setRunning(true);
    setMessage("Plane is flying!");

    let value = 1;

    timer.current = setInterval(() => {
      value += 0.03;
      setMultiplier(Number(value.toFixed(2)));

      if (value >= 10) {
        clearInterval(timer.current);
        timer.current = null;
        setRunning(false);
        setMessage("Flight completed!");
      }
    }, 100);
  }

  function resetGame() {
    if (timer.current) {
      clearInterval(timer.current);
      timer.current = null;
    }

    setRunning(false);
    setMultiplier(1);
    setMessage("Ready to fly!");
  }

  useEffect(() => {
    return () => {
      if (timer.current) {
        clearInterval(timer.current);
      }
    };
  }, []);

  return (
    <main style={{
      minHeight: "100vh",
      background: "#101820",
      color: "white",
      padding: 20,
      fontFamily: "Arial, sans-serif"
    }}>

      <h1 style={{
        textAlign: "center",
        color: "#ff4444",
        fontSize: 32
      }}>
        ✈️ AVIATOR
      </h1>

      <div style={{
        background: "#263238",
        padding: 18,
        borderRadius: 15,
        textAlign: "center",
        marginTop: 20
      }}>
        <div style={{ color: "#aaa" }}>
          DEMO FLIGHT
        </div>

        <h2 style={{
          fontSize: 42,
          margin: 10,
          color: "#ff4444"
        }}>
          {multiplier.toFixed(2)}x
        </h2>
      </div>

      <div style={{
        height: 300,
        background: "linear-gradient(#152c42,#101820)",
        borderRadius: 18,
        marginTop: 20,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden"
      }}>

        <div style={{
          fontSize: 85,
          transform: running
            ? `translate(${Math.min(multiplier * 15, 120)}px,-${Math.min(multiplier * 8, 90)}px) rotate(-12deg)`
            : "none",
          transition: "transform 0.1s"
        }}>
          ✈️
        </div>

        <div style={{
          marginTop: 25,
          color: "#ddd",
          fontSize: 17
        }}>
          {message}
        </div>
      </div>

      <div style={{
        background: "#263238",
        padding: 20,
        borderRadius: 15,
        marginTop: 20,
        textAlign: "center"
      }}>

        <button
          onClick={startGame}
          disabled={running}
          style={{
            width: "100%",
            padding: 16,
            background: running ? "#777" : "#e53935",
            color: "white",
            border: "none",
            borderRadius: 10,
            fontSize: 19,
            fontWeight: "bold"
          }}
        >
          {running ? "FLIGHT RUNNING..." : "START FLIGHT"}
        </button>

        <button
          onClick={resetGame}
          style={{
            width: "100%",
            padding: 14,
            marginTop: 12,
            background: "#37474f",
            color: "white",
            border: "none",
            borderRadius: 10,
            fontSize: 16
          }}
        >
          RESET
        </button>

      </div>

      <a href="/dashboard" style={{
        display: "block",
        textAlign: "center",
        color: "white",
        marginTop: 30,
        textDecoration: "none",
        fontSize: 16
      }}>
        ← Back to Dashboard
      </a>

    </main>
  );
}
