import React from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { ArchiveProvider } from './context/archivecontext'
import Sidebar from './components/sidebar'
import Header from './components/navbar'
import Scriptorium from './pages/scriptorium'
import Studies from './pages/studies'
import Clauses from './pages/clauses'
import Labours from './pages/labours'
import Review from './pages/review'
import Assistant from './pages/assistant'
import SubjectPage from './pages/subjectpage'
import ClauseWorkplace from './components/clauseworkplace'

function App() {
  return (
    <ArchiveProvider>
      <Router>
        <div className="flex min-h-screen bg-(--neutral)">
          <Sidebar />
          <div className="flex flex-col flex-1">
            <Header />
            <main className="flex-1 p-8">
              <Routes>
                <Route path="/" element={<Scriptorium />} />
                <Route path="/scriptorium" element={<Scriptorium />} />
                <Route path="/studies" element={<Studies />} />
                <Route path='/clauses' element={<Clauses />} />
                <Route path="/labours" element={<Labours />} />
                <Route path="/review" element={<Review />} />
                <Route path="/assistant" element={<Assistant />} />
                <Route path="/studies/:id" element={<SubjectPage />} />
                <Route path="/studies/:id/clause/:topicIndex" element={<ClauseWorkplace />} />
                <Route path="/labours" element={<Labours />} />
              </Routes>
            </main>
          </div>
        </div>
      </Router>
    </ArchiveProvider>
  )
}

export default App