import React, { useEffect, useState, useContext } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const API_BASE = 'http://localhost:5000';

const CourseDetails = () => {
  const { id } = useParams();
  const [course, setCourse] = useState(null);
  const [error, setError] = useState(null);
  const { user, token } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    axios.get(`${API_BASE}/api/courses/${id}`)
      .then(res => setCourse(res.data))
      .catch(err => {
        console.error('Error fetching course:', err);
        setError('Failed to load course details.');
      });
  }, [id]);

  const handleEnroll = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    try {
      await axios.post(`${API_BASE}/api/enroll`, { courseId: id }, {
        headers: { Authorization: token }
      });
      navigate(`/learn/${id}`);
    } catch (err) {
      console.error('Enrollment error:', err);
      // If already enrolled, still navigate to the learning page
      if (err.response && err.response.status === 400) {
        navigate(`/learn/${id}`);
      } else {
        alert('Enrollment failed. Please try again.');
      }
    }
  };

  if (error) return <div>{error}</div>;
  if (!course) return <div>Loading...</div>;

  return (
    <div style={{ padding: '20px' }}>
      <h1>{course.title}</h1>
      <p><strong>Instructor:</strong> {course.instructor_name}</p>
      <p>{course.description}</p>
      <p><strong>Total lessons:</strong> {course.total_lessons}</p>
      <p><strong>Total duration:</strong> {course.total_duration}</p>

      {course.sections && course.sections.length > 0 && (
        <div style={{ marginTop: '20px' }}>
          <h3>Course Content</h3>
          {course.sections.map(section => (
            <div key={section.id} style={{ marginBottom: '10px' }}>
              <h4>{section.title}</h4>
              <ul>
                {section.lessons && section.lessons.map(lesson => (
                  <li key={lesson.id}>{lesson.title}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}

      <button onClick={handleEnroll} style={{ marginTop: '20px', padding: '10px 20px', fontSize: '16px', cursor: 'pointer' }}>
        {user ? 'Enroll & Start Learning' : 'Login to Enroll'}
      </button>
    </div>
  );
};

export default CourseDetails;