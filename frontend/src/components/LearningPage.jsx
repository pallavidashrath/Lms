import React, { useEffect, useState, useContext } from 'react';
import axios from 'axios';
import { useParams } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const API_BASE = 'http://localhost:5000';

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

  if (!user) return <div>Please login to access learning content.</div>;
  if (!course) return <div>Loading...</div>;

  return (
    <div style={{ display: 'flex' }}>
      <div style={{ width: '70%', padding: '20px' }}>
        {currentLesson && (
          <div>
            <iframe
              width="100%"
              height="400"
              src={`https://www.youtube.com/embed/${currentLesson.youtube_url}`}
              title={currentLesson.title}
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            ></iframe>
            <h2>{currentLesson.title}</h2>
            <div style={{ marginTop: '10px' }}>
              <button onClick={handlePrev} disabled={getCurrentIndex() === 0} style={{ marginRight: '10px' }}>Previous</button>
              <button onClick={handleNext} disabled={getCurrentIndex() === getAllLessons().length - 1} style={{ marginRight: '10px' }}>Next</button>
              <button onClick={handleComplete}>Mark as Completed</button>
            </div>
          </div>
        )}
      </div>
      <div style={{ width: '30%', padding: '20px', borderLeft: '1px solid #ccc' }}>
        <h3>Progress: {getProgressPercentage()}%</h3>
        <div style={{ height: '10px', background: '#ccc', marginBottom: '20px', borderRadius: '5px' }}>
          <div style={{ height: '100%', background: 'green', width: `${getProgressPercentage()}%`, borderRadius: '5px', transition: 'width 0.3s ease' }}></div>
        </div>
        <h3>Lessons</h3>
        {course.sections && course.sections.map(section => (
          <div key={section.id}>
            <h4>{section.title}</h4>
            {section.lessons && section.lessons.map(lesson => (
              <div
                key={lesson.id}
                style={{
                  padding: '8px',
                  cursor: 'pointer',
                  background: currentLesson && currentLesson.id === lesson.id ? '#e0e0ff' : progress.find(p => p.lesson_id === lesson.id && p.completed) ? 'lightgreen' : 'white',
                  borderBottom: '1px solid #eee'
                }}
                onClick={() => handleLessonClick(lesson)}
              >
                {progress.find(p => p.lesson_id === lesson.id && p.completed) ? '✅ ' : '📖 '}
                {lesson.title}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

export default LearningPage;