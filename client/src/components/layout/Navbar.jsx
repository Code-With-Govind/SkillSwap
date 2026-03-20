import React, { useContext, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { LogOut, User as UserIcon, BookOpen, Video, Upload } from 'lucide-react';
import VideoUploadModal from '../videos/VideoUploadModal';

const Navbar = () => {
    const { isAuthenticated, user, logout } = useContext(AuthContext);
    const [showVideoModal, setShowVideoModal] = useState(false);
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <>
            <nav className="bg-white/80 backdrop-blur-md sticky top-0 z-50 border-b border-gray-100 shadow-sm transition-all duration-300">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16 items-center">
                        {/* Logo */}
                        <Link to="/" className="flex items-center gap-2 group">
                            <div className="bg-indigo-600 p-2 rounded-xl group-hover:rotate-12 transition-transform shadow-md shadow-indigo-200">
                                <BookOpen className="h-6 w-6 text-white" />
                            </div>
                            <span className="font-extrabold text-2xl bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600">
                                SkillSwap
                            </span>
                        </Link>

                        {/* Links */}
                        <div className="flex space-x-4 items-center">
                            {isAuthenticated ? (
                                <>
                                    <Link to="/dashboard" className="text-gray-600 hover:text-indigo-600 font-medium px-3 py-2 rounded-md transition-colors">
                                        Dashboard
                                    </Link>
                                    <Link to="/matches" className="text-gray-600 hover:text-indigo-600 font-medium px-3 py-2 rounded-md transition-colors">
                                        Matches
                                    </Link>
                                    <Link to="/videos" className="text-gray-600 hover:text-indigo-600 font-medium px-3 py-2 rounded-md transition-colors">
                                        Videos
                                    </Link>
                                    <button onClick={() => setShowVideoModal(true)} className="flex items-center gap-2 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 font-medium px-4 py-2 rounded-full transition-colors shadow-sm">
                                        <Upload className="h-4 w-4" />
                                        Upload
                                    </button>
                                    <Link to="/sessions" className="text-gray-600 hover:text-indigo-600 font-medium px-3 py-2 rounded-md transition-colors">
                                        Sessions
                                    </Link>

                                    <div className="border-l border-gray-200 h-6 mx-2"></div>

                                    <Link to="/profile" className="flex items-center gap-2 text-gray-700 hover:text-indigo-600 font-medium transition-colors cursor-pointer">
                                        <img src={user?.profilePicture} alt="Profile" className="h-8 w-8 rounded-full border border-gray-200 object-cover" />
                                        <span className="hidden md:inline">{user?.name}</span>
                                    </Link>
                                    <button
                                        onClick={handleLogout}
                                        className="flex items-center gap-1 text-red-500 hover:text-red-700 font-medium px-3 py-2 rounded-md transition-colors"
                                        title="Logout"
                                    >
                                        <LogOut className="h-5 w-5" />
                                    </button>
                                </>
                            ) : (
                                <>
                                    <Link to="/login" className="text-gray-600 hover:text-indigo-600 font-medium px-4 py-2 transition-colors">
                                        Login
                                    </Link>
                                    <Link to="/register" className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium px-5 py-2.5 rounded-full transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5">
                                        Get Started
                                    </Link>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </nav>
            {isAuthenticated && (
                <VideoUploadModal
                    isOpen={showVideoModal}
                    onClose={() => setShowVideoModal(false)}
                />
            )}
        </>
    );
};

export default Navbar;
