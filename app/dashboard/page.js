export default function Dashboard() {
  return (
    <main style={{
      minHeight: "100vh",
      background: "#071426",
      color: "white",
      padding: "25px",
      fontFamily: "Arial"
    }}>
      <h1>Yalla Earning PKR</h1>
      <h2>Welcome to Dashboard</h2>

      <div style={{
        background: "#123456",
        padding: "20px",
        borderRadius: "15px"
      }}>
        <h3>Your Balance</h3>
        <h1>Rs. 0.00</h1>
      </div>

      <h2>My Account</h2>
      <p><a href="/tasks" style={{ color: "white" }}>Daily Tasks →</a></p>
      <p>My Referrals</p>
      <p>Deposit</p>
      <p>Withdraw</p>
      <p>Transaction History</p>
    </main>
  );
}

