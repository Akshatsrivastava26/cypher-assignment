import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar/Navbar';
import AssignmentsPage from './pages/AssignmentsPage/AssignmentsPage';
import AttemptPage from './pages/AttemptPage/AttemptPage';

const App = () => {
  return (
    <div className="app">
      <Navbar />
      <main className="app__main">
        <Routes>
          <Route path="/" element={<AssignmentsPage />} />
          <Route path="/assignments/:slug" element={<AttemptPage />} />
          <Route
            path="*"
            element={
              <div className="not-found">
                <h2>404 – Page not found</h2>
              </div>
            }
          />
        </Routes>
      </main>
    </div>
  );
};

export default App;
