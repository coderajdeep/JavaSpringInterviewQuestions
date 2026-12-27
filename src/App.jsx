import { Routes, Route, NavLink, Link } from 'react-router-dom'
import { useApp } from './store/AppContext.jsx'
import Home from './pages/Home.jsx'
import Browse from './pages/Browse.jsx'
import Practice from './pages/Practice.jsx'
import Insights from './pages/Insights.jsx'
import Cheatsheet from './pages/Cheatsheet.jsx'
import Bookmarks from './pages/Bookmarks.jsx'

function TopBar() {
  const { theme, toggleTheme, bookmarkCount } = useApp()
  return (
    <header className="topbar">
      <div className="container topbar-inner">
        <Link to="/" className="brand">
          <span className="logo">☕</span>
          <span>
            Java + Spring Prep
            <small>2026 Interview Edition</small>
          </span>
        </Link>
        <nav className="nav">
          <NavLink to="/" end>Home</NavLink>
          <NavLink to="/browse">Browse</NavLink>
          <NavLink to="/practice">Practice</NavLink>
          <NavLink to="/insights"><span className="long">2026 </span>Insights</NavLink>
          <NavLink to="/cheatsheet">Cheatsheet</NavLink>
          <NavLink to="/bookmarks">★ {bookmarkCount > 0 ? bookmarkCount : ''}</NavLink>
          <button className="icon-btn" onClick={toggleTheme} title="Toggle theme" aria-label="Toggle theme">
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
        </nav>
      </div>
    </header>
  )
}

export default function App() {
  return (
    <div className="app">
      <TopBar />
      <main>
        <div className="container">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/browse" element={<Browse />} />
            <Route path="/browse/:collectionId" element={<Browse />} />
            <Route path="/practice" element={<Practice />} />
            <Route path="/practice/:collectionId" element={<Practice />} />
            <Route path="/insights" element={<Insights />} />
            <Route path="/cheatsheet" element={<Cheatsheet />} />
            <Route path="/bookmarks" element={<Bookmarks />} />
            <Route path="*" element={<Home />} />
          </Routes>
        </div>
      </main>
      <footer className="footer">
        <div className="container">
          <span>
            Built from a 2026 Java interview-prep pack · 1,980 questions across 5 libraries.
          </span>
          <span>Progress &amp; bookmarks stored locally in your browser.</span>
        </div>
      </footer>
    </div>
  )
}
