import Navbar from '../components/Navbar.jsx';

function StudentList({ students }) {
  return (
    <>
      <Navbar />
      <div className="page-content">
        <div className="student-list-page">
          <h2>Student List</h2>

          {students.length === 0 ? (
            <p>No students registered yet.</p>
          ) : (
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
                    <td>{index + 1}</td>
                    <td>{student.name}</td>
                    <td>{student.email}</td>
                    <td>{student.course}</td>
                    <td>{student.level}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </>
  );
}

export default StudentList;