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
        <div>
          <nav style={{ padding: '10px', borderBottom: '1px solid #ccc' }}>
            <Link to="/">Home</Link> | 
            <AuthContext.Consumer>
              {({ user, logout }) => (
                user ? (
                  <>
                    <span> Welcome {user.username} </span>
                    <button onClick={logout}>Logout</button>
                  </>
                ) : (
                  <>
                    <Link to="/login">Login</Link> | <Link to="/register">Register</Link>
                  </>
                )
              )}
            </AuthContext.Consumer>
          </nav>
          <Routes>
            <Route path="/" element={<CourseList />} />
            <Route path="/course/:id" element={<CourseDetails />} />
            <Route path="/learn/:id" element={<LearningPage />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
