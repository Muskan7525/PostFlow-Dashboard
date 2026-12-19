
function Header({ darkMode, onToggleTheme }) {
  return (
    <header className="app-header">
      <div className="brand">
        <div className="brand-logo">P</div>
        <div>
          <h2>PostFlow</h2>
          <p>LinkedIn Automation</p>
        </div>
      </div>

      <button className="theme-button" onClick={onToggleTheme}>
        {darkMode ? "☀️ Light Mode" : "🌙 Dark Mode"}
      </button>
    </header>
  );
}

export default Header;
