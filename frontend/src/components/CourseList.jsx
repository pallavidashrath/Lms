import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

const API_BASE = 'http://localhost:5000';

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
        setError('Failed to load courses. Please make sure the backend server is running on port 5000.');
        setLoading(false);
      });
  }, []);

  if (loading) return <div style={{ padding: '20px' }}>Loading courses...</div>;
  if (error) return <div style={{ padding: '20px', color: 'red' }}>{error}</div>;

  return (
    <div style={{ padding: '20px' }}>
      <h1>Courses</h1>
      <div style={{ display: 'flex', flexWrap: 'wrap' }}>
        {courses.map(course => (
          <div key={course.id} style={{ border: '1px solid #ccc', margin: '10px', padding: '10px', width: '300px', borderRadius: '8px' }}>
            <img src={course.thumbnail} alt={course.title} style={{ width: '100%', height: '200px', objectFit: 'contain', background: '#f5f5f5', borderRadius: '4px' }} />
            <h3>{course.title}</h3>
            <p style={{ color: '#666' }}>by {course.instructor_name}</p>
            <p>{course.short_desc}</p>
            <p style={{ fontSize: '14px', color: '#888' }}>{course.total_lessons} lessons • {course.total_duration}</p>
            <Link to={`/course/${course.id}`} style={{ display: 'inline-block', marginTop: '10px', padding: '8px 16px', background: '#4CAF50', color: 'white', textDecoration: 'none', borderRadius: '4px' }}>View Details</Link>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CourseList;