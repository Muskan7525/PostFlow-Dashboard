// npm run dev , code .  in terminal

import { useState } from "react";
import "./App.css";
import Header from "./component/Header";
import Footer from "./component/Footer";

function App() {
  const [topics, setTopics] = useState(1);
  const [days, setDays] = useState(1);
  const [method, setMethod] = useState("");

  return (
    <>
      <Header />

      <main>
        <h1>LinkedIn Automation Dashboard</h1>
        <p>Plan and manage your daily LinkedIn posts.</p>

        <div className="form-container">
          <label>Number of Topics</label>
          <input
            type="number"
            min="1"
            value={topics}
            onChange={(e) => setTopics(Number(e.target.value))}
          />

          <label>Number of Days</label>
          <input
            type="number"
            min="1"
            value={days}
            onChange={(e) => setDays(Number(e.target.value))}
          />

          <h3>Choose Input Method</h3>

          <button onClick={() => setMethod("manual")}>Manual Entry</button>

          <button onClick={() => setMethod("upload")}>
            Upload CSV / Excel
          </button>

          {method === "manual" && (
            <div>
              <h3>Enter Your Topics</h3>

              {Array.from({ length: topics }, (_, index) => (
                <input
                  key={index}
                  type="text"
                  placeholder={`Enter Topic ${index + 1}`}
                />
              ))}
            </div>
          )}

          {method === "upload" && (
            <div>
              <h3>Upload Your File</h3>
              <input type="file" accept=".csv,.xlsx,.xls" />
            </div>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
}

export default App;
