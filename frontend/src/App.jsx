import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import CourseList from './components/CourseList';
import CourseDetails from './components/CourseDetails';
import LearningPage from './components/LearningPage';
import Login from './components/Login';
import Register from './components/Register';
import './App.css';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="app-shell">
          <nav className="navbar">
            <div className="nav-container">
              <Link to="/" className="logo">
                <span className="logo-icon">🎓</span>
                <span className="logo-text">KodFlex LMS</span>
              </Link>

              <div className="nav-links">
                <Link to="/">Explore Courses</Link>
                <AuthContext.Consumer>
                  {({ user, logout }) => (
                    user ? (
                      <div className="user-nav">
                        <span className="user-badge">@{user.username}</span>
                        <button className="logout-btn" onClick={logout}>Logout</button>
                      </div>
                    ) : (
                      <div className="auth-links">
                        <Link to="/login" className="login-link">Login</Link>
                        <Link to="/register" className="register-btn">Get Started</Link>
                      </div>
                    )
                  )}
                </AuthContext.Consumer>
              </div>
            </div>
          </nav>

          <main className="container">
            <Routes>
              <Route path="/" element={<CourseList />} />
              <Route path="/course/:id" element={<CourseDetails />} />
              <Route path="/learn/:id" element={<LearningPage />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
            </Routes>
          </main>

          <footer className="footer">
            <p>&copy; 2024 KodFlex Learning. Elevate your skills.</p>
          </footer>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
