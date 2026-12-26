
function Header({ darkMode, onToggleTheme }) {
  return (
    <header className="app-header">
      <button className="theme-button" onClick={onToggleTheme}>
        {darkMode ? "☀️ Light Mode" : "🌙 Dark Mode"}
      </button>
    </header>
  );
}

export default Header;
