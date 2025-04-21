import {
  BrowserRouter,
  Routes,
  Route,
  NavLink,
  useLocation,
  useNavigationType,
  createRoutesFromChildren,
  matchRoutes,
} from 'react-router-dom'
import './App.css'
import Home from './pages/Home'
import About from './pages/About'
import CreateUser from './pages/CreateUser'
import Login from './pages/Login'
import Profile from './pages/Profile'
import Messages from './pages/Messages'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import defaultIcon from './assets/icon.svg'
import 'overlayscrollbars/overlayscrollbars.css';
import { OverlayScrollbarsComponent } from "overlayscrollbars-react";
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/react';
import * as Sentry from "@sentry/react";
import { useEffect } from 'react';

Sentry.init({
  dsn: import.meta.env.VITE_SENTRY_DSN,
  tunnel: "/tunnel",
  integrations: [
    // Sentry.browserTracingIntegration(),
    Sentry.reactRouterV7BrowserTracingIntegration({
      useEffect,
      useLocation,
      useNavigationType,
      createRoutesFromChildren,
      matchRoutes,
    }),
  ],
  sendDefaultPii: true,
  tracesSampleRate: 1.0,
  tracePropagationTargets: ["localhost", /^\/api\//],
});

const SentryRoutes = Sentry.withSentryReactRouterV7Routing(Routes);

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
      <OverlayScrollbarsComponent
        options={{ overflow: {x: 'scroll', y: 'hidden'} }}>
        <div className="nav-scroll">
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
        <NavLink
          to="/messages"
          className={({ isActive }) => isActive ? 'active' : ''}
        >
          Messages
        </NavLink>
        {user ? (
          <>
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
      </div>
      </OverlayScrollbarsComponent>
      {user && (
        <NavLink
          to="/profile"
          className={({ isActive }) => `nav-profile ${isActive ? 'active' : ''}`}>
          <img
            src={user.icon || defaultIcon}
            alt="icon"
            className="nav-avatar"
          />
          <span>{user.displayName || user.name}</span>
        </NavLink>
      )}
    </nav>
  );
}

function CheckLocation() {
  // const location = useLocation();
  // useEffect(() => {
  //   Sentry.captureMessage(`Frontend: GET ${location.pathname}`, {
  //     level: 'info',
  //   })
  //   // console.log(`Location changed to: ${location.pathname}`);
  //   // alert(`Location changed to: ${location.pathname}`);
  // }, [location.pathname]);

  return null;
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <div>
          <Navigation />

        <main>
          <SentryRoutes>
          {/* <Routes> */}
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/create-user" element={<CreateUser />} />
            <Route path="/login" element={<Login />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/messages" element={<Messages />} />
            <Route path="*" element={<h2>404 Not Found</h2>} />
          {/* </Routes> */}
          </SentryRoutes>
        </main>
        <Analytics />
        <SpeedInsights />
        <CheckLocation />
        </div>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
