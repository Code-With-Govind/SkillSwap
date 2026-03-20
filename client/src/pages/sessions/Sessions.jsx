import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Calendar, Video, CheckCircle, Star, XCircle, Ban } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const statusConfig = {
    Scheduled: { bar: 'bg-indigo-500', badge: 'bg-indigo-100 text-indigo-700' },
    Completed: { bar: 'bg-green-500', badge: 'bg-green-100 text-green-700' },
    Cancelled: { bar: 'bg-red-400', badge: 'bg-red-100 text-red-600' },
};

const Sessions = () => {
    const [sessions, setSessions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [reviewData, setReviewData] = useState({ sessionId: null, rating: 5, feedback: '' });
    const [cancelling, setCancelling] = useState(null);
    const navigate = useNavigate();

    const fetchSessions = async () => {
        try {
            const res = await axios.get('/sessions');
            setSessions(res.data.data.sessions);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchSessions(); }, []);

    const handleComplete = async (sessionId) => {
        try {
            await axios.put(`/sessions/${sessionId}`, { status: 'Completed' });
            fetchSessions();
        } catch (err) {
            alert("Failed to mark session as completed.");
        }
    };

    const handleCancel = async (sessionId) => {
        if (!window.confirm('Are you sure you want to cancel this session?')) return;
        setCancelling(sessionId);
        try {
            await axios.put(`/sessions/${sessionId}`, { status: 'Cancelled' });
            fetchSessions();
        } catch (err) {
            alert("Failed to cancel session.");
        } finally {
            setCancelling(null);
        }
    };

    const submitReview = async (e) => {
        e.preventDefault();
        try {
            await axios.post(`/reviews/${reviewData.sessionId}`, {
                rating: reviewData.rating,
                feedback: reviewData.feedback
            });
            alert("Review submitted! Rating updated globally.");
            setReviewData({ sessionId: null, rating: 5, feedback: '' });
            fetchSessions();
        } catch (err) {
            alert(err.response?.data?.message || 'Error submitting review');
        }
    };

    if (loading) return <div className="text-center py-20 font-bold text-gray-500 animate-pulse">Loading Sessions...</div>;

    return (
        <div className="max-w-6xl mx-auto px-4 py-8">
            <h2 className="text-3xl font-extrabold text-gray-900 flex items-center gap-3 mb-8">
                <div className="bg-indigo-100 p-2 rounded-xl"><Calendar className="h-6 w-6 text-indigo-600" /></div>
                My Sessions
            </h2>

            {sessions.length === 0 ? (
                <div className="bg-gray-50 border border-gray-200 rounded-3xl p-12 text-center text-gray-500">
                    You don't have any scheduled sessions yet. Go to <strong>Matches</strong> → accept a match → click <strong>Schedule Session</strong>!
                </div>
            ) : (
                <div className="grid gap-6 md:grid-cols-2">
                    {sessions.map(s => {
                        const scheduledDate = new Date(s.scheduledTime);
                        const cfg = statusConfig[s.status] || statusConfig.Scheduled;
                        return (
                            <div key={s._id} className="bg-white border text-left border-gray-100 shadow-sm rounded-3xl p-6 relative overflow-hidden group">
                                {/* Status colour bar */}
                                <div className={`absolute top-0 left-0 w-full h-1 ${cfg.bar}`} />

                                <div className="flex justify-between items-start mb-4 mt-2">
                                    <div>
                                        <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-3 ${cfg.badge}`}>
                                            {s.status}
                                        </span>
                                        <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                                            <Calendar className="h-5 w-5 text-gray-400" />
                                            {scheduledDate.toLocaleDateString()} at {scheduledDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </h3>
                                    </div>
                                </div>

                                {s.meetingLink && (
                                    <div className="bg-gray-50 p-3 rounded-xl mb-4 text-sm flex items-center gap-2">
                                        <Video className="h-4 w-4 text-indigo-500" />
                                        <a href={s.meetingLink} target="_blank" rel="noreferrer" className="text-indigo-600 hover:underline break-all">
                                            {s.meetingLink}
                                        </a>
                                    </div>
                                )}

                                {s.notes && <p className="text-sm text-gray-500 mb-4 bg-gray-50 p-3 rounded-xl italic">"{s.notes}"</p>}

                                {/* Actions for Scheduled sessions */}
                                {s.status === 'Scheduled' && (
                                    <div className="flex gap-3 mt-6">
                                        <button
                                            onClick={() => handleComplete(s._id)}
                                            className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold py-2.5 rounded-xl transition flex items-center justify-center gap-2"
                                        >
                                            <CheckCircle className="h-5 w-5" /> Mark Completed
                                        </button>
                                        <button
                                            onClick={() => navigate(`/chat/${s.matchId._id}`)}
                                            className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold py-2.5 rounded-xl transition"
                                        >
                                            Message Match
                                        </button>
                                        <button
                                            onClick={() => handleCancel(s._id)}
                                            disabled={cancelling === s._id}
                                            className="px-4 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 font-bold py-2.5 rounded-xl transition flex items-center gap-1.5 text-sm disabled:opacity-60"
                                        >
                                            <Ban className="h-4 w-4" />
                                            {cancelling === s._id ? '...' : 'Cancel'}
                                        </button>
                                    </div>
                                )}

                                {/* Review for Completed sessions */}
                                {s.status === 'Completed' && reviewData.sessionId !== s._id && (
                                    <div className="mt-6 pt-4 border-t border-gray-100">
                                        <button
                                            onClick={() => setReviewData({ ...reviewData, sessionId: s._id })}
                                            className="w-full bg-yellow-50 hover:bg-yellow-100 text-yellow-700 border border-yellow-200 font-bold py-2.5 rounded-xl transition flex items-center justify-center gap-2"
                                        >
                                            <Star className="h-5 w-5" /> Leave a Review
                                        </button>
                                    </div>
                                )}

                                {/* Cancelled note */}
                                {s.status === 'Cancelled' && (
                                    <div className="mt-4 flex items-center gap-2 text-sm text-red-500 bg-red-50 p-3 rounded-xl">
                                        <XCircle className="h-4 w-4 flex-shrink-0" />
                                        This session was cancelled.
                                    </div>
                                )}

                                {/* Review Form */}
                                {reviewData.sessionId === s._id && (
                                    <form onSubmit={submitReview} className="mt-6 pt-4 border-t border-gray-100">
                                        <h4 className="font-bold text-gray-900 mb-2 text-sm">Rate your partner</h4>
                                        <input
                                            type="range" min="1" max="5"
                                            value={reviewData.rating}
                                            onChange={(e) => setReviewData({ ...reviewData, rating: Number(e.target.value) })}
                                            className="w-full mb-2 accent-yellow-500"
                                        />
                                        <div className="flex justify-between text-xs text-gray-400 font-medium px-1 mb-3">
                                            <span>1 (Poor)</span><span>{reviewData.rating}/5</span><span>5 (Excellent)</span>
                                        </div>
                                        <textarea
                                            placeholder="Write feedback..."
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm mb-3 focus:outline-none focus:border-yellow-500"
                                            value={reviewData.feedback}
                                            onChange={(e) => setReviewData({ ...reviewData, feedback: e.target.value })}
                                            required
                                        />
                                        <div className="flex gap-2">
                                            <button type="submit" className="flex-1 bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-2 rounded-lg text-sm transition">Submit</button>
                                            <button type="button" onClick={() => setReviewData({ ...reviewData, sessionId: null })} className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold py-2 rounded-lg text-sm transition">Cancel</button>
                                        </div>
                                    </form>
                                )}

                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default Sessions;
