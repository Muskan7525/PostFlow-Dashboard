// npm run dev , code .  in terminal

import "./App.css";
import Header from "./component/Header";
import Footer from "./component/Footer";

function App() {
  return (
    <>
      <Header />

      <main>
        <h1>LinkedIn Automation Dashboard</h1>
        <p>Plan and manage your daily LinkedIn posts.</p>

        <div className="form-container">
          <label>Number of Topics</label>
          <input type="number" placeholder="Enter topics" />

          <label>Number of Days</label>
          <input type="number" placeholder="Enter days" />

          <h3>Choose Input Method</h3>

          <button>Manual Entry</button>
          <button>Upload CSV / Excel</button>
        </div>
      </main>

      <Footer />
    </>
  );
}

export default App;
