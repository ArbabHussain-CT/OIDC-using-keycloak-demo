import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

interface Course {
  id: string;
  title: string;
  category: string;
  duration: string;
  studentsCount: number;
}

const INITIAL_COURSES: Course[] = [
  { id: 'c1', title: 'Corporate Security & Compliance 2026', category: 'Security', duration: '2 hours', studentsCount: 48 },
  { id: 'c2', title: 'Keycloak OIDC & OAuth2 Architecture', category: 'Engineering', duration: '4 hours', studentsCount: 29 },
  { id: 'c3', title: 'Executive Management & Leadership', category: 'Leadership', duration: '6 hours', studentsCount: 14 },
];

export const AdminPanel: React.FC = () => {
  const { hasRole, user } = useAuth();
  const isAdmin = hasRole('lms-admin');
  const [courses, setCourses] = useState<Course[]>(INITIAL_COURSES);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('Engineering');

  if (!isAdmin) {
    return (
      <div className="card restricted-card">
        <div className="restricted-badge">
          <span className="icon">🔒</span>
          <div>
            <h4>Admin Panel Restricted</h4>
            <p>
              Your account (<strong>{user?.username}</strong>) does not have the <code>lms-admin</code> role.
              To manage courses, sign in as <strong>Bob</strong> (<code>bob / password123</code>).
            </p>
          </div>
        </div>
      </div>
    );
  }

  const handleAddCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const newCourse: Course = {
      id: `c-${Date.now()}`,
      title: newTitle.trim(),
      category: newCategory,
      duration: '3 hours',
      studentsCount: 1,
    };
    setCourses([newCourse, ...courses]);
    setNewTitle('');
  };

  return (
    <div className="card admin-card">
      <div className="admin-header">
        <div className="admin-badge-title">
          <span className="badge-admin">LMS Administrator</span>
          <h3>Course Publishing & Management</h3>
        </div>
        <span className="text-muted">Role: <code>lms-admin</code> verified</span>
      </div>

      <form onSubmit={handleAddCourse} className="admin-form">
        <input
          type="text"
          placeholder="New Course Title (e.g., Cloud Architecture 101)"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          className="form-input"
        />
        <select
          value={newCategory}
          onChange={(e) => setNewCategory(e.target.value)}
          className="form-select"
        >
          <option value="Engineering">Engineering</option>
          <option value="Security">Security</option>
          <option value="Leadership">Leadership</option>
          <option value="Design">Design</option>
        </select>
        <button type="submit" className="btn btn-primary">
          Publish Course
        </button>
      </form>

      <div className="admin-course-list">
        <h4>Published Courses ({courses.length})</h4>
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Category</th>
                <th>Duration</th>
                <th>Enrolled</th>
              </tr>
            </thead>
            <tbody>
              {courses.map((c) => (
                <tr key={c.id}>
                  <td><strong>{c.title}</strong></td>
                  <td><span className="category-tag">{c.category}</span></td>
                  <td>{c.duration}</td>
                  <td>{c.studentsCount} learners</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
