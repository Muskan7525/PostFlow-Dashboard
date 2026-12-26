import { importTopics } from "../utils/excel";

function TopicForm({
  dailyTopics,
  selectedDay,
  savedDays,
  method,
  setMethod,
  onTopicChange,
  onAddTopic,
  onDeleteTopic,
  onSave,
  setDailyTopics,
  isPosting,
  postingMode,
  setPostingMode,
  autoTopics,
  setAutoTopics,
  autoCampaign,
  onStartAuto,
  isStartingAuto,
}) {
  const handleUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;
    if (!/\.(csv|xlsx|xls)$/i.test(file.name)) {
      alert("Please upload a CSV or Excel file.");
      event.target.value = "";
      return;
    }
    const limit = postingMode === "auto" ? 30 : 5;
    importTopics(
      file,
      (topics) => {
        if (postingMode === "auto") {
          const next = Array(30).fill("");
          topics.forEach((topic, index) => {
            if (index < 30) next[index] = topic;
          });
          setAutoTopics(next);
        } else {
          setDailyTopics(topics);
        }
        alert("Topics loaded successfully!");
      },
      (message) => alert(message),
      limit,
    );
    event.target.value = "";
  };

  const filledAutoTopics = autoTopics.filter((topic) => topic.trim()).length;

  return (
    <section className="form-container">
      <div className="section-heading">
        <div>
          <span className="section-eyebrow">CREATE CONTENT</span>
          <h3>Choose your publishing mode</h3>
          <p>Schedule 30 daily posts or publish a topic whenever you want.</p>
        </div>
        <span className="section-icon">✍️</span>
      </div>

      <div className="posting-mode-grid">
        <button
          type="button"
          className={`posting-mode-card ${postingMode === "auto" ? "selected" : ""}`}
          onClick={() => setPostingMode("auto")}
        >
          <span className="mode-card-icon">⚡</span>
          <strong>Auto Mode</strong>
          <small>30 days · 1 post per day</small>
          <span className="mode-card-note">
            Set topics once. n8n publishes on schedule.
          </span>
        </button>
        <button
          type="button"
          className={`posting-mode-card ${postingMode === "manual" ? "selected" : ""}`}
          onClick={() => setPostingMode("manual")}
        >
          <span className="mode-card-icon">✏️</span>
          <strong>Manual Mode</strong>
          <small>Your topic · Your timing</small>
          <span className="mode-card-note">
            Choose a topic and trigger a post yourself.
          </span>
        </button>
      </div>

      {postingMode === "auto" ? (
        <div className="auto-mode-panel">
          <div className="auto-panel-heading">
            <div>
              <span className="section-eyebrow">30-DAY CONTENT PLAN</span>
              <h3>Prepare your daily topics</h3>
            </div>
            <span className="auto-count">{filledAutoTopics}/30</span>
          </div>
          <div className="topic-counter">
            <span>{filledAutoTopics} of 30 topics ready</span>
            <span>One topic each day</span>
          </div>
          <div className="auto-topic-grid">
            {autoTopics.map((topic, index) => (
              <label className="auto-topic-row" key={index}>
                <span>Day {index + 1}</span>
                <input
                  value={topic}
                  onChange={(e) =>
                    setAutoTopics((previous) =>
                      previous.map((item, i) =>
                        i === index ? e.target.value : item,
                      ),
                    )
                  }
                  placeholder={`Enter topic for Day ${index + 1}`}
                />
              </label>
            ))}
          </div>
          <div className="upload-area auto-upload">
            <strong>Have your 30 topics in a file?</strong>
            <p>
              Upload CSV or Excel with one topic per row (first row may be a
              heading).
            </p>
            <input
              type="file"
              accept=".csv,.xlsx,.xls"
              onChange={handleUpload}
            />
          </div>
          {autoCampaign?.status === "active" && (
            <p className="campaign-status">
              Auto campaign started locally. Verify the n8n execution and
              schedule before relying on daily publishing.
            </p>
          )}
          <button
            type="button"
            className="primary-button auto-start-button"
            onClick={onStartAuto}
            disabled={
              isStartingAuto ||
              filledAutoTopics !== 30 ||
              autoCampaign?.status === "active"
            }
          >
            {isStartingAuto
              ? "Starting schedule..."
              : autoCampaign?.status === "active"
                ? "30-Day Campaign Started"
                : "🚀 Start 30-Day Auto Posting"}
          </button>
          <p className="form-hint">
            Auto Mode will be enabled after the n8n daily queue and Schedule
            Trigger are configured. Your browser will not need to stay open.
          </p>
        </div>
      ) : (
        <>
          <div className="method-buttons">
            <button
              type="button"
              className={method === "manual" ? "active" : ""}
              onClick={() => setMethod("manual")}
            >
              ✏️ Enter Topic
            </button>
            <button
              type="button"
              className={method === "upload" ? "active" : ""}
              onClick={() => setMethod("upload")}
            >
              📁 Upload Excel / CSV
            </button>
          </div>
          {method === "manual" ? (
            <>
              <label>Select Day</label>
              <select
                value={selectedDay}
                onChange={(e) => onTopicChange("day", e.target.value)}
              >
                {Array.from({ length: 30 }, (_, index) => {
                  const day = `Day ${index + 1}`;
                  const isSaved = savedDays.some((item) => item.day === day);
                  return (
                    <option key={day} value={day} disabled={isSaved}>
                      {day} {isSaved ? "(Saved)" : ""}
                    </option>
                  );
                })}
              </select>
              <div className="topic-counter">
                <span>
                  {dailyTopics.filter((topic) => topic.trim()).length} / 5
                  Topics Added
                </span>
                <span>{5 - dailyTopics.length} Fields Available</span>
              </div>
              {dailyTopics.map((topic, index) => (
                <div className="topic-input-row" key={index}>
                  <div className="topic-input">
                    <label>Topic {index + 1}</label>
                    <input
                      value={topic}
                      onChange={(e) => onTopicChange(index, e.target.value)}
                      placeholder={`Enter topic ${index + 1}`}
                    />
                  </div>
                  <button
                    className="delete-button"
                    onClick={() => onDeleteTopic(index)}
                    type="button"
                  >
                    Remove
                  </button>
                </div>
              ))}
              <div className="form-actions">
                <button
                  className="secondary-button"
                  onClick={onAddTopic}
                  disabled={dailyTopics.length >= 5}
                  type="button"
                >
                  + Add Topic
                </button>
                <button
                  className="primary-button"
                  onClick={onSave}
                  disabled={
                    isPosting || dailyTopics.some((topic) => !topic.trim())
                  }
                  type="button"
                >
                  {isPosting ? "Sending..." : "🚀 Generate & Publish Post"}
                </button>
              </div>
            </>
          ) : (
            <div className="upload-area">
              <div className="upload-icon">📂</div>
              <h3>Upload your topics</h3>
              <p>Choose a CSV or Excel file containing up to 5 topics.</p>
              <input
                type="file"
                accept=".csv,.xlsx,.xls"
                onChange={handleUpload}
              />
              <div className="upload-preview">
                <strong>Topics Preview</strong>
                {dailyTopics.map((topic, index) => (
                  <p key={index}>
                    {index + 1}. {topic || "Empty topic"}
                  </p>
                ))}
              </div>
              <button
                className="primary-button"
                onClick={onSave}
                disabled={
                  isPosting || dailyTopics.some((topic) => !topic.trim())
                }
                type="button"
              >
                {isPosting ? "Sending..." : "🚀 Generate & Publish Post"}
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}

export default TopicForm;
