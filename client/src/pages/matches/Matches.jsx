import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Star, CheckCircle, XCircle, Search, User, ArrowRight, Calendar, Video, X } from 'lucide-react';
import { Link } from 'react-router-dom';

const Matches = () => {
    const [suggestions, setSuggestions] = useState([]);
    const [myMatches, setMyMatches] = useState([]);
    const [allUsers, setAllUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [scheduleForm, setScheduleForm] = useState({ matchId: null, scheduledTime: '', meetingLink: '', notes: '' });
    const [scheduling, setScheduling] = useState(false);
    const [toast, setToast] = useState(null);

    const showToast = (msg, type = 'success') => {
        setToast({ msg, type });
        setTimeout(() => setToast(null), 3500);
    };

    const fetchMatches = async () => {
        setLoading(true);
        try {
            const [sugRes, myRes, usersRes] = await Promise.all([
                axios.get('/matches/suggestions'),
                axios.get('/matches'),
                axios.get('/users')
            ]);
            setSuggestions(sugRes.data.data.matches);
            setMyMatches(myRes.data.data.matches);
            setAllUsers(usersRes.data.data.users);
        } catch (err) {
            console.error("Match fetch err:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchMatches(); }, []);

    const handleRequestMatch = async (targetId, teachId, learnId) => {
        try {
            await axios.post(`/matches/${targetId}`, {
                userATeachesSkillId: teachId,
                userBTeachesSkillId: learnId
            });
            fetchMatches();
        } catch (err) {
            alert(err.response?.data?.message || 'Error requesting match');
        }
    };

    const handleRespond = async (matchId, status) => {
        try {
            await axios.put(`/matches/${matchId}`, { status });
            fetchMatches();
        } catch (err) {
            alert('Error responding');
        }
    };

    const openSchedule = (matchId) => {
        setScheduleForm({ matchId, scheduledTime: '', meetingLink: '', notes: '' });
    };

    const closeSchedule = () => {
        setScheduleForm({ matchId: null, scheduledTime: '', meetingLink: '', notes: '' });
    };

    const handleScheduleSubmit = async (e) => {
        e.preventDefault();
        setScheduling(true);
        try {
            await axios.post(`/sessions/${scheduleForm.matchId}`, {
                scheduledTime: scheduleForm.scheduledTime,
                meetingLink: scheduleForm.meetingLink || undefined,
                notes: scheduleForm.notes || undefined
            });
            showToast('Session scheduled successfully! 🎉');
            closeSchedule();
        } catch (err) {
            showToast(err.response?.data?.message || 'Failed to schedule session.', 'error');
        } finally {
            setScheduling(false);
        }
    };

    if (loading) return <div className="text-center py-20 animate-pulse text-indigo-600 font-bold">Discovering the best matches for you...</div>;

    return (
        <div className="max-w-7xl mx-auto px-4 py-8">

            {/* Toast Notification */}
            {toast && (
                <div className={`fixed top-6 right-6 z-50 px-6 py-4 rounded-2xl shadow-2xl text-white font-semibold text-sm flex items-center gap-3 transition-all animate-bounce-in ${toast.type === 'error' ? 'bg-red-500' : 'bg-green-500'}`}>
                    {toast.type === 'error' ? <XCircle className="h-5 w-5" /> : <CheckCircle className="h-5 w-5" />}
                    {toast.msg}
                </div>
            )}

            {/* Schedule Session Modal */}
            {scheduleForm.matchId && (
                <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 backdrop-blur-sm px-4">
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-8 relative animate-fade-in">
                        <button onClick={closeSchedule} className="absolute top-4 right-4 text-gray-400 hover:text-gray-700 transition">
                            <X className="h-5 w-5" />
                        </button>

                        <div className="flex items-center gap-3 mb-6">
                            <div className="bg-indigo-100 p-2.5 rounded-xl">
                                <Calendar className="h-6 w-6 text-indigo-600" />
                            </div>
                            <div>
                                <h3 className="text-xl font-extrabold text-gray-900">Schedule a Session</h3>
                                <p className="text-sm text-gray-500">Pick a time to meet your match</p>
                            </div>
                        </div>

                        <form onSubmit={handleScheduleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                                    Date &amp; Time <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="datetime-local"
                                    required
                                    min={new Date(Date.now() + 60000).toISOString().slice(0, 16)}
                                    value={scheduleForm.scheduledTime}
                                    onChange={e => setScheduleForm(f => ({ ...f, scheduledTime: e.target.value }))}
                                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-gray-50"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                                    <span className="flex items-center gap-1.5"><Video className="h-4 w-4 text-indigo-400" /> Meeting Link <span className="text-gray-400 font-normal">(optional)</span></span>
                                </label>
                                <input
                                    type="url"
                                    placeholder="https://meet.google.com/..."
                                    value={scheduleForm.meetingLink}
                                    onChange={e => setScheduleForm(f => ({ ...f, meetingLink: e.target.value }))}
                                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-gray-50"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                                    Notes <span className="text-gray-400 font-normal">(optional)</span>
                                </label>
                                <textarea
                                    rows={3}
                                    placeholder="What will you cover in this session?"
                                    value={scheduleForm.notes}
                                    onChange={e => setScheduleForm(f => ({ ...f, notes: e.target.value }))}
                                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-gray-50 resize-none"
                                />
                            </div>

                            <div className="flex gap-3 pt-2">
                                <button
                                    type="submit"
                                    disabled={scheduling}
                                    className="flex-1 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-bold py-3 rounded-xl transition flex items-center justify-center gap-2"
                                >
                                    {scheduling ? 'Scheduling...' : <><Calendar className="h-4 w-4" /> Schedule</>}
                                </button>
                                <button
                                    type="button"
                                    onClick={closeSchedule}
                                    className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold py-3 rounded-xl transition"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Suggestions Section */}
            <div className="mb-10">
                <h2 className="text-3xl font-extrabold text-gray-900 flex items-center gap-3 mb-2">
                    <div className="bg-indigo-100 p-2 rounded-xl"><Search className="h-6 w-6 text-indigo-600" /></div>
                    Algorithmic Suggestions
                </h2>
                <p className="text-gray-500">Perfect 1-to-1 pairs based on your Learn/Teach matrix.</p>

                {suggestions.length === 0 && (
                    <div className="mt-6 bg-yellow-50 border border-yellow-200 text-yellow-800 p-6 rounded-2xl text-center">
                        You don't have any algorithmic suggestions yet. Make sure your Profile is fully filled out!
                    </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
                    {suggestions.map(sug => {
                        const primaryTeach = sug.skillsTeach[0];
                        const primaryLearn = sug.skillsLearn[0];
                        return (
                            <div key={sug._id} className="bg-white rounded-3xl shadow-sm hover:shadow-xl border border-gray-100 overflow-hidden transition-all group">
                                <div className="p-6 flex flex-col items-center text-center">
                                    <img src={sug.profilePicture} alt={sug.name} className="h-20 w-20 rounded-full object-cover border-4 border-indigo-50 mb-4 group-hover:scale-110 transition-transform" />
                                    <h3 className="text-xl font-bold text-gray-900">{sug.name}</h3>
                                    <div className="flex items-center gap-1 text-yellow-500 mb-3">
                                        <Star className="h-4 w-4 fill-current" /> <span className="font-medium text-sm text-gray-700">{sug.averageRating || 'New'}</span>
                                    </div>
                                    <p className="text-sm text-gray-500 line-clamp-2 mb-4 h-10">{sug.bio || "No bio available."}</p>

                                    <div className="w-full bg-gray-50 rounded-xl p-3 mb-4 text-sm text-left">
                                        <div className="flex justify-between mb-1">
                                            <span className="text-indigo-600 font-semibold text-xs uppercase tracking-wider">Teaches</span>
                                            <span className="font-medium text-gray-900 truncate pl-2">{primaryTeach?.skill?.name || "Various"}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-pink-600 font-semibold text-xs uppercase tracking-wider">Wants</span>
                                            <span className="font-medium text-gray-900 truncate pl-2">{primaryLearn?.name || "Various"}</span>
                                        </div>
                                    </div>

                                    <button
                                        onClick={() => handleRequestMatch(sug._id, primaryTeach?.skill?._id, primaryLearn?._id)}
                                        className="w-full bg-black hover:bg-gray-800 text-white font-bold py-3 rounded-xl transition-colors shadow-md flex items-center justify-center gap-2"
                                    >
                                        Send Swap Request <ArrowRight className="h-4 w-4" />
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            <hr className="border-gray-200 mb-10" />

            {/* All Users Section */}
            <div className="mb-10">
                <h2 className="text-3xl font-extrabold text-gray-900 flex items-center gap-3 mb-2">
                    <div className="bg-green-100 p-2 rounded-xl"><User className="h-6 w-6 text-green-600" /></div>
                    Community Members
                </h2>
                <p className="text-gray-500">Browse all active SkillSwap users and see if you find someone interesting!</p>

                {allUsers.length === 0 && (
                    <div className="mt-6 bg-gray-50 border border-gray-200 text-gray-500 p-6 rounded-2xl text-center">
                        No other users found at the moment.
                    </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
                    {allUsers.map(u => {
                        const primaryTeach = u.skillsTeach[0];
                        const primaryLearn = u.skillsLearn[0];
                        return (
                            <div key={u._id} className="bg-white rounded-3xl shadow-sm hover:shadow-xl border border-gray-100 overflow-hidden transition-all group">
                                <div className="p-6 flex flex-col items-center text-center">
                                    <img src={u.profilePicture} alt={u.name} className="h-20 w-20 rounded-full object-cover border-4 border-green-50 mb-4 group-hover:scale-110 transition-transform" />
                                    <h3 className="text-xl font-bold text-gray-900">{u.name}</h3>
                                    <div className="flex items-center gap-1 text-yellow-500 mb-3">
                                        <Star className="h-4 w-4 fill-current" /> <span className="font-medium text-sm text-gray-700">{u.averageRating || 'New'}</span>
                                    </div>
                                    <p className="text-sm text-gray-500 line-clamp-2 mb-4 h-10">{u.bio || "No bio available."}</p>

                                    <div className="w-full bg-gray-50 rounded-xl p-3 mb-4 text-sm text-left">
                                        <div className="flex justify-between mb-1">
                                            <span className="text-indigo-600 font-semibold text-xs uppercase tracking-wider">Teaches</span>
                                            <span className="font-medium text-gray-900 truncate pl-2">{primaryTeach?.skill?.name || "Various"}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-pink-600 font-semibold text-xs uppercase tracking-wider">Wants</span>
                                            <span className="font-medium text-gray-900 truncate pl-2">{primaryLearn?.skill?.name || "Various"}</span>
                                        </div>
                                    </div>

                                    <button
                                        onClick={() => handleRequestMatch(u._id, primaryTeach?.skill?._id, primaryLearn?.skill?._id)}
                                        className="w-full bg-white border-2 border-black hover:bg-black hover:text-white text-black font-bold py-3 rounded-xl transition-colors shadow-sm flex items-center justify-center gap-2"
                                    >
                                        Send Swap Request <ArrowRight className="h-4 w-4" />
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            <hr className="border-gray-200 mb-10" />

            {/* My Matches Section */}
            <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                    <User className="h-6 w-6 text-gray-400" /> My Match Status
                </h2>

                {myMatches.length === 0 ? (
                    <p className="text-gray-500 text-center py-10 bg-gray-50 rounded-2xl">No requests sent or received.</p>
                ) : (
                    <div className="space-y-4">
                        {myMatches.map(m => (
                            <div key={m._id} className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-4">
                                <div className="flex items-center gap-4 w-full sm:w-auto">
                                    <div className={`p-2 rounded-full ${m.status === 'Accepted' ? 'bg-green-100 text-green-600' : m.status === 'Rejected' ? 'bg-red-100 text-red-600' : 'bg-yellow-100 text-yellow-600'}`}>
                                        {m.status === 'Accepted' && <CheckCircle className="h-6 w-6" />}
                                        {m.status === 'Rejected' && <XCircle className="h-6 w-6" />}
                                        {m.status === 'Pending' && <div className="h-6 w-6 rounded-full border-2 border-current border-t-transparent animate-spin"></div>}
                                    </div>
                                    <div>
                                        <p className="font-bold text-gray-900">
                                            {m.userA.name} <span className="text-gray-400 font-normal mx-2 px-1 text-xs uppercase tracking-widest border rounded">swapped with</span> {m.userB.name}
                                        </p>
                                        <p className="text-sm text-gray-500 mt-1">Status: <strong className="text-gray-700">{m.status}</strong></p>
                                    </div>
                                </div>

                                {m.status === 'Pending' && (
                                    <div className="flex gap-2 w-full sm:w-auto">
                                        <button onClick={() => handleRespond(m._id, 'Accepted')} className="flex-1 sm:flex-none px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-medium transition-colors cursor-pointer">
                                            Accept
                                        </button>
                                        <button onClick={() => handleRespond(m._id, 'Rejected')} className="flex-1 sm:flex-none px-6 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-medium transition-colors cursor-pointer">
                                            Reject
                                        </button>
                                    </div>
                                )}

                                {m.status === 'Accepted' && (
                                    <div className="flex gap-2 w-full sm:w-auto">
                                        <button
                                            onClick={() => openSchedule(m._id)}
                                            className="px-5 py-2 bg-indigo-50 text-indigo-700 border border-indigo-200 hover:bg-indigo-100 rounded-xl font-bold transition-colors flex items-center gap-2 text-sm"
                                        >
                                            <Calendar className="h-4 w-4" /> Schedule Session
                                        </button>
                                        <Link to={`/chat/${m._id}`} className="px-5 py-2 bg-green-50 text-green-700 border border-green-200 hover:bg-green-100 rounded-xl font-bold transition-colors inline-block text-center text-sm">
                                            Enter Chat →
                                        </Link>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>

        </div>
    );
};

export default Matches;
