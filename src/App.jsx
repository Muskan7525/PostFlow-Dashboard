import * as XLSX from "xlsx";
import { useState, useEffect } from "react";
import "./App.css";
import Header from "./component/Header";
import Footer from "./component/Footer";

function App() {
  const [dailyTopics, setDailyTopics] = useState([""]);
  const [selectedDay, setSelectedDay] = useState("Day 1");
  const [savedDays, setSavedDays] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("postflow-history")) || [];
    } catch {
      return [];
    }
  });
  const [method, setMethod] = useState("manual");
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    localStorage.setItem("postflow-history", JSON.stringify(savedDays));
  }, [savedDays]);

  const handleTopicChange = (index, value) => {
    const updatedTopics = [...dailyTopics];
    updatedTopics[index] = value;
    setDailyTopics(updatedTopics);
  };

  const addTopic = () => {
    if (dailyTopics.length >= 5) {
      alert("Maximum 5 topics allowed per day!");
      return;
    }

    setDailyTopics([...dailyTopics, ""]);
  };

  const deleteTopic = (index) => {
    if (dailyTopics.length === 1) {
      alert("At least one topic field is required!");
      return;
    }

    const updatedTopics = [...dailyTopics];
    updatedTopics.splice(index, 1);
    setDailyTopics(updatedTopics);
  };

  const saveTopics = () => {
    const validTopics = dailyTopics.filter((topic) => topic.trim() !== "");

    if (validTopics.length === 0) {
      alert("Please enter at least one topic!");
      return;
    }

    if (validTopics.length !== dailyTopics.length) {
      alert("Please fill all topic fields!");
      return;
    }

    if (savedDays.some((item) => item.day === selectedDay)) {
      alert("Topics for this day are already saved!");
      return;
    }

    const today = new Date().toLocaleDateString("en-IN");

    const newDay = {
      id: Date.now(),
      day: selectedDay,
      date: today,
      topics: validTopics,
    };

    setSavedDays([...savedDays, newDay]);
    setDailyTopics([""]);
    const nextAvailableDay = Array.from(
      { length: 30 },
      (_, i) => `Day ${i + 1}`,
    ).find(
      (day) =>
        !savedDays.some((item) => item.day === day) && day !== selectedDay,
    );

    if (nextAvailableDay) {
      setSelectedDay(nextAvailableDay);
    }

    alert("Today's topics saved successfully!");
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    const reader = new FileReader();

    reader.onload = (event) => {
      try {
        const data = new Uint8Array(event.target.result);
        const workbook = XLSX.read(data, { type: "array" });
        const sheet = workbook.Sheets[workbook.SheetNames[0]];

        const rows = XLSX.utils.sheet_to_json(sheet, {
          header: 1,
          defval: "",
        });

        const topics = rows
          .slice(1)
          .map((row) => String(row[0]).trim())
          .filter((topic) => topic !== "");

        if (topics.length === 0) {
          alert("No topics found in file!");
          return;
        }

        if (topics.length > 5) {
          alert("Maximum 5 topics allowed per day!");
          return;
        }

        setDailyTopics(topics);
        alert("Topics loaded! Click Save Today's Topics.");
      } catch {
        alert("Unable to read this file!");
      }
    };

    reader.readAsArrayBuffer(file);
    e.target.value = "";
  };

  const editSavedDay = (id) => {
    const selected = savedDays.find((item) => item.id === id);

    const updatedTopics = selected.topics.map((topic, index) => {
      const newTopic = prompt(`Edit Topic ${index + 1}:`, topic);

      return newTopic === null ? topic : newTopic.trim();
    });

    if (updatedTopics.some((topic) => topic === "")) {
      alert("Topic cannot be empty!");
      return;
    }

    setSavedDays(
      savedDays.map((item) =>
        item.id === id ? { ...item, topics: updatedTopics } : item,
      ),
    );

    alert("Topics updated successfully!");
  };
  const deleteSavedDay = (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this day's topics?",
    );

    if (confirmDelete) {
      setSavedDays(savedDays.filter((item) => item.id !== id));
    }
  };

  return (
    <>
      <Header />

      <main>
        <h1>LinkedIn Automation Dashboard</h1>
        <p>Plan and manage your daily LinkedIn posts.</p>

        <div className="form-container">
          <h3>Choose Input Method</h3>

          <button onClick={() => setMethod("manual")}>Manual Entry</button>

          <button onClick={() => setMethod("upload")}>
            Upload CSV / Excel
          </button>

          {method === "manual" && (
            <div>
              <h3>Enter Today's Topics</h3>
              <label>Select Day</label>

              <select
                value={selectedDay}
                onChange={(e) => setSelectedDay(e.target.value)}
              >
                {Array.from({ length: 30 }, (_, i) => {
                  const day = `Day ${i + 1}`;

                  const isSaved = savedDays.some((item) => item.day === day);

                  return (
                    <option key={i} value={day} disabled={isSaved}>
                      {day} {isSaved ? "(Saved)" : ""}
                    </option>
                  );
                })}
              </select>
              <p>Choose 1 to 5 topics according to your choice.</p>

              {dailyTopics.map((topic, index) => (
                <div key={index}>
                  <label>Topic {index + 1}</label>

                  <input
                    value={topic}
                    onChange={(e) => handleTopicChange(index, e.target.value)}
                    placeholder={`Enter Topic ${index + 1}`}
                  />

                  <button onClick={() => deleteTopic(index)}>Delete</button>
                </div>
              ))}

              <button onClick={addTopic}>+ Add Topic</button>

              <button onClick={saveTopics}>Save Today's Topics</button>
            </div>
          )}

          {method === "upload" && (
            <div>
              <h3>Upload Today's Topics</h3>
              <p>Upload a CSV or Excel file with maximum 5 topics.</p>

              <input
                type="file"
                accept=".csv,.xlsx,.xls"
                onChange={handleFileUpload}
              />

              <h3>Topics Preview</h3>

              {dailyTopics.map((topic, index) => (
                <p key={index}>
                  {index + 1}. {topic}
                </p>
              ))}

              <button onClick={saveTopics}>Save Today's Topics</button>
            </div>
          )}
        </div>

        <div className="form-container">
          <h3>Daily Topics History</h3>

          {savedDays.length === 0 ? (
            <p>No saved topics yet.</p>
          ) : (
            savedDays.map((item) => (
              <div key={item.id}>
                <h3>
                  {item.day} - {item.date}
                </h3>

                <table>
                  <thead>
                    <tr>
                      <th>No.</th>
                      <th>Topic</th>
                    </tr>
                  </thead>

                  <tbody>
                    {item.topics.map((topic, index) => (
                      <tr key={index}>
                        <td>{index + 1}</td>
                        <td>{topic}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <button onClick={() => editSavedDay(item.id)}>
                  Edit Topics
                </button>

                <button onClick={() => deleteSavedDay(item.id)}>
                  Delete Day
                </button>
              </div>
            ))
          )}
        </div>
      </main>

      <Footer />
    </>
  );
}

export default App;
