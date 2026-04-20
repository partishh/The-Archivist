import { BrowserRouter as Router, Navigate, Route, Routes } from 'react-router-dom';
import { ArchiveProvider } from './context/archivecontext';
import { AuthProvider } from './context/authcontext';
import ProtectedRoute from './components/protectedroute';
import Sidebar from './components/sidebar';
import Header from './components/navbar';
import Scriptorium from './pages/scriptorium';
import Studies from './pages/studies';
import Clauses from './pages/clauses';
import Labours from './pages/labours';
import Review from './pages/review';
import Assistant from './pages/assistant';
import SubjectPage from './pages/subjectpage';
import ClauseWorkplace from './components/clauseworkplace';
import Landing from './pages/landing';
import Login from './pages/login';
import Signup from './pages/signup';

function AppShell() {
  return (
    <div className="flex min-h-screen bg-(--neutral)">
      <Sidebar />
      <div className="flex flex-col flex-1">
        <Header />
        <main className="flex-1 p-8">
          <Routes>
            <Route path="/scriptorium" element={<Scriptorium />} />
            <Route path="/studies" element={<Studies />} />
            <Route path="/clauses" element={<Clauses />} />
            <Route path="/labours" element={<Labours />} />
            <Route path="/review" element={<Review />} />
            <Route path="/assistant" element={<Assistant />} />
            <Route path="/studies/:id" element={<SubjectPage />} />
            <Route path="/studies/:id/clause/:topicIndex" element={<ClauseWorkplace />} />
            <Route path="*" element={<Navigate to="/scriptorium" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <ArchiveProvider>
        <Router>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route
              path="/*"
              element={(
                <ProtectedRoute>
                  <AppShell />
                </ProtectedRoute>
              )}
            />
          </Routes>
        </Router>
      </ArchiveProvider>
    </AuthProvider>
  );
}

export default App;