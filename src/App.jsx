import { useState } from "react";
import "./App.css";
import { sendTopicsToN8n } from "./utils/api";
import Header from "./components/Header";
import Footer from "./components/Footer";
import StatCard from "./components/StatCard";
import ProgressBar from "./components/ProgressBar";
import TopicForm from "./components/TopicForm";
import TopicHistory from "./components/TopicHistory";

import useLocalStorage from "./hooks/useLocalStorage";
import { exportTopics } from "./utils/excel";

function App() {
  const [darkMode, setDarkMode] = useLocalStorage("postflow-theme", false);

  const [savedDays, setSavedDays] = useLocalStorage("postflow-history", []);

  const [dailyTopics, setDailyTopics] = useState([""]);
  const [isPosting, setIsPosting] = useState(false);
  const [selectedDay, setSelectedDay] = useState("Day 1");
  const [method, setMethod] = useState("manual");
  const [searchTerm, setSearchTerm] = useState("");

  const totalTopics = savedDays.reduce(
    (total, item) => total + item.topics.length,
    0,
  );

  const averageTopics = savedDays.length
    ? (totalTopics / savedDays.length).toFixed(1)
    : "0";

  const mostProductiveDay = savedDays.reduce(
    (best, current) =>
      !best || current.topics.length > best.topics.length ? current : best,
    null,
  );

  const handleTopicChange = (index, value) => {
    if (index === "day") {
      setSelectedDay(value);
      return;
    }

    setDailyTopics((previous) =>
      previous.map((topic, i) => (i === index ? value : topic)),
    );
  };

  const addTopic = () => {
    if (dailyTopics.length >= 5) {
      alert("Maximum 5 topics allowed!");
      return;
    }

    setDailyTopics((previous) => [...previous, ""]);
  };

  const deleteTopic = (index) => {
    if (dailyTopics.length === 1) {
      alert("At least one topic field is required!");
      return;
    }

    setDailyTopics((previous) => previous.filter((_, i) => i !== index));
  };

  const saveTopics = async () => {
    const topics = dailyTopics.map((topic) => topic.trim());

    if (topics.some((topic) => !topic)) {
      alert("Please fill all topic fields!");
      return;
    }

    if (savedDays.some((item) => item.day === selectedDay)) {
      alert("Topics for this day are already saved!");
      return;
    }

    setIsPosting(true);
    try {
      await sendTopicsToN8n(selectedDay, topics);

      const newDay = {
        id: Date.now(),
        day: selectedDay,
        date: new Date().toLocaleDateString("en-IN"),
        topics,
      };

      const updatedDays = [...savedDays, newDay];
      setSavedDays(updatedDays);
      setDailyTopics([""]);

      const nextDay = Array.from({ length: 30 }, (_, i) => `Day ${i + 1}`).find(
        (day) => !updatedDays.some((item) => item.day === day),
      );

      if (nextDay) setSelectedDay(nextDay);

      alert("Topics successfully posted to LinkedIn! 🎉");
    } catch (error) {
      console.error("PostFlow API Error:", error);
      alert("Failed to connect with n8n. Please try again!");
    } finally {
      setIsPosting(false);
    }
  };

  /////////////////////

  const editSavedDay = (id) => {
    const selected = savedDays.find((item) => item.id === id);
    if (!selected) return;

    const updatedTopics = [...selected.topics];

    for (let i = 0; i < updatedTopics.length; i++) {
      const value = window.prompt(`Edit Topic ${i + 1}:`, updatedTopics[i]);

      if (value === null) return;

      if (!value.trim()) {
        alert("Topic cannot be empty!");
        return;
      }

      updatedTopics[i] = value.trim();
    }

    setSavedDays((previous) =>
      previous.map((item) =>
        item.id === id ? { ...item, topics: updatedTopics } : item,
      ),
    );
  };

  const deleteSavedDay = (id) => {
    if (!window.confirm("Delete this day's topics?")) return;

    setSavedDays((previous) => previous.filter((item) => item.id !== id));
  };

  const handleExport = () => {
    if (savedDays.length === 0) {
      alert("No history available to export!");
      return;
    }

    exportTopics(savedDays);
  };

  const recentDays = [...savedDays].slice(-3).reverse();

  return (
    <div className={darkMode ? "app dark-theme" : "app"}>
      <Header
        darkMode={darkMode}
        onToggleTheme={() => setDarkMode((previous) => !previous)}
      />

      <main className="dashboard">
        <section className="hero-section">
          <span className="hero-label">YOUR CONTENT WORKSPACE</span>
          <h1>LinkedIn Automation Dashboard</h1>
          <p>Plan your ideas, organize your content and stay consistent.</p>
        </section>

        <section className="stats-container">
          <StatCard
            title="Total Days"
            value={savedDays.length}
            icon="📅"
            description="Days completed"
          />

          <StatCard
            title="Total Topics"
            value={totalTopics}
            icon="📝"
            description="Ideas saved"
          />

          <StatCard
            title="Daily Limit"
            value="5"
            icon="🎯"
            description="Maximum topics per day"
          />

          <StatCard
            title="Average Topics"
            value={averageTopics}
            icon="📊"
            description="Topics per completed day"
          />

          <StatCard
            title="Best Day"
            value={mostProductiveDay ? mostProductiveDay.day : "N/A"}
            icon="🏆"
            description={
              mostProductiveDay
                ? `${mostProductiveDay.topics.length} topics added`
                : "No data yet"
            }
          />
        </section>

        <ProgressBar completed={savedDays.length} total={30} />

        <section className="recent-activity">
          <div className="section-heading">
            <div>
              <h3>Recent Activity</h3>
              <p>Your latest saved days</p>
            </div>
            <span className="section-icon">⚡</span>
          </div>

          {recentDays.length === 0 ? (
            <p className="empty-message">
              No activity yet. Start adding your topics!
            </p>
          ) : (
            recentDays.map((item) => (
              <div className="activity-item" key={item.id}>
                <div>
                  <strong>{item.day}</strong>
                  <p>{item.topics.length} topics added</p>
                </div>
                <span>{item.date}</span>
              </div>
            ))
          )}
        </section>

        <TopicForm
          dailyTopics={dailyTopics}
          selectedDay={selectedDay}
          savedDays={savedDays}
          method={method}
          setMethod={setMethod}
          onTopicChange={handleTopicChange}
          onAddTopic={addTopic}
          onDeleteTopic={deleteTopic}
          onSave={saveTopics}
          setDailyTopics={setDailyTopics}
          isPosting={isPosting}
        />

        <TopicHistory
          savedDays={savedDays}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          onEdit={editSavedDay}
          onDelete={deleteSavedDay}
          onExport={handleExport}
        />
      </main>

      <Footer />
    </div>
  );
}

export default App;
