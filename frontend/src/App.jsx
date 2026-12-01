import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { LanguageProvider } from './context/LanguageContext'
import { UserProvider } from './context/UserContext'
import Layout from './components/Layout'
import HomeLanding from './pages/HomeLanding'
import ExploreSchemes from './pages/ExploreSchemes'
import SchemeDetail from './pages/SchemeDetail'
import StateSelection from './pages/StateSelection'
import Login from './pages/Login'
import Register from './pages/Register'

export default function App() {
  return (
    <LanguageProvider>
      <UserProvider>
        <BrowserRouter>
          <Layout>
            <Routes>
              <Route path="/" element={<HomeLanding />} />
              <Route path="/explore" element={<ExploreSchemes />} />
              <Route path="/schemes/:id" element={<SchemeDetail />} />
              <Route path="/states" element={<StateSelection />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Layout>
        </BrowserRouter>
      </UserProvider>
    </LanguageProvider>
  )
}
