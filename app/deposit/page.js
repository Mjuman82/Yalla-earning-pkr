
{method === "JazzCash" && (
  <div style={{
    background: "#ffffff",
    padding: "20px",
    borderRadius: "15px",
    textAlign: "center",
    marginTop: "20px"
  }}>
    <h3 style={{ color: "#1b4332" }}>
      JazzCash Payment
    </h3>

    <img
      src="/jazzcash-qr.jpg"
      alt="JazzCash QR Code"
      style={{
        width: "100%",
        maxWidth: "280px",
        borderRadius: "10px",
        margin: "15px auto"
      }}
    />

    <a
      href="/jazzcash-qr.jpg"
      download="jazzcash-qr.jpg"
      style={{
        display: "block",
        background: "#1b4332",
        color: "white",
        padding: "13px",
        borderRadius: "10px",
        textDecoration: "none",
        fontWeight: "bold"
      }}
    >
      Download QR
    </a>
  </div>
)}
