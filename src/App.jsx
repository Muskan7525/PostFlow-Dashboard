// npm run dev , code .  in terminal
import * as XLSX from "xlsx";
import { useState } from "react";
import "./App.css";
import Header from "./component/Header";
import Footer from "./component/Footer";

function App() {
  const [uploadedTopics, setUploadedTopics] = useState([]);
  const [topics, setTopics] = useState(1);
  const [days, setDays] = useState(1);
  const [method, setMethod] = useState("");
  const [topicList, setTopicList] = useState([""]);

  const handleTopicChange = (index, value) => {
    const updatedTopics = [...topicList];
    updatedTopics[index] = value;
    setTopicList(updatedTopics);
  };

  const handleDelete = (index) => {
    const updatedTopics = [...uploadedTopics];
    updatedTopics.splice(index, 1);
    setUploadedTopics(updatedTopics);
  };

  const handleEdit = (index) => {
    const newTopic = prompt("Enter updated topic:");

    if (newTopic && newTopic.trim() !== "") {
      const updatedTopics = [...uploadedTopics];
      updatedTopics[index] = newTopic;
      setUploadedTopics(updatedTopics);
    }
  };

  const handleSave = () => {
    if (days <= 0 || topics <= 0) {
      alert("Please enter valid topics and days!");
      return;
    }

    const validTopics = topicList.filter((topic) => topic.trim() !== "");

    if (validTopics.length !== topics) {
      alert("Please fill all topic fields!");
      return;
    }

    if (validTopics.length !== days) {
      alert("Number of topics and days must match!");
      return;
    }

    alert("All topics saved successfully!");

    console.log("Topics:", validTopics);
    console.log("Days:", days);
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    const reader = new FileReader();

    reader.onload = (event) => {
      const data = new Uint8Array(event.target.result);

      const workbook = XLSX.read(data, { type: "array" });

      const sheet = workbook.Sheets[workbook.SheetNames[0]];

      const rows = XLSX.utils.sheet_to_json(sheet, {
        header: 1,
        defval: "",
      });

      const topics = rows
        .slice(1)
        .map((row) => row[0])
        .filter((topic) => String(topic).trim() !== "");

      if (topics.length === 0) {
        alert("No topics found in file!");
        return;
      }

      if (topics.length !== days) {
        alert("Number of topics and days must match!");
        return;
      }

      setUploadedTopics(topics);

      alert("File uploaded successfully!");
    };

    reader.readAsArrayBuffer(file);
  };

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
            onChange={(e) => {
              const value = Number(e.target.value);
              setTopics(value);
              setTopicList(
                Array.from({ length: value }, (_, i) => topicList[i] || ""),
              );
            }}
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

              {topicList.map((topic, index) => (
                <div key={index}>
                  <input
                    value={topic}
                    onChange={(e) => handleTopicChange(index, e.target.value)}
                    placeholder={`Enter Topic ${index + 1}`}
                  />

                  <button
                    onClick={() => {
                      const updatedTopics = [...topicList];
                      updatedTopics.splice(index, 1);
                      setTopicList(updatedTopics);
                      setTopics(updatedTopics.length);
                    }}
                  >
                    Delete
                  </button>
                </div>
              ))}

              <button onClick={handleSave}>Save Topics</button>
            </div>
          )}

          {method === "upload" && (
            <div>
              <h3>Upload Your File</h3>

              <input
                type="file"
                accept=".csv,.xlsx,.xls"
                onChange={handleFileUpload}
              />

              <h3>Uploaded Topics</h3>

              <table>
                <thead>
                  <tr>
                    <th>Day</th>
                    <th>Topic</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {uploadedTopics.map((topic, index) => (
                    <tr key={index}>
                      <td>{index + 1}</td>
                      <td>{topic}</td>
                      <td>
                        <button onClick={() => handleEdit(index)}>Edit</button>

                        <button onClick={() => handleDelete(index)}>
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
}

export default App;
