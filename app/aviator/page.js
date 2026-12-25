
"use client";

import { useEffect, useRef, useState } from "react";

const START_BALANCE = 10000;
const BETTING_TIME = 8;

export default function Aviator() {
  const [balance, setBalance] = useState(START_BALANCE);
  const [bet, setBet] = useState("100");
  const [activeBet, setActiveBet] = useState(0);
  const [multiplier, setMultiplier] = useState(1);
  const [countdown, setCountdown] = useState(BETTING_TIME);
  const [phase, setPhase] = useState("betting");
  const [history, setHistory] = useState([]);
  const [message, setMessage] = useState("Place your bet!");
  const [lastWin, setLastWin] = useState(0);

  const phaseRef = useRef("betting");
  const activeBetRef = useRef(0);
  const cashedOutRef = useRef(false);
  const outcomeRef = useRef("CRASHED");
  const crashAtRef = useRef(2);
  const flightStartRef = useRef(0);
  const bettingEndRef = useRef(Date.now() + BETTING_TIME * 1000);
  const roundIdRef = useRef(1);

  const [sound, setSound] = useState(false);

  function changePhase(next) {
    phaseRef.current = next;
    setPhase(next);
  }

  // Main game engine
  useEffect(() => {
    const timer = setInterval(() => {
      const now = Date.now();

      if (phaseRef.current === "betting") {
        const remaining = Math.max(
          0,
          Math.ceil((bettingEndRef.current - now) / 1000)
        );

        setCountdown(remaining);

        if (now >= bettingEndRef.current) {
          crashAtRef.current =
            1.1 + Math.pow(Math.random(), 1.65) * 8.9;

          flightStartRef.current = now;
          cashedOutRef.current = false;
          outcomeRef.current = "CRASHED";

          setMultiplier(1);
          setLastWin(0);
          changePhase("flying");
          setMessage("FLIGHT STARTED");
        }
      }

      if (phaseRef.current === "flying") {
        const elapsed = now - flightStartRef.current;

        const currentMultiplier = Math.exp(elapsed * 0.00012);

        setMultiplier(currentMultiplier);

        if (currentMultiplier >= crashAtRef.current) {
          setMultiplier(crashAtRef.current);
          changePhase("crashed");

          if (activeBetRef.current > 0) {
            setMessage("YOU LOST THIS ROUND!");
          } else {
            setMessage("ROUND CRASHED!");
          }

          setHistory((previous) => [
            {
              id: roundIdRef.current++,
              value: crashAtRef.current.toFixed(2),
              result: outcomeRef.current,
            },
            ...previous,
          ].slice(0, 12));

          activeBetRef.current = 0;
          setActiveBet(0);
        }
      }
    }, 50);

    return () => clearInterval(timer);
  }, []);

  // Start next round after crash
  useEffect(() => {
    if (phase !== "crashed") return;

    const reset = setTimeout(() => {
      setMultiplier(1);
      setCountdown(BETTING_TIME);
      setMessage("Place your bet!");
      bettingEndRef.current = Date.now() + BETTING_TIME * 1000;
      cashedOutRef.current = false;
      outcomeRef.current = "CRASHED";
      changePhase("betting");
    }, 3000);

    return () => clearTimeout(reset);
  }, [phase]);

  function placeBet() {
    const amount = Number(bet);

    if (phaseRef.current !== "betting") {
      setMessage("Wait for the next round!");
      return;
    }

    if (activeBetRef.current > 0) {
      setMessage("Bet already placed!");
      return;
    }

    if (!Number.isFinite(amount) || amount <= 0) {
      setMessage("Enter a valid bet!");
      return;
    }

    if (amount > balance) {
      setMessage("Insufficient balance!");
      return;
    }

    setBalance((previous) => previous - amount);
    activeBetRef.current = amount;
    setActiveBet(amount);
    setMessage("BET PLACED SUCCESSFULLY!");
  }

  function cashOut() {
    if (
      phaseRef.current !== "flying" ||
      activeBetRef.current <= 0 ||
      cashedOutRef.current
    ) {
      return;
    }

    const amount = activeBetRef.current;
    const payout = Math.floor(amount * multiplier);

    cashedOutRef.current = true;
    outcomeRef.current = "CASHED OUT";

    activeBetRef.current = 0;
    setActiveBet(0);

    setBalance((previous) => previous + payout);
    setLastWin(payout);

    setMessage(`CASHED OUT AT ${multiplier.toFixed(2)}x`);
  }

  // Graph and plane movement
  const progress = Math.min(
    1,
    Math.max(0, Math.log(multiplier) / Math.log(10))
  );

  const planeX = 100 + progress * 760;
  const planeY = 495 - progress * 390;

  const lineEndX = planeX;
  const lineEndY = planeY + 25;

  const graphPath = `
    M 75 520
    C 180 520, 210 470, 290 445
    S 390 380, 480 350
    S 620 260, ${lineEndX} ${lineEndY}
  `;

  const isBetting = phase === "betting";
  const isFlying = phase === "flying";
  const hasBet = activeBet > 0;

  return (
    <main className="aviator-page">

      <style jsx global>{`
        * {
          box-sizing: border-box;
        }

        body {
          margin: 0;
          background: #07090e;
          color: white;
          font-family: Arial, Helvetica, sans-serif;
        }

        .aviator-page {
          width: 100%;
          min-height: 100vh;
          background:
            radial-gradient(ellipse at 50% 20%, #171421 0%, #08090e 65%);
          padding: 12px;
          overflow: hidden;
        }

        .aviator-container {
          max-width: 1100px;
          width: 100%;
          margin: auto;
        }

        .topbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 12px 5px 20px;
          border-bottom: 1px solid #282936;
        }

        .back-link {
          color: #c4c5d0;
          text-decoration: none;
          font-size: 15px;
        }

        .logo {
          color: #f52d52;
          font-size: 28px;
          font-weight: 900;
          letter-spacing: 3px;
          font-style: italic;
        }

        .balance-card {
          margin-top: 18px;
          padding: 20px 12px;
          border-radius: 20px;
          text-align: center;
          background: linear-gradient(135deg, #1d2030, #121521);
          border: 1px solid #383b4b;
          box-shadow: 0 8px 35px #0007;
        }

        .balance-title {
          color: #aaaebe;
          font-size: 13px;
          letter-spacing: 3px;
        }

        .balance-value {
          color: #ffca65;
          font-size: clamp(30px, 7vw, 54px);
          font-weight: 900;
          margin-top: 9px;
          text-shadow: 0 0 20px #ffb52d35;
        }

        .coin {
          font-size: 35px;
          vertical-align: middle;
          margin-right: 8px;
        }

        .game-stage {
          position: relative;
          width: 100%;
          height: clamp(390px, 65vh, 650px);
          margin-top: 18px;
          border-radius: 23px;
          overflow: hidden;
          border: 1px solid #343647;
          background:
            radial-gradient(ellipse at 48% 70%, #251523 0%, transparent 50%),
            linear-gradient(145deg, #171a28, #0c0e17 75%);
          box-shadow:
            inset 0 0 55px #0008,
            0 10px 35px #0008;
        }

        .grid-bg {
          position: absolute;
          inset: 0;
          background-image:
            linear-gradient(#ffffff0b 1px, transparent 1px),
            linear-gradient(90deg, #ffffff0b 1px, transparent 1px);
          background-size: 16.66% 20%;
        }

        .stage-top {
          position: absolute;
          top: 22px;
          left: 0;
          right: 0;
          text-align: center;
          z-index: 4;
          color: #b7b8c7;
          font-size: 14px;
          letter-spacing: 5px;
        }

        .live-dot {
          color: #20e4a0;
          font-size: 17px;
        }

        .multiplier {
          position: absolute;
          z-index: 5;
          top: 43%;
          left: 50%;
          transform: translate(-50%, -50%);
          font-size: clamp(58px, 12vw, 105px);
          font-weight: 900;
          white-space: nowrap;
          color: white;
          text-shadow:
            0 0 15px #ff315b,
            0 0 45px #ff174c75;
          pointer-events: none;
        }

        .multiplier.crash {
          color: #ff3155;
          animation: crashPulse .4s infinite alternate;
        }

        @keyframes crashPulse {
          from { opacity: .5; transform: translate(-50%, -50%) scale(.95); }
          to { opacity: 1; transform: translate(-50%, -50%) scale(1.06); }
        }

        .flight-svg {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          overflow: visible;
        }

        .flight-line {
          fill: none;
          stroke: #ff3155;
          stroke-width: 8;
          stroke-linecap: round;
          filter: drop-shadow(0 0 9px #ff174c);
        }

        .plane-group {
          filter: drop-shadow(0 0 12px #ff174c);
        }

        .plane-body {
          fill: #ff3155;
          stroke: #ff8298;
          stroke-width: 1.5;
        }

        .plane-window {
          fill: #fff;
        }

        .plane-trail {
          fill: none;
          stroke: #ff3155;
          stroke-width: 5;
          stroke-dasharray: 13 12;
          stroke-linecap: round;
          opacity: .8;
        }

        .status-card {
          margin-top: 16px;
          padding: 19px;
          border-radius: 18px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          background: #1b1e2b;
          border: 1px solid #333747;
        }

        .status-label {
          color: #b5b7c5;
          font-size: 17px;
        }

        .status-value {
          font-size: 19px;
          font-weight: 900;
        }

        .green { color: #22e3a0; }
        .red { color: #ff4565; }
        .yellow { color: #ffca65; }

        .control-card {
          margin-top: 16px;
          padding: 20px;
          border-radius: 20px;
          background: linear-gradient(135deg, #1c1f2c, #141722);
          border: 1px solid #343747;
        }

        .input-label {
          color: #b6b8c6;
          font-size: 14px;
          margin-bottom: 12px;
          display: block;
        }

        .bet-input {
          width: 100%;
          height: 64px;
          border: 1px solid #45495b;
          border-radius: 15px;
          background: #0c0f18;
          color: white;
          padding: 15px;
          font-size: 26px;
          outline: none;
        }

        .bet-input:focus {
          border-color: #ff3155;
        }

        .quick-bets {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 9px;
          margin-top: 13px;
        }

        .quick-bet {
          background: #292d3d;
          color: white;
          border: 1px solid #45495b;
          border-radius: 10px;
          padding: 12px 3px;
          font-weight: bold;
          font-size: 14px;
          cursor: pointer;
        }

        .quick-bet:active {
          background: #42475a;
        }

        .main-button {
          width: 100%;
          height: 70px;
          border: none;
          border-radius: 15px;
          margin-top: 17px;
          color: white;
          font-size: 23px;
          font-weight: 900;
          letter-spacing: 1px;
          cursor: pointer;
          transition: .15s;
          box-shadow: 0 7px 20px #0005;
        }

        .bet-button {
          background: linear-gradient(180deg, #27d99b, #079c70);
        }

        .cash-button {
          background: linear-gradient(180deg, #ffd75e, #ff9d23);
          color: #211300;
        }

        .main-button:disabled {
          opacity: .4;
          cursor: not-allowed;
        }

        .message {
          margin-top: 16px;
          text-align: center;
          color: #d5d6df;
          font-weight: bold;
          min-height: 22px;
          font-size: 14px;
        }

        .win-card {
          text-align: center;
          margin-top: 14px;
          padding: 15px;
          background: #102b26;
          border: 1px solid #1b8061;
          border-radius: 14px;
          color: #42edb2;
          font-size: 18px;
          font-weight: 900;
        }

        .history-card {
          margin-top: 17px;
          padding: 20px;
          background: #191c28;
          border: 1px solid #343747;
          border-radius: 18px;
        }

        .history-title {
          font-size: 17px;
          font-weight: 900;
          margin-bottom: 17px;
          color: #e5e6ee;
        }

        .history-list {
          display: flex;
          flex-wrap: wrap;
          gap: 9px;
        }

        .history-item {
          background: #2a2d3b;
          border: 1px solid #414456;
          padding: 10px 14px;
          border-radius: 30px;
          font-weight: bold;
          font-size: 14px;
        }

        .history-item.low { color: #ff647c; }
        .history-item.high { color: #36e5ad; }

        .countdown {
          font-size: 26px;
          font-weight: 900;
          color: #ffcf70;
        }

        .footer-note {
          text-align: center;
          color: #6d7180;
          font-size: 12px;
          padding: 22px 5px;
        }

        @media (min-width: 800px) {
          .aviator-page { padding: 18px; }
          .game-stage { height: 590px; }
          .control-card { padding: 25px; }
        }

        @media (max-width: 480px) {
          .aviator-page { padding: 8px; }
          .logo { font-size: 23px; letter-spacing: 2px; }
          .game-stage {
            height: 60vh;
            min-height: 390px;
            max-height: 560px;
          }
          .balance-card { padding: 17px 8px; }
          .status-card { padding: 16px; }
          .control-card { padding: 16px; }
          .main-button { height: 65px; }
        }

        @media (prefers-reduced-motion: reduce) {
          .multiplier.crash { animation: none; }
        }
      `}</style>

      <div className="aviator-container">

        {/* HEADER */}
        <header className="topbar">
          <a href="/dashboard" className="back-link">
            ← Dashboard
          </a>

          <div className="logo">✈ AVIATOR</div>
        </header>

        {/* BALANCE */}
        <section className="balance-card">
          <div className="balance-title">
            YOUR VIRTUAL COIN BALANCE
          </div>

          <div className="balance-value">
            <span className="coin">🪙</span>
            {balance.toLocaleString("en-US")}
          </div>
        </section>

        {/* FLIGHT GAME */}
        <section className="game-stage">

          <div className="grid-bg"></div>

          <div className="stage-top">
            <span className="live-dot">●</span>
            {" "}
            {isFlying ? "LIVE FLIGHT" :
              isBetting ? "NEXT FLIGHT" : "FLIGHT CRASHED"}
          </div>

          <div className={`multiplier ${phase === "crashed" ? "crash" : ""}`}>
            {phase === "betting"
              ? "1.00x"
              : `${multiplier.toFixed(2)}x`}
          </div>

          <svg
            className="flight-svg"
            viewBox="0 0 1000 600"
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient id="flightFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ff3155" stopOpacity=".35" />
                <stop offset="100%" stopColor="#ff3155" stopOpacity="0" />
              </linearGradient>
            </defs>

            {isFlying && (
              <>
                <path
                  d={`${graphPath} L ${lineEndX} 600 L 75 600 Z`}
                  fill="url(#flightFill)"
                />

                <path
                  d={graphPath}
                  className="flight-line"
                />

                {/* BIG AIRPLANE */}
                <g
                  className="plane-group"
                  transform={`translate(${planeX},${planeY}) rotate(-27) scale(1.65)`}
                >
                  <path
                    className="plane-trail"
                    d="M -105 0 L -45 0"
                  />

                  <path
                    className="plane-body"
                    d="
                      M 52 0
                      L 16 -9
                      L -5 -38
                      L -19 -38
                      L -13 -9
                      L -48 -5
                      L -66 -20
                      L -78 -20
                      L -70 0
                      L -78 20
                      L -66 20
                      L -48 5
                      L -13 9
                      L -19 38
                      L -5 38
                      L 16 9
                      Z
                    "
                  />

                  <path
                    className="plane-window"
                    d="M 21 -3 L 36 0 L 21 3 Z"
                  />
                </g>
              </>
            )}

            {phase === "betting" && (
              <g opacity=".35">
                <path
                  d="M 75 520 Q 280 510 450 430"
                  fill="none"
                  stroke="#ff3155"
                  strokeWidth="4"
                  strokeDasharray="12 12"
                />
              </g>
            )}
          </svg>

          {phase === "betting" && (
            <div style={{
              position: "absolute",
              bottom: "25px",
              width: "100%",
              textAlign: "center",
              color: "#ffce70",
              fontSize: "17px",
              fontWeight: "bold"
            }}>
              STARTING IN {countdown}s
            </div>
          )}

          {phase === "crashed" && (
            <div style={{
              position: "absolute",
              bottom: "30px",
              width: "100%",
              textAlign: "center",
              color: "#ff4565",
              fontWeight: "900",
              fontSize: "23px"
            }}>
              FLEW AWAY!
            </div>
          )}

        </section>

        {/* ROUND STATUS */}
        <section className="status-card">
          <div className="status-label">ROUND STATUS</div>

          <div className={`status-value ${
            isFlying ? "green" :
            isBetting ? "yellow" : "red"
          }`}>
            {isFlying ? "● LIVE" :
              isBetting ? `● ${countdown}s` : "● CRASHED"}
          </div>
        </section>

        {/* BET CONTROL */}
        <section className="control-card">

          <label className="input-label">
            BET AMOUNT (VIRTUAL COINS)
          </label>

          <input
            className="bet-input"
            type="number"
            min="1"
            value={bet}
            disabled={!isBetting || hasBet}
            onChange={(e) => setBet(e.target.value)}
            placeholder="Enter bet amount"
          />

          <div className="quick-bets">
            {[100, 500, 1000, 5000].map((amount) => (
              <button
                key={amount}
                className="quick-bet"
                disabled={!isBetting || hasBet}
                onClick={() => setBet(String(amount))}
              >
                {amount.toLocaleString()}
              </button>
            ))}
          </div>

          {isBetting && (
            <button
              className="main-button bet-button"
              disabled={hasBet}
              onClick={placeBet}
            >
              {hasBet ? "BET PLACED ✓" : "PLACE BET"}
            </button>
          )}

          {isFlying && (
            <button
              className="main-button cash-button"
              disabled={!hasBet}
              onClick={cashOut}
            >
              {hasBet
                ? `CASH OUT ${(activeBet * multiplier).toFixed(0)}`
                : "FLIGHT IN PROGRESS"}
            </button>
          )}

          {phase === "crashed" && (
            <button className="main-button bet-button" disabled>
              NEXT ROUND...
            </button>
          )}

          <div className="message">{message}</div>

          {lastWin > 0 && (
            <div className="win-card">
              🏆 WINNINGS: {lastWin.toLocaleString()} COINS
            </div>
          )}

        </section>

        {/* ROUND HISTORY */}
        <section className="history-card">
          <div className="history-title">
            📊 RECENT FLIGHT HISTORY
          </div>

          <div className="history-list">
            {history.length === 0 ? (
              <span style={{ color: "#8d90a0" }}>
                Waiting for first round...
              </span>
            ) : (
              history.map((item) => (
                <div
                  key={item.id}
                  className={`history-item ${
                    Number(item.value) >= 2 ? "high" : "low"
                  }`}
                >
                  {item.value}x
                </div>
              ))
            )}
          </div>
        </section>

        <div className="footer-note">
          AVIATOR • VIRTUAL COINS ONLY • ENTERTAINMENT GAME
        </div>

      </div>
    </main>
  );
}
