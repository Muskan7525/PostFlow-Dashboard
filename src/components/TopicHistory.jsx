
function TopicHistory({
  savedDays,
  searchTerm,
  setSearchTerm,
  onEdit,
  onDelete,
  onExport,
}) {
  const filteredDays = savedDays.filter((item) =>
    item.topics.some((topic) =>
      topic.toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  return (
    <section className="form-container">
      <div className="section-heading">
        <div>
          <span className="section-eyebrow">CONTENT LIBRARY</span>
          <h3>Daily Topics History</h3>
          <p>Manage and review your saved content.</p>
        </div>
        <span className="section-icon">📚</span>
      </div>

      <div className="history-toolbar">
        <input
          type="search"
          placeholder="🔍 Search topics..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />

        <button
          className="secondary-button"
          onClick={() => setSearchTerm("")}
        >
          Clear
        </button>

        <button className="primary-button" onClick={onExport}>
          ↓ Export Excel
        </button>
      </div>

      {filteredDays.length === 0 ? (
        <div className="empty-state">
          <span>📝</span>
          <h3>No topics found</h3>
          <p>
            {savedDays.length === 0
              ? "Start by adding your first daily topics."
              : "Try searching with another keyword."}
          </p>
        </div>
      ) : (
        filteredDays.map((item) => (
          <div className="history-card" key={item.id}>
            <div className="history-card-heading">
              <div>
                <h3>{item.day}</h3>
                <p>{item.date}</p>
              </div>

              <span className="topic-count">
                {item.topics.length} Topics
              </span>
            </div>

            <ol className="topic-list">
              {item.topics.map((topic, index) => (
                <li key={`${item.id}-${index}`}>{topic}</li>
              ))}
            </ol>

            <div className="history-actions">
              <button
                className="secondary-button"
                onClick={() => onEdit(item.id)}
              >
                ✏️ Edit
              </button>

              <button
                className="delete-button"
                onClick={() => onDelete(item.id)}
              >
                🗑 Delete
              </button>
            </div>
          </div>
        ))
      )}
    </section>
  );
}

export default TopicHistory;
