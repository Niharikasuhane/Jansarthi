import { AnimatePresence, MotionConfig } from 'framer-motion';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { LanguageProvider } from './context/LanguageContext';
import { UserProvider } from './context/UserContext';
import Layout from './components/Layout';
import ErrorBoundary from './components/ErrorBoundary';
import { PageTransition } from './components/MotionPrimitives';
import HomeLanding from './pages/HomeLanding';
import ExploreSchemes from './pages/ExploreSchemes';
import Scholarships from './pages/Scholarships';
import SchemeDetail from './pages/SchemeDetail';
import StateSelection from './pages/StateSelection';
import Login from './pages/Login';
import Register from './pages/Register';

function AnimatedRoutes() {
  const location = useLocation();

  return (
    <ErrorBoundary>
      <AnimatePresence mode="wait">
        <PageTransition key={location.pathname}>
          <Routes location={location}>
            <Route path="/" element={<HomeLanding />} />
            <Route path="/explore" element={<ExploreSchemes />} />
            <Route path="/scholarships" element={<Scholarships />} />
            <Route path="/schemes/:id" element={<SchemeDetail />} />
            <Route path="/states" element={<StateSelection />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </PageTransition>
      </AnimatePresence>
    </ErrorBoundary>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <LanguageProvider>
        <UserProvider>
          <BrowserRouter>
            <Layout>
              <AnimatedRoutes />
            </Layout>
          </BrowserRouter>
        </UserProvider>
      </LanguageProvider>
    </MotionConfig>
  );
}
