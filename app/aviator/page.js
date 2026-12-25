
"use client";

import { useEffect, useRef, useState } from "react";

export default function Aviator() {
  const [balance, setBalance] = useState(10000);
  const [bet, setBet] = useState("100");
  const [multiplier, setMultiplier] = useState(1);
  const [running, setRunning] = useState(false);
  const [message, setMessage] = useState("WAITING FOR NEXT ROUND");
  const [history, setHistory] = useState([]);
  const [result, setResult] = useState("");
  const [win, setWin] = useState(0);
  const [elapsed, setElapsed] = useState(0);

  const frame = useRef(null);
  const startTime = useRef(0);
  const current = useRef(1);
  const crash = useRef(2);
  const active = useRef(false);
  const betRef = useRef(100);
  const balanceRef = useRef(10000);
  const lastUpdate = useRef(0);

  useEffect(() => {
    return () => {
      if (frame.current) {
        cancelAnimationFrame(frame.current);
      }
    };
  }, []);

  const amount = Number(bet);

  function stopAnimation() {
    if (frame.current) {
      cancelAnimationFrame(frame.current);
      frame.current = null;
    }
  }

  function addHistory(value, won) {
    setHistory(h => [
      { value, win: won },
      ...h
    ].slice(0, 15));
  }

  function startGame() {
    if (
      active.current ||
      !Number.isFinite(amount) ||
      amount < 1 ||
      amount > balanceRef.current
    ) return;

    betRef.current = amount;

    balanceRef.current -= amount;
    setBalance(balanceRef.current);

    setRunning(true);
    setMultiplier(1);
    setElapsed(0);
    setWin(0);
    setResult("");
    setMessage("PLANE IS FLYING");

    current.current = 1;
    active.current = true;

    // Demo crash point
    crash.current = Number(
      (1.10 + Math.random() * 9).toFixed(2)
    );

    startTime.current = performance.now();
    lastUpdate.current = 0;

    function animate(now) {
      if (!active.current) return;

      const seconds = (now - startTime.current) / 1000;

      // Smooth exponential multiplier
      const value = Math.exp(seconds * 0.22);

      if (value >= crash.current) {
        current.current = crash.current;

        setMultiplier(crash.current);
        setElapsed(seconds);

        active.current = false;
        frame.current = null;

        setRunning(false);
        setResult("CRASH");
        setMessage("FLEW AWAY!");

        addHistory(crash.current, false);
        return;
      }

      current.current = value;

      // Update visual state smoothly
      if (now - lastUpdate.current >= 16) {
        setMultiplier(Number(value.toFixed(2)));
        setElapsed(seconds);
        lastUpdate.current = now;
      }

      frame.current = requestAnimationFrame(animate);
    }

    frame.current = requestAnimationFrame(animate);
  }

  function cashOut() {
    if (!active.current) return;

    const finalMultiplier = current.current;

    // Prevent cashout after crash
    if (finalMultiplier >= crash.current) return;

    active.current = false;
    stopAnimation();

    const winnings = Math.floor(
      betRef.current * finalMultiplier
    );

    balanceRef.current += winnings;
    setBalance(balanceRef.current);

    setMultiplier(Number(finalMultiplier.toFixed(2)));
    setWin(winnings);
    setRunning(false);
    setResult("WIN");
    setMessage("CASH OUT SUCCESSFUL!");

    addHistory(finalMultiplier, true);
  }

  // Graph coordinates
  const x = 45 + Math.min(
    (elapsed / (elapsed + 5)) * 510,
    510
  );

  const y = 260 - Math.min(
    Math.log(multiplier) * 95,
    220
  );

  const graphPath = `
    M 45 260
    C ${45 + (x - 45) * 0.25} 260,
      ${45 + (x - 45) * 0.70} ${y + 35},
      ${x} ${y}
  `;

  const fillPath = `
    ${graphPath}
    L ${x} 290
    L 45 290 Z
  `;

  return (
    <main className="aviator">

      <style>{`
        * {
          box-sizing: border-box;
        }

        .aviator {
          min-height: 100vh;
          background: #080a10;
          color: white;
          padding: 14px;
          font-family: Arial, sans-serif;
        }

        .topbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 12px 3px 17px;
          border-bottom: 1px solid #292d39;
        }

        .logo {
          color: #ff3549;
          font-size: 25px;
          font-weight: 900;
          letter-spacing: 2px;
        }

        .back {
          color: #b8bdc9;
          text-decoration: none;
          font-size: 14px;
        }

        .balance-card {
          margin: 16px 0;
          padding: 17px;
          background: #191c27;
          border: 1px solid #34394a;
          border-radius: 15px;
          text-align: center;
        }

        .balance-card small {
          color: #a9afbf;
          letter-spacing: 1px;
        }

        .balance-card h1 {
          color: #ffca60;
          font-size: 36px;
          margin: 10px 0 0;
        }

        .game {
          position: relative;
          width: 100%;
          height: 420px;
          overflow: hidden;
          border: 1px solid #353b4b;
          border-radius: 17px;
          background:
            radial-gradient(
              ellipse at 35% 100%,
              #24283a,
              #10131d 75%
            );
        }

        .game svg {
          width: 100%;
          height: 100%;
          display: block;
        }

        .multiplier {
          position: absolute;
          top: 38%;
          left: 0;
          width: 100%;
          text-align: center;
          font-size: clamp(48px, 13vw, 82px);
          font-weight: 900;
          letter-spacing: -3px;
          color: white;
          text-shadow: 0 0 30px #ff304c88;
          pointer-events: none;
          z-index: 3;
        }

        .status {
          position: absolute;
          top: 20px;
          left: 0;
          width: 100%;
          text-align: center;
          font-size: 13px;
          letter-spacing: 3px;
          color: #b8bdc9;
          z-index: 3;
        }

        .plane {
          filter: drop-shadow(0 0 12px #ff304c);
        }

        .plane-icon {
          animation: planeFloat .4s ease-in-out infinite alternate;
        }

        @keyframes planeFloat {
          from {
            transform: translateY(-2px);
          }
          to {
            transform: translateY(2px);
          }
        }

        .crashed {
          animation: crashFlash .35s ease-in-out 3;
        }

        @keyframes crashFlash {
          0%,100% { filter: brightness(1); }
          50% { filter: brightness(1.8); }
        }

        .panel {
          background: #191c27;
          border: 1px solid #34394a;
          border-radius: 15px;
          padding: 17px;
          margin-top: 15px;
        }

        .panel label {
          color: #b7bdcb;
          font-size: 13px;
        }

        .bet-input {
          width: 100%;
          background: #0d1018;
          border: 1px solid #454b5e;
          border-radius: 10px;
          color: white;
          font-size: 21px;
          padding: 16px;
          margin-top: 12px;
          outline: none;
        }

        .bet-input:focus {
          border-color: #ff465a;
        }

        .quick {
          display: flex;
          gap: 8px;
          margin-top: 12px;
        }

        .quick button {
          flex: 1;
          background: #292e3d;
          color: white;
          border: 1px solid #414656;
          padding: 13px 2px;
          border-radius: 9px;
          font-size: 14px;
          cursor: pointer;
        }

        .quick button:active {
          background: #454b5e;
        }

        .action {
          width: 100%;
          border: 0;
          border-radius: 12px;
          padding: 19px;
          margin-top: 15px;
          color: white;
          font-size: 18px;
          font-weight: bold;
          cursor: pointer;
        }

        .start {
          background: linear-gradient(
            120deg,
            #ff4b55,
            #bd172c
          );
          box-shadow: 0 5px 20px #ff354922;
        }

        .cash {
          background: linear-gradient(
            120deg,
            #19bd82,
            #08794e
          );
          box-shadow: 0 5px 20px #19bd8233;
        }

        button:disabled {
          opacity: .4;
          cursor: not-allowed;
        }

        .history-items {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }

        .history-chip {
          background: #292e3c;
          border-radius: 20px;
          padding: 9px 13px;
          font-size: 13px;
          font-weight: bold;
        }

        .win {
          color: #32df9a;
        }

        .loss {
          color: #ff6874;
        }

        .notice {
          color: #858c9d;
          text-align: center;
          font-size: 11px;
          line-height: 1.7;
          padding: 20px 5px;
        }

        @media(max-width: 400px) {
          .game {
            height: 360px;
          }

          .logo {
            font-size: 21px;
          }
        }
      `}</style>

      <div className="topbar">
        <a className="back" href="/dashboard">
          ← Dashboard
        </a>

        <div className="logo">✈ AVIATOR</div>
      </div>

      <div className="balance-card">
        <small>YOUR VIRTUAL COIN BALANCE</small>
        <h1>🪙 {balance.toLocaleString()}</h1>
      </div>

      <div className={`game ${result === "CRASH" ? "crashed" : ""}`}>

        <div className="status">
          {running ? "● LIVE FLIGHT" : "● " + message}
        </div>

        <svg viewBox="0 0 600 300" preserveAspectRatio="none">

          <defs>
            <linearGradient id="redArea"
              x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ff304b"
                stopOpacity=".42" />
              <stop offset="100%" stopColor="#ff304b"
                stopOpacity="0" />
            </linearGradient>

            <filter id="glow">
              <feGaussianBlur stdDeviation="5" />
            </filter>
          </defs>

          {Array.from({ length: 9 }, (_, i) => (
            <line key={"v" + i}
              x1={i * 75} y1="0"
              x2={i * 75} y2="300"
              stroke="#ffffff10"
              strokeWidth="1" />
          ))}

          {Array.from({ length: 6 }, (_, i) => (
            <line key={"h" + i}
              x1="0" y1={i * 60}
              x2="600" y2={i * 60}
              stroke="#ffffff10"
              strokeWidth="1" />
          ))}

          <path d={graphPath}
            fill="none"
            stroke="#ff304b"
            strokeWidth="13"
            opacity=".3"
            filter="url(#glow)" />

          <path d={fillPath}
            fill="url(#redArea)" />

          <path d={graphPath}
            fill="none"
            stroke="#ff354b"
            strokeWidth="5"
            strokeLinecap="round" />

          {running && (
            <g
              className="plane"
              transform={`translate(${Math.min(x, 565)},${Math.max(y, 30)}) rotate(-18)`}>

              <path
                d="M -15 0 L -85 0"
                stroke="#ff5362"
                strokeWidth="3"
                strokeDasharray="5 8"
                strokeLinecap="round"
              />

              <g className="plane-icon">
                <path
                  d="
                    M 0 -3
                    L 34 -1
                    L 42 2
                    L 34 5
                    L 7 5
                    L -4 17
                    L -11 17
                    L -7 5
                    L -25 7
                    L -32 13
                    L -37 12
                    L -32 3
                    L -37 -6
                    L -32 -7
                    L -25 -2
                    L -7 -1
                    L -11 -13
                    L -4 -13
                    L 7 -3 Z"
                  fill="#ff354b"
                  stroke="#ff9aa3"
                  strokeWidth="1.2"
                  strokeLinejoin="round"
                />
              </g>
            </g>
          )}

          {!running && result === "CRASH" && (
            <text
              x="300"
              y="155"
              fill="#ff4355"
              fontSize="28"
              textAnchor="middle"
              fontWeight="bold">
              FLEW AWAY!
            </text>
          )}

          {!running && result === "WIN" && (
            <text
              x="300"
              y="155"
              fill="#32df9a"
              fontSize="25"
              textAnchor="middle"
              fontWeight="bold">
              CASHED OUT!
            </text>
          )}

        </svg>

        <div className="multiplier">
          {multiplier.toFixed(2)}x
        </div>

      </div>

      <div className="panel"
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center"
        }}>

        <span style={{ color: "#aeb5c5" }}>
          ROUND STATUS
        </span>

        <b style={{
          color: running ? "#27df9a" : "#ff5969"
        }}>
          {running ? "● LIVE" : "● STOPPED"}
        </b>

      </div>

      <div className="panel">

        <label>BET AMOUNT (VIRTUAL COINS)</label>

        <input
          className="bet-input"
          type="number"
          min="1"
          value={bet}
          disabled={running}
          onChange={e => setBet(e.target.value)}
        />

        <div className="quick">
          {[100, 200, 500, 1000].map(n => (
            <button
              key={n}
              disabled={running}
              onClick={() => setBet(String(n))}>
              {n}
            </button>
          ))}
        </div>

        <button
          className="action start"
          onClick={startGame}
          disabled={
            running ||
            !Number.isFinite(amount) ||
            amount < 1 ||
            amount > balance
          }>
          ✈ BET & START
        </button>

        <button
          className="action cash"
          onClick={cashOut}
          disabled={!running}>
          CASH OUT
        </button>

        <p style={{
          textAlign: "center",
          color: "#b9c1d0",
          fontSize: 13,
          marginTop: 17
        }}>
          {message}
        </p>

        {win > 0 && (
          <p style={{
            textAlign: "center",
            color: "#30df99",
            fontWeight: "bold"
          }}>
            +{win.toLocaleString()} VIRTUAL COINS
          </p>
        )}

      </div>

      <div className="panel">

        <h3 style={{ marginTop: 0 }}>
          RECENT ROUNDS
        </h3>

        <div className="history-items">
          {history.length === 0
            ? (
              <span style={{ color: "#858c9d" }}>
                No rounds played yet
              </span>
            )
            : history.map((h, i) => (
              <span
                key={i}
                className={`history-chip ${h.win ? "win" : "loss"}`}>
                {h.value.toFixed(2)}x
              </span>
            ))
          }
        </div>

      </div>

      <div className="notice">
        YALLA AVIATOR DEMO GAME
        <br />
        Virtual coins only. No real money betting,
        withdrawal or cash conversion.
      </div>

    </main>
  );
}
