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
}) {
  const handleUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const validExtension = /\.(csv|xlsx|xls)$/i.test(file.name);

    if (!validExtension) {
      alert("Please upload a CSV or Excel file.");
      event.target.value = "";
      return;
    }

    importTopics(
      file,
      (topics) => {
        setDailyTopics(topics);
        alert("Topics loaded successfully!");
      },
      (message) => alert(message),
    );

    event.target.value = "";
  };

  return (
    <section className="form-container">
      <div className="section-heading">
        <div>
          <h3>Add Daily Topics</h3>
          <p>Plan your LinkedIn content for each day.</p>
        </div>
        <span className="section-icon">✍️</span>
      </div>

      <div className="method-buttons">
        <button
          className={method === "manual" ? "active" : ""}
          onClick={() => setMethod("manual")}
        >
          ✏️ Manual Entry
        </button>

        <button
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
              {dailyTopics.filter((topic) => topic.trim()).length} / 5 Topics
              Added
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
            >
              + Add Topic
            </button>

            <button
              className="primary-button"
              onClick={onSave}
              disabled={isPosting || dailyTopics.some((topic) => !topic.trim())}
              // disabled={dailyTopics.some((topic) => !topic.trim())}
            >
              {isPosting ? "Posting..." : "Save & Post to LinkedIn"}
            </button>
          </div>
        </>
      ) : (
        <div className="upload-area">
          <div className="upload-icon">📂</div>
          <h3>Upload your topics</h3>
          <p>Choose a CSV or Excel file containing up to 5 topics.</p>

          <input type="file" accept=".csv,.xlsx,.xls" onChange={handleUpload} />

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
            disabled={isPosting || dailyTopics.some((topic) => !topic.trim())}
            // disabled={dailyTopics.length === 0 || dailyTopics.some((topic) => !topic.trim()) }
          >
            Save & Post to LinkedIn
          </button>
        </div>
      )}
    </section>
  );
}

export default TopicForm;
