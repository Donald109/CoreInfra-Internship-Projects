import { useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import './App.css';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import RegisterStudent from './pages/RegisterStudent.jsx';
import StudentList from './pages/StudentList.jsx';

function App() {
  const [students, setStudents] = useState([]);

  function addStudent(newStudent) {
    setStudents([...students, newStudent]);
  }

  return (
    <div className="app">
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route
          path="/register"
          element={<RegisterStudent onAddStudent={addStudent} />}
        />
        <Route
          path="/students"
          element={<StudentList students={students} />}
        />
      </Routes>
    </div>
  );
}


export default App;