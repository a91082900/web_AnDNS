import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom'
import './App.css'
import Home from './pages/Home'
import About from './pages/About'
import Users from './pages/Users'
import CreateUser from './pages/CreateUser'
import Login from './pages/Login'
import Profile from './pages/Profile'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import defaultIcon from './assets/icon.svg'

function Navigation() {
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('登出失敗:', error);
    }
  };

  return (
    <nav>
      <NavLink
        to="/"
        className={({ isActive }) => isActive ? 'active' : ''}
      >
        Home
      </NavLink>
      <NavLink
        to="/about"
        className={({ isActive }) => isActive ? 'active' : ''}
      >
        About
      </NavLink>
      {user ? (
        <>
          <NavLink
            to="/users"
            className={({ isActive }) => isActive ? 'active' : ''}
          >
            Users
          </NavLink>
          <button onClick={handleLogout} className="nav-button">
            登出
          </button>
        </>
      ) : (
        <>
          <NavLink
            to="/create-user"
            className={({ isActive }) => isActive ? 'active' : ''}
          >
            Create User
          </NavLink>
          <NavLink
            to="/login"
            className={({ isActive }) => isActive ? 'active' : ''}
          >
            Login
          </NavLink>
        </>
      )}
      {user && (
        <NavLink
          to="/profile"
          className={({ isActive }) => `nav-profile ${isActive ? 'active' : ''}`}
          style={{ marginLeft: 'auto' }}
        >
          <img
            src={user.icon || defaultIcon}
            alt="icon"
            className="nav-avatar"
          />
          <span>{user.display_name || user.name}</span>
        </NavLink>
      )}
    </nav>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <div>
          <Navigation />

        <main>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/users" element={<Users />} />
            <Route path="/create-user" element={<CreateUser />} />
            <Route path="/login" element={<Login />} />
            <Route path="/profile" element={<Profile />} />
          </Routes>
        </main>
        </div>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
