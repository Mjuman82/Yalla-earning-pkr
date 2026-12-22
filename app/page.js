"use client";

export default function Home() {
  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#081c15",
        color: "#fff",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
        fontFamily: "sans-serif",
        boxSizing: "border-box",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 500,
          background: "#1b4332",
          border: "2px solid #40916c",
          borderRadius: 24,
          padding: "40px 24px",
          textAlign: "center",
          boxSizing: "border-box",
          boxShadow: "0 10px 35px rgba(0,0,0,0.3)",
        }}
      >
        <div style={{ fontSize: 48, marginBottom: 16 }}>
          💰
        </div>

        <h1
          style={{
            fontSize: 30,
            margin: 0,
            color: "#d8f3dc",
            lineHeight: 1.3,
          }}
        >
          YALLA EARNING PKR
        </h1>

        <div
          style={{
            width: 80,
            height: 4,
            background: "#52b788",
            borderRadius: 10,
            margin: "22px auto",
          }}
        />

        <h2
          style={{
            fontSize: 27,
            margin: 0,
            color: "#fff",
          }}
        >
          START YOUR EARNINGS
        </h2>

        <p
          style={{
            color: "#d8f3dc",
            fontSize: 16,
            lineHeight: 1.7,
            marginTop: 16,
          }}
        >
          Welcome to Yalla Earning PKR.
          Start your journey with us today!
        </p>

        <a
          href="/dashboard"
          style={{
            display: "block",
            background: "#40916c",
            color: "#fff",
            padding: "18px 12px",
            borderRadius: 14,
            marginTop: 28,
            textDecoration: "none",
            fontSize: 19,
            fontWeight: "bold",
            boxShadow: "0 5px 15px rgba(0,0,0,0.2)",
          }}
        >
          START YOUR EARNINGS →
        </a>

        <p
          style={{
            color: "#95d5b2",
            fontSize: 12,
            marginTop: 28,
          }}
        >
          © Yalla Earning PKR
        </p>
      </div>
    </main>
  );
}
