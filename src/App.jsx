import { useState } from "react";
import "./App.css";
import { sendTopicsToN8n, sendAutoTopicsToN8n } from "./utils/api";
import Header from "./components/Header";
import Footer from "./components/Footer";
import StatCard from "./components/StatCard";
import ProgressBar from "./components/ProgressBar";
import TopicForm from "./components/TopicForm";
import TopicHistory from "./components/TopicHistory";
import useLocalStorage from "./hooks/useLocalStorage";

import AnalyticsChart from "./components/AnalyticsChart";

import { exportTopics } from "./utils/excel";

function App() {
  const [darkMode, setDarkMode] = useLocalStorage("postflow-theme", false);
  const [savedDays, setSavedDays] = useLocalStorage("postflow-history", []);
  const [dailyTopics, setDailyTopics] = useState([""]);
  const [isPosting, setIsPosting] = useState(false);
  const [selectedDay, setSelectedDay] = useState("Day 1");
  const [method, setMethod] = useState("manual");
  const [postingMode, setPostingMode] = useState("manual");
  const [autoTopics, setAutoTopics] = useState(Array(30).fill(""));
  const [autoCampaign, setAutoCampaign] = useLocalStorage(
    "postflow-auto-campaign",
    null,
  );
  const [isStartingAuto, setIsStartingAuto] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeSection, setActiveSection] = useState("overview");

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

  const startAutoSchedule = async () => {
    const topics = autoTopics.map((topic) => topic.trim());
    if (topics.length !== 30 || topics.some((topic) => !topic)) {
      alert("Please enter all 30 daily topics before starting Auto Mode.");
      return;
    }
    if (autoCampaign?.status === "active") {
      alert("An Auto Mode campaign is already active.");
      return;
    }
    const confirmed = window.confirm(
      "Start your 30-day LinkedIn schedule? This will send the 30-topic queue to n8n. Make sure the 30-day Schedule Trigger workflow is configured first.",
    );
    if (!confirmed) return;

    setIsStartingAuto(true);
    try {
      const result = await sendAutoTopicsToN8n(topics);
      setAutoCampaign({
        status: "active",
        startedAt: new Date().toISOString(),
        completed: 0,
        total: 30,
        topics,
        response: result,
      });
      alert(
        "30-day topic queue sent to n8n. Confirm the n8n execution before relying on scheduled publishing.",
      );
    } catch (error) {
      console.error("PostFlow Auto Mode Error:", error);
      alert("Could not start Auto Mode. Check the n8n webhook and workflow.");
    } finally {
      setIsStartingAuto(false);
    }
  };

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

  const navigate = (section) => {
    setActiveSection(section);
    document.getElementById(section)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  return (
    <div className={darkMode ? "app dark-theme" : "app"}>
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="sidebar-logo">P</div>
          <div>
            <h2>PostFlow</h2>
            <span>LINKEDIN AUTOMATION</span>
          </div>
        </div>

        <div className="sidebar-label">WORKSPACE</div>
        <nav className="sidebar-nav" aria-label="Main navigation">
          {[
            { id: "overview", icon: "◫", label: "Overview" },
            { id: "analytics", icon: "▥", label: "Analytics" },
            { id: "planner", icon: "▦", label: "Content Planner" },
            { id: "history", icon: "◷", label: "Post History" },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              className={
                activeSection === item.id ? "nav-item active" : "nav-item"
              }
              onClick={() => navigate(item.id)}
            >
              <span aria-hidden="true">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        <div className="sidebar-label tools-label">CONNECTED TOOLS</div>
        <div className="sidebar-tools">
          <div className="tool-icon">⚡</div>
          <div>
            <strong>n8n Automation</strong>
            <span>Publishing workflow</span>
          </div>
          <span className="online-dot" aria-label="Integration configured" />
        </div>

        <div className="sidebar-bottom">
          <div className="sidebar-avatar">MG</div>
          <div>
            <strong>My Workspace</strong>
            <span>Content Creator</span>
          </div>
        </div>
      </aside>

      <div className="main-layout">
        <div className="topbar">
          <div>
            <span className="breadcrumb">Workspace / </span>
            <strong>Dashboard</strong>
          </div>
          <Header
            darkMode={darkMode}
            onToggleTheme={() => setDarkMode((previous) => !previous)}
          />
        </div>

        <main className="dashboard">
          <section className="welcome-section" id="overview">
            <div className="welcome-copy">
              <span className="welcome-tag">✦ YOUR CONTENT WORKSPACE</span>
              <h1>
                Make your ideas <span>flow.</span>
              </h1>
              <p>
                Plan smarter, publish consistently and grow your professional
                presence.
              </p>
              <button
                type="button"
                className="welcome-cta"
                onClick={() => navigate("planner")}
              >
                Plan your next post <span>↗</span>
              </button>
            </div>
            <div className="welcome-art" aria-hidden="true">
              <div className="art-orbit orbit-one" />
              <div className="art-orbit orbit-two" />
              <div className="art-circle">
                <span>✦</span>
              </div>
              <div className="art-note">Create. Publish. Grow.</div>
            </div>
          </section>

          <section
            className="stats-container"
            id="analytics"
            aria-label="Dashboard statistics"
          >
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

          <div className="dashboard-grid">
            <section className="progress-section">
              <div className="section-heading">
                <div>
                  <span className="section-eyebrow">YOUR JOURNEY</span>
                  <h3>30 Days Challenge</h3>
                  <p>Small steps. Consistent progress.</p>
                </div>
                <div className="progress-number">
                  {Math.round((savedDays.length / 30) * 100)}%
                </div>
              </div>
              {/* <ProgressBar completed={savedDays.length} total={30} /> */}

              <ProgressBar completed={savedDays.length} total={30} />
              <AnalyticsChart savedDays={savedDays} />
              <div className="progress-meta">
                <span>{savedDays.length} of 30 days completed</span>
                <span>{30 - savedDays.length} days to go</span>
              </div>
            </section>

            <section className="automation-card">
              <div className="automation-topline">
                <div className="automation-icon">⚡</div>
                <span className="automation-tag">AUTOMATION</span>
              </div>
              <h3>Publish with PostFlow</h3>
              <p>
                Your topics are sent to your n8n workflow to power your LinkedIn
                publishing process.
              </p>
              <div className="automation-footer">
                <span className="online-dot" />
                n8n workflow integration
              </div>
            </section>
          </div>

          <section className="recent-activity">
            <div className="section-heading">
              <div>
                <span className="section-eyebrow">LATEST UPDATES</span>
                <h3>Recent Activity</h3>
                <p>Your latest saved content days.</p>
              </div>
              <span className="section-icon">✦</span>
            </div>
            {recentDays.length === 0 ? (
              <p className="empty-message">
                No activity yet. Start adding your topics!
              </p>
            ) : (
              <div className="activity-list">
                {recentDays.map((item) => (
                  <div className="activity-item" key={item.id}>
                    <div className="activity-symbol">✓</div>
                    <div className="activity-info">
                      <strong>{item.day}</strong>
                      <p>{item.topics.length} topics added</p>
                    </div>
                    <span>{item.date}</span>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section id="planner" className="planner-section">
            <div className="section-heading">
              <div>
                <span className="section-eyebrow">PLAN YOUR CONTENT</span>
                <h3>Content Planner</h3>
                <p>Organize your ideas and publish your daily topics.</p>
              </div>
              <span className="section-icon">✍️</span>
            </div>
            <TopicForm
              dailyTopics={dailyTopics}
              selectedDay={selectedDay}
              postingMode={postingMode}
              setPostingMode={setPostingMode}
              autoTopics={autoTopics}
              setAutoTopics={setAutoTopics}
              autoCampaign={autoCampaign}
              onStartAuto={startAutoSchedule}
              isStartingAuto={isStartingAuto}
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
          </section>

          <section id="history" className="history-section">
            <div className="section-heading">
              <div>
                <span className="section-eyebrow">YOUR CONTENT LIBRARY</span>
                <h3>Post History</h3>
                <p>Review, manage and export your saved topics.</p>
              </div>
              <span className="section-icon">📚</span>
            </div>
            <TopicHistory
              savedDays={savedDays}
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              onEdit={editSavedDay}
              onDelete={deleteSavedDay}
              onExport={handleExport}
            />
          </section>

          <div className="dashboard-end">
            <span>✦</span> Keep creating. Keep growing.
          </div>
        </main>
        <Footer />
      </div>
    </div>
  );
}

export default App;
