import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_URL } from '../config.js';
import Navbar from '../components/Navbar.jsx';

function StudentList({ token, onLogout }) {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchStudents(search, currentPage);
  }, [currentPage]);

  async function fetchStudents(searchTerm, page) {
    setLoading(true);
    setError('');

    try {
      const response = await axios.get(`${API_URL}/students`, {
        params: {
          search: searchTerm || undefined,
          page,
          limit: 5,
        },
      });

      setStudents(response.data.students);
      setTotalPages(response.data.totalPages);
    } catch (err) {
      setError('Failed to load students.');
    } finally {
      setLoading(false);
    }
  }

  function handleSearchChange(e) {
    const value = e.target.value;
    setSearch(value);
    setCurrentPage(1);
    fetchStudents(value, 1);
  }

  function goToPage(page) {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
  }

  return (
    <>
      <Navbar onLogout={onLogout} />
      <div className="page-content">
        <div className="student-list-page">
          <h2>Student List</h2>

          <input
            type="text"
            placeholder="Search by name..."
            value={search}
            onChange={handleSearchChange}
            style={{ marginBottom: '15px', width: '100%', height: '40px', border: '1px solid #2e2e2e', borderRadius: '8px', padding: '0 12px', background: '#121212', color: '#e5e5e5' }}
          />

          {loading && <p>Loading...</p>}
          {error && <p style={{ color: '#ef4444' }}>{error}</p>}

          {!loading && !error && students.length === 0 ? (
            <p>No students registered yet.</p>
          ) : (
            !loading &&
            !error && (
              <>
                <table>
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Course</th>
                      <th>Level</th>
                    </tr>
                  </thead>
                  <tbody>
                    {students.map((student, index) => (
                      <tr key={student.id}>
                        <td>{(currentPage - 1) * 5 + index + 1}</td>
                        <td>{student.name}</td>
                        <td>{student.email}</td>
                        <td>{student.course}</td>
                        <td>{student.level}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div className="pagination">
                  <button className="pagination-btn" onClick={() => goToPage(currentPage - 1)} disabled={currentPage === 1}>
                    Previous
                  </button>
                  <span className="pagination-info">Page {currentPage} of {totalPages}</span>
                  <button className="pagination-btn" onClick={() => goToPage(currentPage + 1)} disabled={currentPage === totalPages}>
                    Next
                  </button>
                </div>
              </>
            )
          )}
        </div>
      </div>
    </>
  );
}

export default StudentList;