// frontend/src/components/AdminDashboard/AdminDashboard.js
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';

const AdminDashboard = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [editingStudent, setEditingStudent] = useState(null);
  const [formData, setFormData] = useState({ name: '', email: '', course: '' });
  const { logout } = useAuth();

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const token = localStorage.getItem('token');
        const config = {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
        };
        const response = await axios.get('http://localhost:5000/api/students', config);
        setStudents(response.data);
        setLoading(false);
      } catch (error) {
        console.log(error);
        setError('Failed to fetch students.');
        setLoading(false);
      }
    };
    fetchStudents();
  }, []);

  const handleDelete = async (studentId) => {
    try {
      const token = localStorage.getItem('token');
      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      };
      await axios.delete(`http://localhost:5000/api/students/${studentId}`, config);
      setStudents(students.filter(s => s._id !== studentId));
      setSuccess('Student deleted successfully!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Failed to delete student.');
    }
  };

  const handleEdit = (student) => {
    setEditingStudent(student._id);
    setFormData({
      name: student.name,
      email: student.email,
      course: student.course
    });
    setError('');
    setSuccess('');
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const config = {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      };
      const response = await axios.put('http://localhost:5000/api/students/profile', {
        ...formData,
        studentId: editingStudent
      }, config);
      
      // Update the student in the local state
      setStudents(students.map(s => 
        s._id === editingStudent ? response.data : s
      ));
      
      setEditingStudent(null);
      setError('');
      setSuccess('Student profile updated successfully!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error('Update error:', err);
      const errorMessage = err.response?.data?.message || 'Failed to update student profile.';
      setError(errorMessage);
    }
  };

  const handleCancel = () => {
    setEditingStudent(null);
    setFormData({ name: '', email: '', course: '' });
    setError('');
    setSuccess('');
  };

  if (loading) return <p>Loading...</p>;

  return (
    <div>
      <h2>Admin Dashboard</h2>
      <button onClick={logout}>Logout</button>
      {error && <p style={{ color: 'red', padding: '10px', backgroundColor: '#ffe6e6', border: '1px solid #ff9999', borderRadius: '4px' }}>{error}</p>}
      {success && <p style={{ color: 'green', padding: '10px', backgroundColor: '#e6ffe6', border: '1px solid #99ff99', borderRadius: '4px' }}>{success}</p>}
      <h3>All Students</h3>
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Course</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {students.map(student => (
            <tr key={student._id}>
              {editingStudent === student._id ? (
                <>
                  <td>
                    <input 
                      type="text" 
                      value={formData.name} 
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      style={{ width: '100%' }}
                    />
                  </td>
                  <td>
                    <input 
                      type="email" 
                      value={formData.email} 
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      style={{ width: '100%' }}
                    />
                  </td>
                  <td>
                    <input 
                      type="text" 
                      value={formData.course} 
                      onChange={(e) => setFormData({ ...formData, course: e.target.value })}
                      style={{ width: '100%' }}
                    />
                  </td>
                  <td>
                    <button onClick={handleUpdate} style={{ marginRight: '5px', backgroundColor: '#4CAF50', color: 'white', border: 'none', padding: '5px 10px', borderRadius: '3px' }}>Save</button>
                    <button onClick={handleCancel} style={{ backgroundColor: '#f44336', color: 'white', border: 'none', padding: '5px 10px', borderRadius: '3px' }}>Cancel</button>
                  </td>
                </>
              ) : (
                <>
                  <td>{student.name}</td>
                  <td>{student.email}</td>
                  <td>{student.course}</td>
                  <td>
                    <button onClick={() => handleEdit(student)} style={{ marginRight: '5px', backgroundColor: '#2196F3', color: 'white', border: 'none', padding: '5px 10px', borderRadius: '3px' }}>Edit</button>
                    <button onClick={() => handleDelete(student._id)} style={{ backgroundColor: '#f44336', color: 'white', border: 'none', padding: '5px 10px', borderRadius: '3px' }}>Delete</button>
                  </td>
                </>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default AdminDashboard;