import React, { useEffect, useState, useContext } from 'react';
import axios from 'axios';
import { useParams, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const API_BASE = '';

const LearningPage = () => {
  const { id } = useParams();
  const [course, setCourse] = useState(null);
  const [currentLesson, setCurrentLesson] = useState(null);
  const [progress, setProgress] = useState([]);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    if (user) {
      axios.get(`${API_BASE}/api/courses/${id}`).then(res => {
        setCourse(res.data);
        if (res.data.sections && res.data.sections.length > 0 && res.data.sections[0].lessons && res.data.sections[0].lessons.length > 0) {
          setCurrentLesson(res.data.sections[0].lessons[0]);
        }
      }).catch(err => console.error('Error fetching course:', err));

      axios.get(`${API_BASE}/api/progress/${id}`).then(res => setProgress(res.data)).catch(err => console.error('Error fetching progress:', err));
    }
  }, [id, user]);

  const handleLessonClick = (lesson) => {
    setCurrentLesson(lesson);
  };

  const handleComplete = async () => {
    if (!currentLesson) return;
    try {
      await axios.post(`${API_BASE}/api/progress`, { lessonId: currentLesson.id, completed: true });
      setProgress(prev => {
        const existing = prev.find(p => p.lesson_id === currentLesson.id);
        if (existing) {
          return prev.map(p => p.lesson_id === currentLesson.id ? { ...p, completed: 1 } : p);
        }
        return [...prev, { lesson_id: currentLesson.id, completed: 1 }];
      });
    } catch (err) {
      console.error('Error marking complete:', err);
    }
  };

  const getAllLessons = () => {
    if (!course || !course.sections) return [];
    return course.sections.flatMap(sec => sec.lessons || []);
  };

  const getProgressPercentage = () => {
    const allLessons = getAllLessons();
    if (allLessons.length === 0) return 0;
    const completedCount = progress.filter(p => p.completed).length;
    return Math.round((completedCount / allLessons.length) * 100);
  };

  const getCurrentIndex = () => {
    const lessons = getAllLessons();
    return lessons.findIndex(l => l.id === currentLesson?.id);
  };

  const handleNext = () => {
    const lessons = getAllLessons();
    const index = getCurrentIndex();
    if (index < lessons.length - 1) {
      setCurrentLesson(lessons[index + 1]);
    }
  };

  const handlePrev = () => {
    const lessons = getAllLessons();
    const index = getCurrentIndex();
    if (index > 0) {
      setCurrentLesson(lessons[index - 1]);
    }
  };

  if (!user) return (
    <div className="auth-notice glass-card">
      <h2>Restricted Content</h2>
      <p>Please login to access your learning dashboard and continue where you left off.</p>
      <Link to="/login"><button>Go to Login</button></Link>
    </div>
  );

  if (!course) return <div className="loading-bar"></div>;

  const lessons = getAllLessons();
  const currentIndex = getCurrentIndex();

  return (
    <div className="learning-experience">
      <div className="player-side">
        <div className="video-container glass-card">
          {currentLesson ? (
            <iframe
              width="100%"
              height="500"
              src={`https://www.youtube.com/embed/${currentLesson.youtube_url}?rel=0&modestbranding=1`}
              title={currentLesson.title}
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            ></iframe>
          ) : (
            <div className="video-placeholder">Select a lesson to start learning</div>
          )}
        </div>

        <div className="lesson-header">
          <h2 className="lesson-title">{currentLesson?.title || 'Welcome'}</h2>
          <div className="player-controls">
            <button onClick={handlePrev} disabled={currentIndex <= 0} className="secondary-btn">← Prev</button>
            <button onClick={handleComplete} className="complete-btn">
              {progress.find(p => p.lesson_id === currentLesson?.id && p.completed) ? 'Completed ✅' : 'Mark Complete'}
            </button>
            <button onClick={handleNext} disabled={currentIndex >= lessons.length - 1} className="secondary-btn">Next →</button>
          </div>
        </div>
      </div>

      <div className="curriculum-side glass-card">
        <div className="curriculum-header">
          <h3>Course Content</h3>
          <div className="progress-mini">
            <span>{getProgressPercentage()}% Complete</span>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${getProgressPercentage()}%` }}></div>
            </div>
          </div>
        </div>

        <div className="sections-list">
          {course.sections && course.sections.map(section => (
            <div key={section.id} className="section-group">
              <h4 className="section-title">{section.title}</h4>
              <div className="lessons-list">
                {section.lessons && section.lessons.map(lesson => {
                  const isCompleted = progress.find(p => p.lesson_id === lesson.id && p.completed);
                  const isActive = currentLesson && currentLesson.id === lesson.id;

                  return (
                    <div
                      key={lesson.id}
                      className={`lesson-item ${isActive ? 'active' : ''} ${isCompleted ? 'completed' : ''}`}
                      onClick={() => handleLessonClick(lesson)}
                    >
                      <span className="lesson-status">
                        {isCompleted ? '✅' : isActive ? '▶️' : '🔒'}
                      </span>
                      <span className="lesson-name">{lesson.title}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      <style>{`
        .learning-experience {
          display: grid;
          grid-template-columns: 1fr 350px;
          gap: 2rem;
          padding: 2rem 0;
          align-items: start;
        }
        .video-container {
          aspect-ratio: 16/9;
          background: #000;
          margin-bottom: 2rem;
        }
        .video-placeholder {
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--text-muted);
        }
        .lesson-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1rem 0;
        }
        .lesson-title {
          margin: 0;
          font-size: 1.5rem;
        }
        .player-controls {
          display: flex;
          gap: 1rem;
        }
        .secondary-btn {
          background: var(--glass);
          color: white;
          box-shadow: none;
          border: 1px solid var(--glass-border);
        }
        .complete-btn {
          background: linear-gradient(135deg, #10b981 0%, #059669 100%);
          box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
        }
        .curriculum-side {
          position: sticky;
          top: 100px;
          max-height: calc(100vh - 140px);
          display: flex;
          flex-direction: column;
        }
        .curriculum-header {
          padding: 1.5rem;
          border-bottom: 1px solid var(--glass-border);
        }
        .progress-mini {
          margin-top: 1rem;
          font-size: 0.85rem;
        }
        .progress-track {
          height: 6px;
          background: var(--glass);
          border-radius: 3px;
          margin-top: 0.5rem;
          overflow: hidden;
        }
        .progress-fill {
          height: 100%;
          background: var(--accent);
          transition: width 0.5s ease;
        }
        .sections-list {
          overflow-y: auto;
          flex-grow: 1;
        }
        .section-group {
          padding: 1rem 1.5rem;
        }
        .section-title {
          font-size: 0.9rem;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          color: var(--text-muted);
          margin-bottom: 1rem;
        }
        .lessons-list {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }
        .lesson-item {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 0.75rem 1rem;
          border-radius: 10px;
          cursor: pointer;
          font-size: 0.9rem;
          border: 1px solid transparent;
        }
        .lesson-item:hover {
          background: var(--glass);
        }
        .lesson-item.active {
          background: rgba(99, 102, 241, 0.15);
          border-color: var(--primary);
          color: var(--accent);
        }
        .lesson-item.completed {
          opacity: 0.8;
        }
        .auth-notice {
          max-width: 500px;
          margin: 100px auto;
          text-align: center;
          padding: 3rem;
        }
        @media (max-width: 1024px) {
          .learning-experience {
            grid-template-columns: 1fr;
          }
          .curriculum-side {
            position: relative;
            top: 0;
            max-height: none;
          }
        }
      `}</style>
    </div>
  );
};

export default LearningPage;