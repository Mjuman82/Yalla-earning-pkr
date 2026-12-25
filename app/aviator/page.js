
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
  const [flight, setFlight] = useState(0);

  const timer = useRef(null);
  const current = useRef(1);
  const crash = useRef(2);
  const active = useRef(false);
  const betRef = useRef(100);

  useEffect(() => {
    return () => clearInterval(timer.current);
  }, []);

  const amount = Number(bet);

  // Flight graph coordinates
  const x = 35 + Math.min((multiplier - 1) * 72, 510);
  const y = 260 - Math.min(
    Math.pow(multiplier - 1, 1.55) * 17,
    225
  );

  const graphPath = `M 35 260 C ${x * 0.28} 260, ${x * 0.65} ${y + 35}, ${x} ${y}`;

  const fillPath = `${graphPath} L ${x} 290 L 35 290 Z`;

  function startGame() {
    if (
      running ||
      !Number.isFinite(amount) ||
      amount < 1 ||
      amount > balance
    ) return;

    betRef.current = amount;

    setBalance(b => b - amount);
    setRunning(true);
    setMultiplier(1);
    setFlight(0);
    setWin(0);
    setResult("");
    setMessage("PLANE IS FLYING");

    current.current = 1;
    active.current = true;

    crash.current = Number(
      (1.15 + Math.random() * 7).toFixed(2)
    );

    timer.current = setInterval(() => {
      current.current += 0.012 + current.current * 0.002;

      const value = current.current;

      if (value >= crash.current) {
        clearInterval(timer.current);
        active.current = false;

        setMultiplier(crash.current);
        setRunning(false);
        setMessage("FLEW AWAY!");
        setResult("CRASH");

        setHistory(h => [
          { value: crash.current, win: false },
          ...h
        ].slice(0, 12));

      } else {
        setMultiplier(Number(value.toFixed(2)));
        setFlight(f => f + 1);
      }
    }, 50);
  }

  function cashOut() {
    if (!active.current) return;

    active.current = false;
    clearInterval(timer.current);

    const finalMultiplier = current.current;
    const winnings = Math.floor(
      betRef.current * finalMultiplier
    );

    setBalance(b => b + winnings);
    setWin(winnings);
    setRunning(false);
    setMessage("CASH OUT SUCCESSFUL!");
    setResult("WIN");

    setHistory(h => [
      { value: finalMultiplier, win: true },
      ...h
    ].slice(0, 12));
  }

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
          display:flex;
          align-items:center;
          justify-content:space-between;
          padding:12px 3px 17px;
          border-bottom:1px solid #292d39;
        }

        .logo {
          color:#ff3549;
          font-size:25px;
          font-weight:900;
          letter-spacing:2px;
        }

        .back {
          color:#b8bdc9;
          text-decoration:none;
          font-size:14px;
        }

        .balance-card {
          margin:16px 0;
          padding:17px;
          background:#191c27;
          border:1px solid #34394a;
          border-radius:13px;
          text-align:center;
        }

        .balance-card small {
          color:#a9afbf;
          letter-spacing:1px;
        }

        .balance-card h1 {
          color:#ffca60;
          font-size:34px;
          margin:10px 0 0;
        }

        .game {
          position:relative;
          width:100%;
          height:340px;
          overflow:hidden;
          border:1px solid #353b4b;
          border-radius:15px;
          background:
            radial-gradient(ellipse at 25% 100%,#202536,#10131d 65%);
        }

        .game svg {
          width:100%;
          height:100%;
          display:block;
        }

        .multiplier {
          position:absolute;
          top:31%;
          left:0;
          width:100%;
          text-align:center;
          font-size:clamp(50px,13vw,78px);
          font-weight:900;
          letter-spacing:-3px;
          color:white;
          text-shadow:0 0 25px #ff304c66;
          pointer-events:none;
        }

        .status {
          position:absolute;
          top:17px;
          left:0;
          width:100%;
          text-align:center;
          font-size:12px;
          letter-spacing:2px;
          color:#b8bdc9;
          z-index:3;
        }

        .plane {
          transform-origin:center;
          filter:drop-shadow(0 0 8px #ff304c);
        }

        .crashed {
          animation: crashFlash .35s ease-in-out 2;
        }

        @keyframes crashFlash {
          0%,100% { background-color:#10131d; }
          50% { background-color:#631722; }
        }

        .panel {
          background:#191c27;
          border:1px solid #34394a;
          border-radius:14px;
          padding:16px;
          margin-top:15px;
        }

        .panel label {
          color:#b7bdcb;
          font-size:13px;
        }

        .bet-input {
          width:100%;
          background:#0d1018;
          border:1px solid #454b5e;
          border-radius:9px;
          color:white;
          font-size:20px;
          padding:15px;
          margin-top:10px;
          outline:none;
        }

        .quick {
          display:flex;
          gap:8px;
          margin-top:11px;
        }

        .quick button {
          flex:1;
          background:#2a2e3b;
          color:white;
          border:1px solid #414656;
          padding:11px 2px;
          border-radius:8px;
          font-size:13px;
        }

        .action {
          width:100%;
          border:0;
          border-radius:10px;
          padding:18px;
          margin-top:14px;
          color:white;
          font-size:17px;
          font-weight:bold;
        }

        .start {
          background:linear-gradient(120deg,#ff4b55,#bd172c);
        }

        .cash {
          background:linear-gradient(120deg,#19bd82,#08794e);
        }

        button:disabled {
          opacity:.4;
        }

        .history-items {
          display:flex;
          flex-wrap:wrap;
          gap:8px;
        }

        .history-chip {
          background:#292e3c;
          border-radius:20px;
          padding:9px 13px;
          font-size:13px;
          font-weight:bold;
        }

        .win { color:#32df9a; }
        .loss { color:#ff6874; }

        .notice {
          color:#858c9d;
          text-align:center;
          font-size:11px;
          line-height:1.6;
          padding:20px 5px;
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

        <svg viewBox="0 0 600 300"
          preserveAspectRatio="none">

          <defs>
            <linearGradient id="redArea"
              x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ff304b"
                stopOpacity=".35"/>
              <stop offset="100%" stopColor="#ff304b"
                stopOpacity="0"/>
            </linearGradient>

            <filter id="glow">
              <feGaussianBlur stdDeviation="5"/>
            </filter>
          </defs>

          {/* Grid */}
          {Array.from({length:9},(_,i)=>(
            <line key={"v"+i}
              x1={i*75} y1="0"
              x2={i*75} y2="300"
              stroke="#ffffff0b"
              strokeWidth="1"/>
          ))}

          {Array.from({length:6},(_,i)=>(
            <line key={"h"+i}
              x1="0" y1={i*60}
              x2="600" y2={i*60}
              stroke="#ffffff0b"
              strokeWidth="1"/>
          ))}

          {/* Graph glow */}
          <path d={graphPath}
            fill="none"
            stroke="#ff304b"
            strokeWidth="12"
            opacity=".25"
            filter="url(#glow)"/>

          {/* Graph fill */}
          <path d={fillPath}
            fill="url(#redArea)"/>

          {/* Main flight trail */}
          <path d={graphPath}
            fill="none"
            stroke="#ff354b"
            strokeWidth="4"
            strokeLinecap="round"/>

          {/* Plane */}
          {running && (
            <g className="plane"
              transform={`translate(${Math.min(x,550)},${Math.max(y,35)}) rotate(-18)`}>

              {/* Smoke trail */}
              <path d="M -12 0 L -85 0"
                stroke="#ff5362"
                strokeWidth="3"
                strokeLinecap="round"
                strokeDasharray="5 7"
                opacity=".8"/>

              {/* Original red aircraft silhouette */}
              <path d="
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
                L 7 -3
                Z"
                fill="#ff354b"
                stroke="#ff8992"
                strokeWidth="1"
                strokeLinejoin="round"/>
            </g>
          )}

          {!running && result === "CRASH" && (
            <text x="300" y="155"
              fill="#ff4355"
              fontSize="27"
              textAnchor="middle"
              fontWeight="bold">
              FLEW AWAY!
            </text>
          )}

        </svg>

        <div className="multiplier">
          {multiplier.toFixed(2)}x
        </div>

      </div>

      <div className="panel"
        style={{
          display:"flex",
          justifyContent:"space-between",
          alignItems:"center"
        }}>
        <span style={{color:"#aeb5c5"}}>
          ROUND STATUS
        </span>

        <b style={{
          color:running ? "#27df9a" : "#ff5969"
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
          onChange={e=>setBet(e.target.value)}
        />

        <div className="quick">
          {[100,200,500,1000].map(n=>(
            <button key={n}
              disabled={running}
              onClick={()=>setBet(String(n))}>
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
          textAlign:"center",
          color:"#b9c1d0",
          fontSize:13,
          marginTop:17
        }}>
          {message}
        </p>

        {win > 0 && (
          <p style={{
            textAlign:"center",
            color:"#30df99",
            fontWeight:"bold"
          }}>
            +{win.toLocaleString()} VIRTUAL COINS
          </p>
        )}
      </div>

      <div className="panel">
        <h3 style={{marginTop:0}}>
          RECENT ROUNDS
        </h3>

        <div className="history-items">
          {history.length === 0
            ? <span style={{color:"#858c9d"}}>
                No rounds played yet
              </span>
            : history.map((h,i)=>(
                <span key={i}
                  className={`history-chip ${h.win ? "win" : "loss"}`}>
                  {h.value.toFixed(2)}x
                </span>
              ))
          }
        </div>
      </div>

      <div className="notice">
        YALLA AVIATOR DEMO GAME
        <br/>
        Virtual coins only. No real money betting,
        withdrawal or cash conversion.
      </div>

    </main>
  );
}
