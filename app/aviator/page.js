
"use client";

import { useEffect, useRef, useState } from "react";

export default function Aviator() {
  const [balance, setBalance] = useState(10000);
  const [bet, setBet] = useState("100");
  const [multiplier, setMultiplier] = useState(1);
  const [running, setRunning] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [cashed, setCashed] = useState(false);
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState("WAITING FOR NEXT ROUND");
  const [history, setHistory] = useState([]);
  const [win, setWin] = useState(0);

  const timer = useRef(null);
  const current = useRef(1);
  const active = useRef(false);
  const crash = useRef(2);

  useEffect(() => {
    return () => clearInterval(timer.current);
  }, []);

  function startGame() {
    const amount = Number(bet);

    if (
      running ||
      !Number.isFinite(amount) ||
      amount <= 0 ||
      amount > balance
    ) return;

    setBalance(b => b - amount);
    setRunning(true);
    setPlaying(true);
    setCashed(false);
    setWin(0);
    setMultiplier(1);
    setProgress(0);
    setMessage("THE PLANE IS FLYING!");

    current.current = 1;
    active.current = true;

    crash.current = Number(
      (1.15 + Math.random() * 7).toFixed(2)
    );

    timer.current = setInterval(() => {
      current.current += 0.01;

      const value = current.current;
      const percent = Math.min(
        100,
        ((value - 1) / (crash.current - 1)) * 100
      );

      setMultiplier(Number(value.toFixed(2)));
      setProgress(percent);

      if (value >= crash.current) {
        clearInterval(timer.current);
        active.current = false;

        setRunning(false);
        setPlaying(false);
        setMultiplier(crash.current);
        setProgress(100);
        setMessage("FLEW AWAY! ROUND CRASHED");

        setHistory(h =>
          [crash.current.toFixed(2) + "x", ...h].slice(0, 10)
        );
      }
    }, 100);
  }

  function cashOut() {
    if (!active.current || !playing || cashed) return;

    active.current = false;
    clearInterval(timer.current);

    const amount = Number(bet);
    const winnings = Math.floor(amount * current.current);

    setBalance(b => b + winnings);
    setWin(winnings);
    setCashed(true);
    setRunning(false);
    setPlaying(false);
    setMessage("CASH OUT SUCCESSFUL!");

    setHistory(h =>
      [current.current.toFixed(2) + "x", ...h].slice(0, 10)
    );
  }

  const planeX = 5 + progress * 0.85;
  const planeY = 85 - progress * 0.70;

  return (
    <main style={{
      minHeight: "100vh",
      background: "#101116",
      color: "white",
      fontFamily: "Arial, sans-serif",
      padding: 14
    }}>

      <style>{`
        * { box-sizing: border-box; }

        .aviator-card {
          background: #191a22;
          border: 1px solid #30313b;
          border-radius: 14px;
          padding: 15px;
          margin-bottom: 14px;
        }

        .red-button {
          background: linear-gradient(135deg,#ff3b46,#bd1028);
          color: white;
          border: none;
          border-radius: 10px;
          padding: 17px;
          width: 100%;
          font-size: 17px;
          font-weight: bold;
        }

        .green-button {
          background: linear-gradient(135deg,#19b878,#087d55);
          color: white;
          border: none;
          border-radius: 10px;
          padding: 17px;
          width: 100%;
          font-size: 17px;
          font-weight: bold;
        }

        button:disabled { opacity: .4; }

        .bet-input {
          width: 100%;
          padding: 15px;
          background: #101116;
          border: 1px solid #444550;
          border-radius: 9px;
          color: white;
          font-size: 19px;
          outline: none;
        }

        .multiplier {
          font-size: clamp(48px, 12vw, 76px);
          font-weight: 900;
          letter-spacing: -3px;
        }

        .history-chip {
          background: #292a33;
          padding: 9px 13px;
          border-radius: 7px;
          font-weight: bold;
          font-size: 13px;
          display: inline-block;
          margin: 4px;
        }

        @keyframes fly {
          0% { transform: translateY(0) rotate(-8deg); }
          50% { transform: translateY(-9px) rotate(-4deg); }
          100% { transform: translateY(0) rotate(-8deg); }
        }

        .plane {
          animation: fly .7s infinite ease-in-out;
          font-size: 38px;
          position: absolute;
        }

        .sky {
          background-color: #171923;
          background-image:
            linear-gradient(#ffffff09 1px, transparent 1px),
            linear-gradient(90deg,#ffffff09 1px, transparent 1px);
          background-size: 35px 35px;
        }
      `}</style>

      <a href="/dashboard" style={{
        color: "#aaa",
        textDecoration: "none",
        fontSize: 15
      }}>
        ← Dashboard
      </a>

      <h1 style={{
        textAlign: "center",
        color: "#ff3549",
        fontSize: 29,
        margin: "24px 0"
      }}>
        ✈ YALLA AVIATOR
      </h1>

      <div className="aviator-card" style={{
        textAlign: "center",
        background: "#20212a"
      }}>
        <div style={{color:"#aaa",fontSize:13}}>
          VIRTUAL COIN BALANCE
        </div>

        <h1 style={{
          color: "#ffd166",
          fontSize: 35,
          margin: "12px 0"
        }}>
          🪙 {balance.toLocaleString()}
        </h1>
      </div>

      <div className="aviator-card sky" style={{
        height: 310,
        position: "relative",
        overflow: "hidden",
        textAlign: "center"
      }}>

        <div style={{
          position: "absolute",
          top: 15,
          left: 15,
          color: "#aaa",
          fontSize: 12
        }}>
          DEMO ROUND
        </div>

        <div className="multiplier" style={{
          position: "relative",
          zIndex: 2,
          marginTop: 65,
          color: running ? "#fff" : playing ? "#ff3549" : "#ff3549"
        }}>
          {multiplier.toFixed(2)}x
        </div>

        {win > 0 && (
          <div style={{color:"#28d99b",fontWeight:"bold"}}>
            +{win} VIRTUAL COINS
          </div>
        )}

        <svg viewBox="0 0 400 190"
          preserveAspectRatio="none"
          style={{
            position:"absolute",
            bottom:0,
            left:0,
            width:"100%",
            height:"65%"
          }}>
          <defs>
            <linearGradient id="flightFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ff3549" stopOpacity=".35"/>
              <stop offset="100%" stopColor="#ff3549" stopOpacity="0"/>
            </linearGradient>
          </defs>

          <path
            d={`M 0 185 Q 100 185 ${progress * 2} ${185 - progress * 1.5}`}
            fill="none"
            stroke="#ff3549"
            strokeWidth="3"
          />

          <path
            d={`M 0 185 Q 100 185 ${progress * 2} ${185 - progress * 1.5} L ${progress * 2} 190 L 0 190 Z`}
            fill="url(#flightFill)"
          />
        </svg>

        {running && (
          <div className="plane" style={{
            left: planeX + "%",
            bottom: planeY + "%",
            zIndex: 3
          }}>
            ✈️
          </div>
        )}

        {!running && (
          <div style={{
            position:"absolute",
            bottom:25,
            left:0,
            width:"100%",
            color:"#ff5967",
            fontWeight:"bold",
            fontSize:13
          }}>
            {message}
          </div>
        )}
      </div>

      <div className="aviator-card" style={{
        display:"flex",
        justifyContent:"space-between",
        alignItems:"center"
      }}>
        <span style={{color:"#aaa"}}>ROUND STATUS</span>
        <b style={{color:running ? "#20d99b" : "#ff5967"}}>
          {running ? "● LIVE" : "● STOPPED"}
        </b>
      </div>

      <div className="aviator-card">
        <label style={{fontSize:14,color:"#ccc"}}>
          BET AMOUNT (VIRTUAL COINS)
        </label>

        <input
          className="bet-input"
          type="number"
          min="1"
          value={bet}
          disabled={running}
          onChange={e=>setBet(e.target.value)}
          style={{marginTop:10}}
        />

        <div style={{
          display:"flex",
          gap:8,
          marginTop:10
        }}>
          {[100,200,500,1000].map(n=>(
            <button
              key={n}
              disabled={running}
              onClick={()=>setBet(String(n))}
              style={{
                flex:1,
                padding:10,
                background:"#30313b",
                border:"1px solid #454650",
                borderRadius:7,
                color:"white"
              }}>
              {n}
            </button>
          ))}
        </div>

        <button
          className="red-button"
          onClick={startGame}
          disabled={running || Number(bet)<=0 || Number(bet)>balance || !Number.isFinite(Number(bet))}
          style={{marginTop:16}}
        >
          BET & START
        </button>

        <button
          className="green-button"
          onClick={cashOut}
          disabled={!running}
          style={{marginTop:12}}
        >
          CASH OUT
        </button>
      </div>

      <div className="aviator-card">
        <h3 style={{marginTop:0}}>RECENT ROUNDS</h3>

        {history.length === 0 ? (
          <p style={{color:"#888"}}>No rounds played yet.</p>
        ) : (
          history.map((item,i)=>(
            <span className="history-chip" key={i}
              style={{color:parseFloat(item)>=2 ? "#25d99b":"#ff6977"}}>
              {item}
            </span>
          ))
        )}
      </div>

      <div style={{
        textAlign:"center",
        color:"#777",
        fontSize:12,
        padding:15
      }}>
        YALLA AVIATOR · VIRTUAL COINS ONLY
        <br/>
        No real money betting or cash conversion.
      </div>

    </main>
  );
}
