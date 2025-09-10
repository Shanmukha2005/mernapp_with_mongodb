// frontend/src/components/StudentDashboard/StudentDashboard.js
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';

const StudentDashboard = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const { logout } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', course: '' });

  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem('token');
      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      };
      const response = await axios.get('http://localhost:5000/api/students/profile', config);
      setProfile(response.data);
      setFormData(response.data);
      setLoading(false);
    } catch (err) {
      console.error('Profile fetch error:', err);
      setError('Failed to fetch profile.');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleUpdate = async (e) => {
    e.preventDefault();
    setIsUpdating(true);
    try {
      const token = localStorage.getItem('token');
      const config = {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      };
      console.log('Sending profile update request to:', 'http://localhost:5000/api/students/profile');
      console.log('Request data:', formData);
      const response = await axios.put('http://localhost:5000/api/students/profile', formData, config);
      console.log('Profile update response:', response.data);
      
      // Update both profile and formData states
      setProfile(response.data);
      setFormData(response.data);
      setIsEditing(false);
      setError(''); // Clear any previous errors
      setSuccess('Profile updated successfully!');
      
      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error('Profile update error:', err);
      const errorMessage = err.response?.data?.message || 'Failed to update profile. Please try again.';
      setError(errorMessage);
      setSuccess(''); // Clear any success messages
    } finally {
      setIsUpdating(false);
    }
  };

  if (loading) return <p>Loading...</p>;

  return (
    <div>
      <h2>Student Dashboard</h2>
      <button onClick={logout}>Logout</button>
      {error && <p style={{ color: 'red', padding: '10px', backgroundColor: '#ffe6e6', border: '1px solid #ff9999', borderRadius: '4px' }}>{error}</p>}
      {success && <p style={{ color: 'green', padding: '10px', backgroundColor: '#e6ffe6', border: '1px solid #99ff99', borderRadius: '4px' }}>{success}</p>}
      <h3>My Profile</h3>
      {isEditing ? (
        <form onSubmit={handleUpdate}>
          <div>
            <label>Name</label>
            <input type="text" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
          </div>
          <div>
            <label>Email</label>
            <input type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
          </div>
          <div>
            <label>Course</label>
            <input type="text" value={formData.course} onChange={(e) => setFormData({ ...formData, course: e.target.value })} />
          </div>
          <button type="submit" disabled={isUpdating} style={{ backgroundColor: isUpdating ? '#ccc' : '#4CAF50', color: 'white', border: 'none', padding: '8px 16px', borderRadius: '4px', marginRight: '10px' }}>
            {isUpdating ? 'Updating...' : 'Save Changes'}
          </button>
          <button type="button" onClick={() => {
            setIsEditing(false);
            setError('');
            setSuccess('');
          }} style={{ backgroundColor: '#f44336', color: 'white', border: 'none', padding: '8px 16px', borderRadius: '4px' }}>Cancel</button>
        </form>
      ) : (
        <div>
          <p><strong>Name:</strong> {profile.name}</p>
          <p><strong>Email:</strong> {profile.email}</p>
          <p><strong>Course:</strong> {profile.course}</p>
          <p><strong>Enrollment Date:</strong> {new Date(profile.enrollmentDate).toLocaleDateString()}</p>
          <div style={{ marginTop: '10px' }}>
            <button onClick={() => {
              setIsEditing(true);
              setError('');
              setSuccess('');
            }} style={{ backgroundColor: '#2196F3', color: 'white', border: 'none', padding: '8px 16px', borderRadius: '4px' }}>Update Profile</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentDashboard;