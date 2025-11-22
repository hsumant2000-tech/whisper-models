import { Routes, Route, Navigate } from 'react-router-dom';
import InterviewPage from './pages/InterviewPage';
import ConfigPage from './pages/ConfigPage';
import AdminPage from './pages/AdminPage';
import TrainingReviewPage from './pages/TrainingReviewPage';
import TrainingConfigPage from './pages/TrainingConfigPage';
import TrainingInterviewPage from './pages/TrainingInterviewPage';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/config" replace />} />
      <Route path="/interview/:configId" element={<InterviewPage />} />
      <Route path="/config" element={<ConfigPage />} />
      <Route path="/admin" element={<AdminPage />} />
      <Route path="/training-review" element={<TrainingReviewPage />} />
      <Route path="/training-config" element={<TrainingConfigPage />} />
      <Route path="/training-interview/:configId" element={<TrainingInterviewPage />} />
    </Routes>
  );
}

export default App;