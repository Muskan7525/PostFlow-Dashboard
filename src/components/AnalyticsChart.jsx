
function AnalyticsChart({ savedDays = [] }) {
  const data = savedDays.slice(-7);

  const maxTopics = Math.max(
    ...data.map((item) => item.topics?.length || 0),
    5
  );

  return (
    <section className="analytics-card">
      <div className="analytics-heading">
        <div>
          <span className="analytics-label">PERFORMANCE</span>
          <h2>Publishing Analytics</h2>
          <p>Your content activity over the last 7 saved days</p>
        </div>

        <div className="analytics-badge">
          <span className="live-dot"></span>
          Live Data
        </div>
      </div>

      {data.length === 0 ? (
        <div className="analytics-empty">
          <span>📊</span>
          <h3>No analytics yet</h3>
          <p>Save your first topics to see your performance here.</p>
        </div>
      ) : (
        <>
          <div className="analytics-summary">
            <div>
              <span>Total Published Topics</span>
              <h3>
                {data.reduce(
                  (sum, item) => sum + (item.topics?.length || 0),
                  0
                )}
              </h3>
            </div>

            <div>
              <span>Active Days</span>
              <h3>{data.length}</h3>
            </div>

            <div>
              <span>Daily Average</span>
              <h3>
                {(
                  data.reduce(
                    (sum, item) => sum + (item.topics?.length || 0),
                    0
                  ) / data.length
                ).toFixed(1)}
              </h3>
            </div>
          </div>

          <div className="chart-area">
            <div className="chart-y-labels">
              {[5, 4, 3, 2, 1, 0].map((num) => (
                <span key={num}>{num}</span>
              ))}
            </div>

            <div className="chart-bars">
              {data.map((item, index) => {
                const count = item.topics?.length || 0;
                const height = (count / maxTopics) * 100;

                return (
                  <div className="chart-column" key={item.id || index}>
                    <div className="chart-bar-wrapper">
                      <span className="bar-value">{count}</span>
                      <div
                        className={`chart-bar bar-${index % 7}`}
                        style={{ height: `${height}%` }}
                        title={`${count} topics`}
                      />
                    </div>

                    <span className="chart-day">
                      Day {item.day}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </section>
  );
}

export default AnalyticsChart;
