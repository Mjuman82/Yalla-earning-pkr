"use client";

import { useEffect, useRef, useState } from "react";

const START_BALANCE = 10000;
const BETTING_TIME = 8;

const css = `
* { box-sizing: border-box; }
body { margin: 0; background: #07090e; color: white; font-family: Arial, Helvetica, sans-serif; }
.aviator-page { width: 100%; min-height: 100vh; padding: 12px; overflow: hidden; background: radial-gradient(ellipse at 50% 20%, #171421 0%, #08090e 65%); }
.aviator-container { max-width: 1100px; width: 100%; margin: auto; }
.topbar { display: flex; align-items: center; justify-content: space-between; padding: 12px 5px 20px; border-bottom: 1px solid #282936; }
.back-link { color: #c4c5d0; text-decoration: none; font-size: 15px; }
.logo { color: #f52d52; font-size: 26px; font-weight: 900; letter-spacing: 2px; font-style: italic; }
.card { margin-top: 16px; padding: 18px; border-radius: 18px; background: #1a1d2a; border: 1px solid #343747; }
.center { text-align: center; }
.label { color: #b6b8c6; font-size: 14px; letter-spacing: 2px; }
.balance-value { color: #ffca65; font-size: clamp(30px, 7vw, 54px); font-weight: 900; margin-top: 9px; }
.game-stage { position: relative; width: 100%; height: 60vh; min-height: 390px; max-height: 590px; margin-top: 18px; border-radius: 23px; overflow: hidden; border: 1px solid #343647; background: linear-gradient(145deg, #171a28, #0c0e17 75%); }
.grid-bg { position: absolute; inset: 0; background-image: linear-gradient(#ffffff0b 1px, transparent 1px), linear-gradient(90deg, #ffffff0b 1px, transparent 1px); background-size: 16.66% 20%; }
.stage-top { position: absolute; top: 22px; width: 100%; text-align: center; z-index: 4; color: #b7b8c7; font-size: 14px; letter-spacing: 5px; }
.multiplier { position: absolute; z-index: 5; top: 28%; left: 50%; transform: translate(-50%, -50%); font-size: clamp(58px, 12vw, 105px); font-weight: 900; white-space: nowrap; text-shadow: 0 0 15px #ff315b, 0 0 45px #ff174c75; }
.multiplier.crash { color: #ff3155; }
.flight-svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
.stage-bottom { position: absolute; bottom: 25px; width: 100%; text-align: center; color: #ffce70; font-size: 18px; font-weight: 900; }
.status-card { display: flex; justify-content: space-between; align-items: center; font-weight: 900; }
.green { color: #22e3a0; }
.red { color: #ff4565; }
.yellow { color: #ffca65; }
.bet-input { width: 100%; height: 64px; margin-top: 12px; border: 1px solid #45495b; border-radius: 15px; background: #0c0f18; color: white; padding: 15px; font-size: 26px; }
.quick-bets { display: grid; grid-template-columns: repeat(4, 1fr); gap: 9px; margin-top: 13px; }
.quick-bet { background: #292d3d; color: white; border: 1px solid #45495b; border-radius: 10px; padding: 12px 3px; font-weight: bold; }
.main-button { width: 100%; height: 65px; border: none; border-radius: 15px; margin-top: 17px; color: white; font-size: 22px; font-weight: 900; cursor: pointer; }
.bet-button { background: linear-gradient(180deg, #27d99b, #079c70); }
.cash-button { background: linear-gradient(180deg, #ffd75e, #ff9d23); color: #211300; }
.main-button:disabled { opacity: .4; cursor: not-allowed; }
.message { margin-top: 16px; text-align: center; font-weight: bold; min-height: 22px; font-size: 14px; }
.win-card { text-align: center; margin-top: 14px; padding: 15px; background: #102b26; border: 1px solid #1b8061; border-radius: 14px; color: #42edb2; font-weight: 900; }
.history-list { display: flex; flex-wrap: wrap; gap: 9px; margin-top: 15px; }
.history-item { background: #2a2d3b; border: 1px solid #414456; padding: 10px 14px; border-radius: 30px; font-weight: bold; font-size: 14px; }
.footer-note { text-align: center; color: #6d7180; font-size: 12px; padding: 22px 5px; }
`;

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
  const crashAtRef = useRef(2);
  const flightStartRef = useRef(0);
  const bettingEndRef = useRef(0);
  const roundIdRef = useRef(1);

  const [sound, setSound] = useState(false);
  const audioRef = useRef(null);

  // Engine sound during flight
  useEffect(() => {
    const ctx = audioRef.current;
    if (!sound || phase !== "flying" || !ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(70, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(260, ctx.currentTime + 20);
    gain.gain.value = 0.05;
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    return () => osc.stop();
  }, [sound, phase]);

  function toggleSound() {
    if (!audioRef.current) audioRef.current = new AudioContext();
    audioRef.current.resume();
    setSound(!sound);
  }

  function changePhase(next) {
    phaseRef.current = next;
    setPhase(next);
  }

  // Main game engine
  useEffect(() => {
    bettingEndRef.current = Date.now() + BETTING_TIME * 1000;

    const timer = setInterval(() => {
      const now = Date.now();

      if (phaseRef.current === "betting") {
        setCountdown(Math.max(0, Math.ceil((bettingEndRef.current - now) / 1000)));

        if (now >= bettingEndRef.current) {
          crashAtRef.current = 1.1 + Math.pow(Math.random(), 1.65) * 8.9;
          flightStartRef.current = now;
          setMultiplier(1);
          setLastWin(0);
          changePhase("flying");
          setMessage("FLIGHT STARTED");
        }
      } else if (phaseRef.current === "flying") {
        const current = Math.exp((now - flightStartRef.current) * 0.00012);
        setMultiplier(current);

        if (current >= crashAtRef.current) {
          setMultiplier(crashAtRef.current);
          changePhase("crashed");
          setMessage(activeBetRef.current > 0 ? "YOU LOST THIS ROUND!" : "ROUND CRASHED!");

          const item = { id: roundIdRef.current++, value: crashAtRef.current.toFixed(2) };
          setHistory((previous) => [item, ...previous].slice(0, 12));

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
      changePhase("betting");
    }, 3000);

    return () => clearTimeout(reset);
  }, [phase]);

  function placeBet() {
    const amount = Number(bet);

    if (phaseRef.current !== "betting") return setMessage("Wait for the next round!");
    if (activeBetRef.current > 0) return setMessage("Bet already placed!");
    if (!Number.isFinite(amount) || amount <= 0) return setMessage("Enter a valid bet!");
    if (amount > balance) return setMessage("Insufficient balance!");

    setBalance((previous) => previous - amount);
    activeBetRef.current = amount;
    setActiveBet(amount);
    setMessage("BET PLACED SUCCESSFULLY!");
  }

  function cashOut() {
    if (phaseRef.current !== "flying" || activeBetRef.current <= 0) return;

    const payout = Math.floor(activeBetRef.current * multiplier);
    activeBetRef.current = 0;
    setActiveBet(0);
    setBalance((previous) => previous + payout);
    setLastWin(payout);
    setMessage(`CASHED OUT AT ${multiplier.toFixed(2)}x`);
  }

  // Graph and plane movement
  const progress = Math.min(1, Math.max(0, Math.log(multiplier) / Math.log(10)));
  const planeX = 130 + progress * 720;
  const planeY = 490 - progress * 260;
  const endY = planeY + 15;
  const graphPath = `M 40 560 Q ${(40 + planeX) / 2} 560, ${planeX} ${endY}`;

  const isBetting = phase === "betting";
  const isFlying = phase === "flying";
  const hasBet = activeBet > 0;

  return (
    <main className="aviator-page">
      <style dangerouslySetInnerHTML={{ __html: css }} />

      <div className="aviator-container">
        <header className="topbar">
          <a href="/dashboard" className="back-link">← Dashboard</a>
          <div className="logo">✈ AVIATOR</div>
          <button className="quick-bet" style={{ padding: "10px 14px" }} onClick={toggleSound}>
            {sound ? "🔊" : "🔇"}
          </button>
        </header>

        <section className="card center">
          <div className="label">YOUR VIRTUAL COIN BALANCE</div>
          <div className="balance-value">🪙 {balance.toLocaleString("en-US")}</div>
        </section>

        <section className="game-stage">
          <div className="grid-bg"></div>

          <div className="stage-top">
            <span className="green">●</span>{" "}
            {isFlying ? "LIVE FLIGHT" : isBetting ? "NEXT FLIGHT" : "FLIGHT CRASHED"}
          </div>

          <div className={`multiplier ${phase === "crashed" ? "crash" : ""}`}>
            {isBetting ? "1.00x" : `${multiplier.toFixed(2)}x`}
          </div>

          <svg className="flight-svg" viewBox="0 0 1000 600" preserveAspectRatio="none">
            {isFlying && (
              <>
                <path d={`${graphPath} L ${planeX} 600 L 40 600 Z`} fill="#ff3155" opacity="0.18" />
                <path d={graphPath} fill="none" stroke="#ff3155" strokeWidth="7" strokeLinecap="round" />

                {/* NEW JET */}
                <g transform={`translate(${planeX},${endY}) scale(2.2 1.3) rotate(-15)`}>
                  <path d="M -42 -6 L -80 0 L -42 6 Z" fill="#ff9d23">
                    <animate attributeName="opacity" values="1;0.4;1" dur="0.2s" repeatCount="indefinite" />
                  </path>
                  <path d="M 2 -7 L -20 -30 L -30 -30 L -18 -7 Z" fill="#1976d2" />
                  <path d="M -26 -8 L -44 -28 L -52 -28 L -43 -5 Z" fill="#00b8d9" />
                  <path d="M -45 -8 Q 10 -18 48 -3 Q 56 1 48 5 Q 10 14 -45 7 Z" fill="#eef6ff" />
                  <path d="M 20 -10 Q 34 -10 41 -4 L 22 -3 Z" fill="#153a66" />
                  <path d="M -42 1 L 46 1" stroke="#00b8d9" strokeWidth="3" />
                  <path d="M 8 3 L -18 32 L -31 32 L -17 4 Z" fill="#2196f3" />
                </g>
              </>
            )}
          </svg>

          {isBetting && <div className="stage-bottom">STARTING IN {countdown}s</div>}
          {phase === "crashed" && <div className="stage-bottom red">FLEW AWAY!</div>}
        </section>

        <section className="card status-card">
          <div className="label">ROUND STATUS</div>
          <div className={isFlying ? "green" : isBetting ? "yellow" : "red"}>
            {isFlying ? "● LIVE" : isBetting ? `● ${countdown}s` : "● CRASHED"}
          </div>
        </section>

        <section className="card">
          <label className="label">BET AMOUNT (VIRTUAL COINS)</label>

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
                {amount.toLocaleString("en-US")}
              </button>
            ))}
          </div>

          {isBetting && (
            <button className="main-button bet-button" disabled={hasBet} onClick={placeBet}>
              {hasBet ? "BET PLACED ✓" : "PLACE BET"}
            </button>
          )}

          {isFlying && (
            <button className="main-button cash-button" disabled={!hasBet} onClick={cashOut}>
              {hasBet ? `CASH OUT ${Math.floor(activeBet * multiplier)}` : "FLIGHT IN PROGRESS"}
            </button>
          )}

          {phase === "crashed" && (
            <button className="main-button bet-button" disabled>NEXT ROUND...</button>
          )}

          <div className="message">{message}</div>

          {lastWin > 0 && (
            <div className="win-card">🏆 WINNINGS: {lastWin.toLocaleString("en-US")} COINS</div>
          )}
        </section>

        <section className="card">
          <div className="label">📊 RECENT FLIGHT HISTORY</div>
          <div className="history-list">
            {history.length === 0 ? (
              <span className="label">Waiting for first round...</span>
            ) : (
              history.map((item) => (
                <div
                  key={item.id}
                  className={`history-item ${Number(item.value) >= 2 ? "green" : "red"}`}
                >
                  {item.value}x
                </div>
              ))
            )}
          </div>
        </section>

        <div className="footer-note">AVIATOR • VIRTUAL COINS ONLY • ENTERTAINMENT GAME</div>
      </div>
    </main>
  );
}
