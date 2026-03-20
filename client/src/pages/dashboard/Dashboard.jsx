import React, { useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { BookOpen, Star, Calendar, MessageSquare, TrendingUp, User, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const Dashboard = () => {
    const { user } = useContext(AuthContext);

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">

            {/* Welcome Banner */}
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-3xl shadow-xl overflow-hidden mb-8">
                <div className="px-8 py-10 sm:p-12 text-white relative">
                    <div className="relative z-10 flex flex-col sm:flex-row items-center gap-6">
                        <img
                            src={user?.profilePicture}
                            alt="Profile"
                            className="h-24 w-24 rounded-full border-4 border-white/30 shadow-lg object-cover"
                        />
                        <div className="text-center sm:text-left">
                            <h1 className="text-3xl font-extrabold sm:text-4xl tracking-tight mb-2">
                                Welcome back, {user?.name.split(' ')[0]}!
                            </h1>
                            <p className="text-indigo-100 text-lg max-w-2xl">
                                Ready to continue your skill exchange journey?
                            </p>
                        </div>
                    </div>
                    {/* Decorative shapes */}
                    <div className="absolute top-0 right-0 -m-16 w-64 h-64 bg-white opacity-5 rounded-full blur-3xl mix-blend-screen"></div>
                    <div className="absolute bottom-0 right-32 -m-16 w-32 h-32 bg-purple-300 opacity-20 rounded-full blur-2xl mix-blend-screen"></div>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex items-center gap-4 hover:shadow-md transition-shadow">
                    <div className="bg-yellow-100 p-3 rounded-xl">
                        <Star className="h-6 w-6 text-yellow-600" />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-gray-500">Avg Rating</p>
                        <p className="text-2xl font-bold text-gray-900">{user?.averageRating || 'New'}</p>
                    </div>
                </div>

                <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex items-center gap-4 hover:shadow-md transition-shadow">
                    <div className="bg-green-100 p-3 rounded-xl">
                        <TrendingUp className="h-6 w-6 text-green-600" />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-gray-500">Sessions Total</p>
                        <p className="text-2xl font-bold text-gray-900">{user?.totalSessions || 0}</p>
                    </div>
                </div>

                <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex items-center gap-4 hover:shadow-md transition-shadow">
                    <div className="bg-indigo-100 p-3 rounded-xl">
                        <BookOpen className="h-6 w-6 text-indigo-600" />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-gray-500">Teaching</p>
                        <p className="text-2xl font-bold text-gray-900">{user?.skillsTeach?.length || 0}</p>
                    </div>
                </div>

                <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex items-center gap-4 hover:shadow-md transition-shadow">
                    <div className="bg-pink-100 p-3 rounded-xl">
                        <MessageSquare className="h-6 w-6 text-pink-600" />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-gray-500">Learning</p>
                        <p className="text-2xl font-bold text-gray-900">{user?.skillsLearn?.length || 0}</p>
                    </div>
                </div>
            </div>

            {/* Quick Actions & Recent Sessions */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                {/* Left Column (Actions) */}
                <div className="space-y-6 lg:col-span-1">
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <h3 className="text-lg font-bold text-gray-900 mb-4">Quick Actions</h3>
                        <div className="space-y-3">
                            <Link to="/matches" className="flex items-center justify-between p-3 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-medium transition-colors">
                                <span className="flex items-center gap-2">
                                    <User className="h-5 w-5" /> Discover Matches
                                </span>
                                <ArrowRight className="h-4 w-4" />
                            </Link>
                            <Link to="/profile" className="flex items-center justify-between p-3 rounded-xl bg-gray-50 hover:bg-gray-100 text-gray-700 font-medium transition-colors">
                                <span className="flex items-center gap-2">
                                    <BookOpen className="h-5 w-5" /> Update My Skills
                                </span>
                                <ArrowRight className="h-4 w-4" />
                            </Link>
                        </div>
                    </div>
                </div>

                {/* Right Column (Placeholder for upcoming real feature integrations) */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 min-h-[300px] flex flex-col justify-center items-center text-center">
                        <div className="bg-gray-50 p-4 rounded-full mb-4">
                            <Calendar className="h-8 w-8 text-gray-400" />
                        </div>
                        <h3 className="text-lg font-bold text-gray-900 mb-1">No Upcoming Sessions</h3>
                        <p className="text-gray-500 max-w-sm mb-6">
                            You don't have any scheduled sessions yet. Discover matches and propose a time to get started!
                        </p>
                        <Link to="/matches" className="bg-white border-2 border-indigo-600 text-indigo-600 hover:bg-indigo-50 font-semibold px-6 py-2.5 rounded-full transition-colors">
                            Find Partners
                        </Link>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default Dashboard;
