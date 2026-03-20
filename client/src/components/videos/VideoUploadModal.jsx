import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { X, UploadCloud, AlertCircle } from 'lucide-react';

const VideoUploadModal = ({ isOpen, onClose }) => {
    const [title, setTitle] = useState('');
    const [videoUrl, setVideoUrl] = useState('');
    const [description, setDescription] = useState('');
    const [relatedSkill, setRelatedSkill] = useState('');
    const [skills, setSkills] = useState([]);

    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');

    useEffect(() => {
        if (isOpen) {
            fetchSkills();
        }
    }, [isOpen]);

    const fetchSkills = async () => {
        try {
            const res = await axios.get('/skills');
            setSkills(res.data.data.skills);
        } catch (err) {
            console.error(err);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage('');

        try {
            await axios.post('/videos', {
                title,
                videoUrl,
                relatedSkill,
                description
            });
            setMessage('Video uploaded successfully!');
            setTimeout(() => {
                onClose();
                setTitle('');
                setVideoUrl('');
                setDescription('');
                setRelatedSkill('');
                setMessage('');
            }, 1500);
        } catch (err) {
            setMessage(err.response?.data?.message || 'Error uploading video');
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm px-4">
            <div className="bg-white rounded-3xl shadow-xl w-full max-w-md overflow-hidden relative animate-in fade-in slide-in-from-bottom-4 duration-300">
                <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50">
                    <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                        <UploadCloud className="text-indigo-600 h-6 w-6" />
                        Upload Video
                    </h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                        <X className="h-6 w-6" />
                    </button>
                </div>

                <div className="p-6">
                    {message && (
                        <div className={`mb-4 p-3 rounded-xl flex items-start gap-2 text-sm ${message.includes('success') ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                            <AlertCircle className="h-4 w-4 mt-0.5" />
                            {message}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Video Title</label>
                            <input
                                type="text"
                                required
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                                placeholder="e.g. Intro to React Hooks"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Video Link (YouTube, Vimeo, etc.)</label>
                            <input
                                type="url"
                                required
                                value={videoUrl}
                                onChange={(e) => setVideoUrl(e.target.value)}
                                className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                                placeholder="https://..."
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Related Skill</label>
                            <select
                                required
                                value={relatedSkill}
                                onChange={(e) => setRelatedSkill(e.target.value)}
                                className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                            >
                                <option value="">Select a skill...</option>
                                {skills.map(s => (
                                    <option key={s._id} value={s._id}>{s.name}</option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Brief Description (Optional)</label>
                            <textarea
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                className="w-full h-24 px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none resize-none"
                                placeholder="What is this video about?"
                            ></textarea>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold transition-all disabled:opacity-70 mt-4"
                        >
                            {loading ? 'Uploading...' : 'Publish Video'}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default VideoUploadModal;
