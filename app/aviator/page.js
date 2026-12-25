
"use client";

import { useState, useEffect, useRef } from "react";

export default function Aviator() {
  const [balance, setBalance] = useState(10000);
  const [bet, setBet] = useState(100);
  const [multiplier, setMultiplier] = useState(1);
  const [running, setRunning] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [cashed, setCashed] = useState(false);
  const [message, setMessage] = useState("Place your bet!");
  const [history, setHistory] = useState([]);
  const [crashPoint, setCrashPoint] = useState(2.5);

  const timer = useRef(null);
  const current = useRef(1);
  const active = useRef(false);

  useEffect(() => {
    return () => clearInterval(timer.current);
  }, []);

  function startGame() {
    if (running || playing || bet <= 0 || bet > balance) return;

    setBalance(b => b - bet);
    setRunning(true);
    setPlaying(true);
    setCashed(false);
    setMessage("Plane is flying...");
    setMultiplier(1);
    current.current = 1;
    active.current = true;

    const crash = Number((1.2 + Math.random() * 5).toFixed(2));
    setCrashPoint(crash);

    timer.current = setInterval(() => {
      current.current += 0.01;

      if (current.current >= crash) {
        clearInterval(timer.current);
        active.current = false;
        setRunning(false);
        setPlaying(false);
        setMultiplier(crash);
        setMessage("CRASHED! You lost your virtual bet.");
        setHistory(h => [crash.toFixed(2) + "x", ...h].slice(0, 8));
      } else {
        setMultiplier(Number(current.current.toFixed(2)));
      }
    }, 100);
  }

  function cashOut() {
    if (!active.current || cashed) return;

    active.current = false;
    clearInterval(timer.current);

    const win = Math.floor(bet * current.current);

    setBalance(b => b + win);
    setMultiplier(Number(current.current.toFixed(2)));
    setCashed(true);
    setRunning(false);
    setPlaying(false);
    setMessage("You won " + win + " virtual coins!");
    setHistory(h => [current.current.toFixed(2) + "x", ...h].slice(0, 8));
  }

  return (
    <main style={{
      minHeight: "100vh",
      background: "#081c15",
      color: "#d8f3dc",
      padding: 18,
      fontFamily: "Arial"
    }}>
      <a href="/dashboard" style={{
        color: "#95d5b2",
        textDecoration: "none"
      }}>← Dashboard</a>

      <h1 style={{textAlign:"center", color:"#52b788"}}>
        ✈ YALLA AVIATOR
      </h1>

      <div style={{
        background:"#1b4332",
        padding:18,
        borderRadius:15,
        textAlign:"center",
        marginBottom:15
      }}>
        <p>VIRTUAL COIN BALANCE</p>
        <h1 style={{color:"#95d5b2"}}>
          🪙 {balance.toLocaleString()}
        </h1>
      </div>

      <div style={{
        background:"#102a20",
        border:"1px solid #40916c",
        borderRadius:18,
        padding:20,
        minHeight:230,
        textAlign:"center"
      }}>
        <div style={{fontSize:65, marginTop:15}}>
          ✈️
        </div>

        <h1 style={{
          fontSize:48,
          color:running ? "#ff5555" : "#95d5b2"
        }}>
          {multiplier.toFixed(2)}x
        </h1>

        <p>{message}</p>
      </div>

      <div style={{
        background:"#1b4332",
        padding:18,
        borderRadius:15,
        marginTop:18
      }}>
        <label>Bet Amount (Virtual Coins)</label>

        <input
          type="number"
          min="1"
          value={bet}
          disabled={running}
          onChange={e => setBet(Math.max(0, Number(e.target.value)))}
          style={{
            width:"100%",
            padding:13,
            marginTop:10,
            boxSizing:"border-box",
            borderRadius:9,
            border:"1px solid #52b788",
            background:"#081c15",
            color:"white",
            fontSize:18
          }}
        />

        <button
          onClick={startGame}
          disabled={running || playing || bet <= 0 || bet > balance}
          style={{
            width:"100%",
            padding:16,
            marginTop:15,
            border:0,
            borderRadius:10,
            background:"#40916c",
            color:"white",
            fontSize:18,
            fontWeight:"bold",
            opacity:running || playing || bet <= 0 || bet > balance ? 0.5 : 1
          }}
        >
          BET & START
        </button>

        <button
          onClick={cashOut}
          disabled={!running}
          style={{
            width:"100%",
            padding:16,
            marginTop:12,
            border:0,
            borderRadius:10,
            background:"#e76f51",
            color:"white",
            fontSize:18,
            fontWeight:"bold",
            opacity:running ? 1 : 0.5
          }}
        >
          CASH OUT
        </button>
      </div>

      <div style={{
        background:"#1b4332",
        padding:18,
        borderRadius:15,
        marginTop:18
      }}>
        <h3>Recent Rounds</h3>
        {history.length === 0
          ? <p>No rounds played yet.</p>
          : history.map((item, i) => (
            <span key={i} style={{
              display:"inline-block",
              background:"#081c15",
              padding:10,
              borderRadius:8,
              margin:5
            }}>{item}</span>
          ))
        }
      </div>

      <p style={{
        textAlign:"center",
        color:"#95d5b2",
        fontSize:12,
        marginTop:25
      }}>
        Demo Game • Virtual Coins Only • No Real Money
      </p>
    </main>
  );
}
