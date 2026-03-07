import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

const API_BASE = '';

const CourseList = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    axios.get(`${API_BASE}/api/courses`)
      .then(res => {
        setCourses(res.data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Error fetching courses:', err);
        setError('Failed to load courses. Please make sure the backend server is running.');
        setLoading(false);
      });
  }, []);

  if (loading) return (
    <div className="loading-state">
      <div className="spinner"></div>
      <p>Discovering your future...</p>
    </div>
  );

  if (error) return (
    <div className="error-card glass-card">
      <span className="error-icon">⚠️</span>
      <p>{error}</p>
      <button onClick={() => window.location.reload()}>Try Again</button>
    </div>
  );

  return (
    <div className="course-explorer">
      <div className="hero-section">
        <h1 className="hero-title">Master New Skills <span className="text-gradient">Fast.</span></h1>
        <p className="hero-subtitle">Premium courses from world-class instructors. Start your journey today.</p>
      </div>

      <div className="course-grid">
        {courses.map(course => (
          <div key={course.id} className="course-card glass-card">
            <div className="card-image-wrap">
              <img src={course.thumbnail} alt={course.title} className="card-image" />
              <div className="card-overlay">
                <span className="card-tag">Online</span>
              </div>
            </div>

            <div className="card-content">
              <h3 className="card-title">{course.title}</h3>
              <p className="card-author">by {course.instructor_name}</p>
              <p className="card-desc">{course.short_desc}</p>

              <div className="card-meta">
                <span>📚 {course.total_lessons} Lessons</span>
                <span>⏱️ {course.total_duration}</span>
              </div>

              <Link to={`/course/${course.id}`} className="view-btn">
                View Course
              </Link>
            </div>
          </div>
        ))}
      </div>

      <style>{`
        .course-explorer {
          padding-top: 2rem;
        }
        .hero-section {
          text-align: center;
          margin-bottom: 4rem;
        }
        .hero-title {
          font-size: 3.5rem;
          margin-bottom: 1rem;
        }
        .text-gradient {
          background: linear-gradient(135deg, #60a5fa 0%, #a855f7 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        .hero-subtitle {
          font-size: 1.25rem;
          color: var(--text-muted);
          max-width: 600px;
          margin: 0 auto;
        }
        .course-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
          gap: 2.5rem;
        }
        .course-card {
          display: flex;
          flex-direction: column;
          height: 100%;
          position: relative;
        }
        .course-card:hover {
          transform: translateY(-10px);
          border-color: var(--primary);
        }
        .card-image-wrap {
          height: 200px;
          position: relative;
          background: #0f172a;
        }
        .card-image {
          width: 100%;
          height: 100%;
          object-fit: contain;
          padding: 1rem;
        }
        .card-tag {
          position: absolute;
          top: 1rem;
          right: 1rem;
          background: var(--primary);
          padding: 0.25rem 0.75rem;
          border-radius: 20px;
          font-size: 0.75rem;
          font-weight: 600;
        }
        .card-content {
          padding: 1.5rem;
          display: flex;
          flex-direction: column;
          flex-grow: 1;
        }
        .card-title {
          font-size: 1.25rem;
          margin-bottom: 0.5rem;
        }
        .card-author {
          font-size: 0.9rem;
          color: var(--accent);
          margin-bottom: 1rem;
          font-weight: 500;
        }
        .card-desc {
          font-size: 0.95rem;
          color: var(--text-muted);
          margin-bottom: 1.5rem;
          line-height: 1.5;
        }
        .card-meta {
          display: flex;
          justify-content: space-between;
          font-size: 0.85rem;
          color: var(--text-muted);
          margin-top: auto;
          margin-bottom: 1.5rem;
          padding-top: 1rem;
          border-top: 1px solid var(--glass-border);
        }
        .view-btn {
          display: block;
          text-align: center;
          padding: 0.75rem;
          background: var(--glass);
          border: 1px solid var(--glass-border);
          border-radius: 10px;
          color: white;
          font-weight: 600;
        }
        .view-btn:hover {
          background: var(--primary);
          border-color: var(--primary);
        }
        .loading-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          height: 400px;
          color: var(--text-muted);
        }
        .spinner {
          width: 40px;
          height: 40px;
          border: 4px solid var(--glass);
          border-top-color: var(--primary);
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin-bottom: 1rem;
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        .error-card {
          text-align: center;
          padding: 3rem;
          max-width: 500px;
          margin: 4rem auto;
        }
        .error-icon {
          font-size: 3rem;
          display: block;
          margin-bottom: 1rem;
        }
      `}</style>
    </div>
  );
};

export default CourseList;