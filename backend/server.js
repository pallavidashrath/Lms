const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const bodyParser = require('body-parser');

const app = express();
const PORT = 5000;
const SECRET_KEY = 'your_secret_key'; // In production, use env variable

app.use(cors());
app.use(bodyParser.json());

// Database setup
const db = new sqlite3.Database('./lms.db', (err) => {
  if (err) {
    console.error(err.message);
  }
  console.log('Connected to the SQLite database.');
});

// Helper to run SQL as a promise
function dbRun(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve({ lastID: this.lastID, changes: this.changes });
    });
  });
}

function dbGet(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
}

// Create tables and seed data
async function initializeDatabase() {
  try {
    await dbRun(`CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE,
      email TEXT UNIQUE,
      password TEXT,
      role TEXT DEFAULT 'student'
    )`);

    await dbRun(`CREATE TABLE IF NOT EXISTS courses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT,
      description TEXT,
      instructor_name TEXT,
      thumbnail TEXT,
      short_desc TEXT,
      total_lessons INTEGER,
      total_duration TEXT
    )`);

    await dbRun(`CREATE TABLE IF NOT EXISTS sections (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      course_id INTEGER,
      title TEXT,
      order_number INTEGER,
      FOREIGN KEY (course_id) REFERENCES courses (id)
    )`);

    await dbRun(`CREATE TABLE IF NOT EXISTS lessons (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      section_id INTEGER,
      title TEXT,
      order_number INTEGER,
      youtube_url TEXT,
      FOREIGN KEY (section_id) REFERENCES sections (id)
    )`);

    await dbRun(`CREATE TABLE IF NOT EXISTS enrollments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      course_id INTEGER,
      enrolled_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      last_watched_lesson_id INTEGER,
      FOREIGN KEY (user_id) REFERENCES users (id),
      FOREIGN KEY (course_id) REFERENCES courses (id),
      FOREIGN KEY (last_watched_lesson_id) REFERENCES lessons (id)
    )`);

    await dbRun(`CREATE TABLE IF NOT EXISTS progress (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      lesson_id INTEGER,
      completed BOOLEAN DEFAULT 0,
      watched_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users (id),
      FOREIGN KEY (lesson_id) REFERENCES lessons (id),
      UNIQUE(user_id, lesson_id)
    )`);

    // Check if sample data already exists
    const row = await dbGet('SELECT COUNT(*) as count FROM courses');
    if (row.count === 0) {
      console.log('Inserting sample data...');

      // Insert Java course
      const javaCourse = await dbRun(
        'INSERT INTO courses (title, description, instructor_name, thumbnail, short_desc, total_lessons, total_duration) VALUES (?, ?, ?, ?, ?, ?, ?)',
        ['Java Programming', 'Learn Java from basics to advanced. This comprehensive course covers variables, data types, control flow, object-oriented programming, and more.', 'John Doe', 'https://img.icons8.com/color/480/java-coffee-cup-logo--v1.png', 'Master Java programming from scratch', 4, '5 hours']
      );
      const javaSection1 = await dbRun('INSERT INTO sections (course_id, title, order_number) VALUES (?, ?, ?)', [javaCourse.lastID, 'Introduction to Java', 1]);
      const javaSection2 = await dbRun('INSERT INTO sections (course_id, title, order_number) VALUES (?, ?, ?)', [javaCourse.lastID, 'Object Oriented Programming', 2]);
      await dbRun('INSERT INTO lessons (section_id, title, order_number, youtube_url) VALUES (?, ?, ?, ?)', [javaSection1.lastID, 'What is Java?', 1, 'eIrMbAQSU34']);
      await dbRun('INSERT INTO lessons (section_id, title, order_number, youtube_url) VALUES (?, ?, ?, ?)', [javaSection1.lastID, 'Setting up Environment', 2, 'DrTGfyjN8ME']);
      await dbRun('INSERT INTO lessons (section_id, title, order_number, youtube_url) VALUES (?, ?, ?, ?)', [javaSection2.lastID, 'Classes and Objects', 1, 'IUqKuGNasdM']);
      await dbRun('INSERT INTO lessons (section_id, title, order_number, youtube_url) VALUES (?, ?, ?, ?)', [javaSection2.lastID, 'Inheritance', 2, 'zbYNOI0zHiI']);

      // Insert Python course
      const pythonCourse = await dbRun(
        'INSERT INTO courses (title, description, instructor_name, thumbnail, short_desc, total_lessons, total_duration) VALUES (?, ?, ?, ?, ?, ?, ?)',
        ['Python for Beginners', 'Introduction to Python programming language. Learn the basics of Python including syntax, data structures, functions, and file handling.', 'Jane Smith', 'https://img.icons8.com/color/480/python--v1.png', 'Start coding with Python today', 2, '4 hours']
      );
      const pythonSection = await dbRun('INSERT INTO sections (course_id, title, order_number) VALUES (?, ?, ?)', [pythonCourse.lastID, 'Python Basics', 1]);
      await dbRun('INSERT INTO lessons (section_id, title, order_number, youtube_url) VALUES (?, ?, ?, ?)', [pythonSection.lastID, 'Python Tutorial for Beginners', 1, 'kqtD5dpn9C8']);
      await dbRun('INSERT INTO lessons (section_id, title, order_number, youtube_url) VALUES (?, ?, ?, ?)', [pythonSection.lastID, 'Variables and Data Types', 2, 'cQT33yu9pY8']);

      // Insert ML course
      const mlCourse = await dbRun(
        'INSERT INTO courses (title, description, instructor_name, thumbnail, short_desc, total_lessons, total_duration) VALUES (?, ?, ?, ?, ?, ?, ?)',
        ['Machine Learning Basics', 'Fundamentals of Machine Learning. Understand supervised learning, unsupervised learning, neural networks, and practical applications.', 'Bob Johnson', 'https://img.icons8.com/color/480/artificial-intelligence.png', 'Dive into Machine Learning', 2, '6 hours']
      );
      const mlSection = await dbRun('INSERT INTO sections (course_id, title, order_number) VALUES (?, ?, ?)', [mlCourse.lastID, 'ML Introduction', 1]);
      await dbRun('INSERT INTO lessons (section_id, title, order_number, youtube_url) VALUES (?, ?, ?, ?)', [mlSection.lastID, 'What is Machine Learning?', 1, 'ukzFI9rgwfU']);
      await dbRun('INSERT INTO lessons (section_id, title, order_number, youtube_url) VALUES (?, ?, ?, ?)', [mlSection.lastID, 'Types of Machine Learning', 2, 'olFxW7kdtP8']);

      console.log('Sample data inserted successfully.');
    }
  } catch (err) {
    console.error('Database initialization error:', err);
  }
}

initializeDatabase();

// Middleware to verify JWT
const verifyToken = (req, res, next) => {
  const token = req.headers['authorization'];
  if (!token) return res.status(403).json({ error: 'No token provided' });

  jwt.verify(token, SECRET_KEY, (err, decoded) => {
    if (err) return res.status(401).json({ error: 'Failed to authenticate token' });
    req.userId = decoded.id;
    next();
  });
};

// Routes

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Backend is running' });
});

// Auth
app.post('/api/auth/register', async (req, res) => {
  const { username, email, password } = req.body;
  if (!username || !email || !password) {
    return res.status(400).json({ error: 'All fields are required' });
  }
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    db.run('INSERT INTO users (username, email, password) VALUES (?, ?, ?)', [username, email, hashedPassword], function (err) {
      if (err) {
        if (err.message.includes('UNIQUE constraint')) {
          return res.status(400).json({ error: 'Username or email already exists' });
        }
        return res.status(400).json({ error: err.message });
      }
      res.json({ id: this.lastID, message: 'Registration successful' });
    });
  } catch (err) {
    res.status(500).json({ error: 'Server error during registration' });
  }
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }
  db.get('SELECT * FROM users WHERE email = ?', [email], async (err, user) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    const token = jwt.sign({ id: user.id }, SECRET_KEY, { expiresIn: '24h' });
    res.json({ token, user: { id: user.id, username: user.username, role: user.role } });
  });
});

// Courses
app.get('/api/courses', (req, res) => {
  db.all('SELECT * FROM courses', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.get('/api/courses/:id', (req, res) => {
  const { id } = req.params;
  db.get('SELECT * FROM courses WHERE id = ?', [id], (err, course) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!course) return res.status(404).json({ error: 'Course not found' });

    // Get sections and lessons
    db.all('SELECT * FROM sections WHERE course_id = ? ORDER BY order_number', [id], (err, sections) => {
      if (err) return res.status(500).json({ error: err.message });

      if (!sections || sections.length === 0) {
        course.sections = [];
        return res.json(course);
      }

      const sectionPromises = sections.map(section => {
        return new Promise((resolve, reject) => {
          db.all('SELECT * FROM lessons WHERE section_id = ? ORDER BY order_number', [section.id], (err, lessons) => {
            if (err) reject(err);
            section.lessons = lessons || [];
            resolve(section);
          });
        });
      });
      Promise.all(sectionPromises).then(sectionsWithLessons => {
        course.sections = sectionsWithLessons;
        res.json(course);
      }).catch(err => res.status(500).json({ error: err.message }));
    });
  });
});

// Enrollment
app.post('/api/enroll', verifyToken, (req, res) => {
  const { courseId } = req.body;
  if (!courseId) {
    return res.status(400).json({ error: 'Course ID is required' });
  }
  // Check if already enrolled
  db.get('SELECT * FROM enrollments WHERE user_id = ? AND course_id = ?', [req.userId, courseId], (err, existing) => {
    if (err) return res.status(500).json({ error: err.message });
    if (existing) {
      return res.json({ id: existing.id, message: 'Already enrolled' });
    }
    db.run('INSERT INTO enrollments (user_id, course_id) VALUES (?, ?)', [req.userId, courseId], function (err) {
      if (err) return res.status(400).json({ error: err.message });
      res.json({ id: this.lastID, message: 'Enrolled successfully' });
    });
  });
});

// Check enrollment
app.get('/api/enrollment/:courseId', verifyToken, (req, res) => {
  const { courseId } = req.params;
  db.get('SELECT * FROM enrollments WHERE user_id = ? AND course_id = ?', [req.userId, courseId], (err, enrollment) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ enrolled: !!enrollment });
  });
});

// Progress
app.get('/api/progress/:courseId', verifyToken, (req, res) => {
  const { courseId } = req.params;
  db.all('SELECT lesson_id, completed FROM progress WHERE user_id = ? AND lesson_id IN (SELECT id FROM lessons WHERE section_id IN (SELECT id FROM sections WHERE course_id = ?))', [req.userId, courseId], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows || []);
  });
});

app.post('/api/progress', verifyToken, (req, res) => {
  const { lessonId, completed } = req.body;
  if (!lessonId) {
    return res.status(400).json({ error: 'Lesson ID is required' });
  }
  db.run('INSERT OR REPLACE INTO progress (user_id, lesson_id, completed) VALUES (?, ?, ?)', [req.userId, lessonId, completed ? 1 : 0], function (err) {
    if (err) return res.status(400).json({ error: err.message });
    // Update enrollment last watched
    db.run('UPDATE enrollments SET last_watched_lesson_id = ? WHERE user_id = ? AND course_id IN (SELECT course_id FROM sections WHERE id IN (SELECT section_id FROM lessons WHERE id = ?))', [lessonId, req.userId, lessonId]);
    res.json({ id: this.lastID, message: 'Progress updated' });
  });
});

// Get enrolled courses for user
app.get('/api/my-courses', verifyToken, (req, res) => {
  db.all('SELECT c.*, e.last_watched_lesson_id FROM courses c JOIN enrollments e ON c.id = e.course_id WHERE e.user_id = ?', [req.userId], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows || []);
  });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`API available at http://localhost:${PORT}/api`);
});