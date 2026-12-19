
function ProgressBar({ completed, total }) {
  const percentage = Math.min((completed / total) * 100, 100);

  return (
    <section className="progress-section">
      <div className="section-heading">
        <div>
          <h3>30 Days Progress</h3>
          <p>Track your posting consistency</p>
        </div>

        <strong>{Math.round(percentage)}%</strong>
      </div>

      <div
        className="progress-bar"
        role="progressbar"
        aria-valuenow={completed}
        aria-valuemin="0"
        aria-valuemax={total}
      >
        <div
          className="progress-fill"
          style={{ width: `${percentage}%` }}
        />
      </div>

      <p className="progress-caption">
        {completed} of {total} days completed
      </p>
    </section>
  );
}

export default ProgressBar;
