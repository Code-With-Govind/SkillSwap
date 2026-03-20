import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import Layout from './components/layout/Layout'
import Login from './pages/auth/Login'
import Register from './pages/auth/Register'
import Dashboard from './pages/dashboard/Dashboard'
import ProtectedRoute from './components/routing/ProtectedRoute'
import Profile from './pages/profile/Profile'
import Matches from './pages/matches/Matches'
import Chat from './pages/chat/Chat'
import Sessions from './pages/sessions/Sessions'
import VideoFeed from './pages/videos/VideoFeed'

const Landing = () => (
    <div className="min-h-[80vh] flex flex-col items-center justify-center bg-gray-50 text-center px-4">
        <div className="animate-fade-in-up">
            <h1 className="text-5xl md:text-7xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 bg-300% animate-gradient mb-6 leading-tight">
                Trade Skills,<br /> Build Futures.
            </h1>
            <p className="text-gray-600 text-lg md:text-xl max-w-2xl mx-auto mb-10">
                SkillSwap connects college students to exchange knowledge. Teach what you know, learn what you don't. Completely free.
            </p>
            <button className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-lg px-8 py-4 rounded-full shadow-xl hover:shadow-2xl transition-all transform hover:-translate-y-1">
                Start Swapping Skills
            </button>
        </div>
    </div>
);

function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <Layout>
                    <Routes>
                        <Route path="/" element={<Landing />} />
                        <Route path="/login" element={<Login />} />
                        <Route path="/register" element={<Register />} />

                        <Route path="/dashboard" element={
                            <ProtectedRoute>
                                <Dashboard />
                            </ProtectedRoute>
                        } />
                        <Route path="/profile" element={
                            <ProtectedRoute>
                                <Profile />
                            </ProtectedRoute>
                        } />
                        <Route path="/matches" element={
                            <ProtectedRoute>
                                <Matches />
                            </ProtectedRoute>
                        } />
                        <Route path="/chat/:matchId" element={
                            <ProtectedRoute>
                                <Chat />
                            </ProtectedRoute>
                        } />
                        <Route path="/sessions" element={
                            <ProtectedRoute>
                                <Sessions />
                            </ProtectedRoute>
                        } />
                        <Route path="/videos" element={
                            <ProtectedRoute>
                                <VideoFeed />
                            </ProtectedRoute>
                        } />
                    </Routes>
                </Layout>
            </BrowserRouter>
        </AuthProvider>
    )
}

export default App
