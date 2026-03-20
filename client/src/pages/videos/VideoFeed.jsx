import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Play, User as UserIcon, Sparkles, Upload, X, Film, CheckCircle } from 'lucide-react';

const API_BASE = 'http://localhost:5001';

// ─── Upload Modal ─────────────────────────────────────────────────────────────
const UploadModal = ({ skills, onClose, onUploaded }) => {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [relatedSkill, setRelatedSkill] = useState('');
    const [file, setFile] = useState(null);
    const [preview, setPreview] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [progress, setProgress] = useState(0);
    const [done, setDone] = useState(false);
    const fileRef = useRef();

    const handleFile = (e) => {
        const f = e.target.files[0];
        if (!f) return;
        setFile(f);
        setPreview(URL.createObjectURL(f));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!file) return alert('Please select a video file');
        if (!relatedSkill) return alert('Please select a related skill');

        const formData = new FormData();
        formData.append('video', file);
        formData.append('title', title);
        formData.append('description', description);
        formData.append('relatedSkill', relatedSkill);

        setUploading(true);
        try {
            await axios.post('/videos', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
                onUploadProgress: (e) => {
                    setProgress(Math.round((e.loaded * 100) / e.total));
                }
            });
            setDone(true);
            setTimeout(() => { onUploaded(); onClose(); }, 1500);
        } catch (err) {
            alert(err.response?.data?.message || 'Upload failed. Try again.');
            setUploading(false);
            setProgress(0);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm px-4">
            <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg p-8 relative">
                <button onClick={onClose} disabled={uploading} className="absolute top-4 right-4 text-gray-400 hover:text-gray-700 transition disabled:opacity-40">
                    <X className="h-5 w-5" />
                </button>

                <div className="flex items-center gap-3 mb-6">
                    <div className="bg-indigo-100 p-2.5 rounded-xl"><Film className="h-6 w-6 text-indigo-600" /></div>
                    <div>
                        <h3 className="text-xl font-extrabold text-gray-900">Upload a Video</h3>
                        <p className="text-sm text-gray-500">Share your skill with the community</p>
                    </div>
                </div>

                {done ? (
                    <div className="flex flex-col items-center py-10 gap-3 text-green-600">
                        <CheckCircle className="h-14 w-14" />
                        <p className="font-bold text-lg">Uploaded successfully!</p>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-4">
                        {/* File Drop Zone */}
                        <div
                            onClick={() => fileRef.current.click()}
                            className="border-2 border-dashed border-indigo-200 rounded-2xl p-6 text-center cursor-pointer hover:border-indigo-500 hover:bg-indigo-50 transition"
                        >
                            {preview ? (
                                <video src={preview} className="w-full max-h-40 rounded-xl object-contain" controls />
                            ) : (
                                <>
                                    <Upload className="h-10 w-10 text-indigo-400 mx-auto mb-2" />
                                    <p className="font-semibold text-gray-700">Click to select a video</p>
                                    <p className="text-xs text-gray-400 mt-1">MP4, MOV, AVI, WebM — max 200 MB</p>
                                </>
                            )}
                            <input ref={fileRef} type="file" accept="video/*" className="hidden" onChange={handleFile} />
                        </div>

                        {file && (
                            <p className="text-xs text-gray-500 text-center -mt-2 truncate">
                                📎 {file.name} ({(file.size / 1024 / 1024).toFixed(1)} MB)
                            </p>
                        )}

                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1">Title <span className="text-red-500">*</span></label>
                            <input
                                type="text" required maxLength={100}
                                placeholder="e.g. Python for Beginners - Lesson 1"
                                value={title} onChange={e => setTitle(e.target.value)}
                                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-gray-50"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1">Related Skill <span className="text-red-500">*</span></label>
                            <select
                                required value={relatedSkill} onChange={e => setRelatedSkill(e.target.value)}
                                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-gray-50"
                            >
                                <option value="">Select a skill…</option>
                                {skills.map(s => (
                                    <option key={s._id} value={s._id}>{s.name}</option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1">Description <span className="text-gray-400 font-normal">(optional)</span></label>
                            <textarea
                                rows={3} maxLength={500}
                                placeholder="What will viewers learn from this video?"
                                value={description} onChange={e => setDescription(e.target.value)}
                                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-gray-50 resize-none"
                            />
                        </div>

                        {uploading && (
                            <div>
                                <div className="flex justify-between text-xs text-gray-500 mb-1">
                                    <span>Uploading…</span><span>{progress}%</span>
                                </div>
                                <div className="w-full bg-gray-200 rounded-full h-2">
                                    <div className="bg-indigo-500 h-2 rounded-full transition-all" style={{ width: `${progress}%` }} />
                                </div>
                            </div>
                        )}

                        <div className="flex gap-3 pt-2">
                            <button
                                type="submit" disabled={uploading}
                                className="flex-1 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-bold py-3 rounded-xl transition flex items-center justify-center gap-2"
                            >
                                <Upload className="h-4 w-4" /> {uploading ? 'Uploading...' : 'Upload'}
                            </button>
                            <button type="button" onClick={onClose} disabled={uploading} className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold py-3 rounded-xl transition disabled:opacity-40">
                                Cancel
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
};

// ─── Main VideoFeed ───────────────────────────────────────────────────────────
const VideoFeed = () => {
    const [videos, setVideos] = useState([]);
    const [skills, setSkills] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showUpload, setShowUpload] = useState(false);

    const fetchVideos = async () => {
        try {
            const res = await axios.get('/videos/feed');
            if (res.data.data.videos.length === 0) {
                const fallbackRes = await axios.get('/videos');
                setVideos(fallbackRes.data.data.videos);
            } else {
                setVideos(res.data.data.videos);
            }
        } catch (error) {
            console.error("Failed to fetch videos", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchVideos();
        axios.get('/skills').then(r => setSkills(r.data.data.skills)).catch(() => { });
    }, []);

    if (loading) {
        return (
            <div className="flex justify-center items-center h-[70vh]">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    return (
        <div className="max-w-5xl mx-auto px-4 py-10">
            {showUpload && (
                <UploadModal
                    skills={skills}
                    onClose={() => setShowUpload(false)}
                    onUploaded={fetchVideos}
                />
            )}

            {/* Header */}
            <div className="mb-10 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="text-center sm:text-left">
                    <h1 className="text-4xl font-extrabold text-gray-900 flex items-center gap-3">
                        <Sparkles className="text-indigo-600 h-8 w-8" /> For You
                    </h1>
                    <p className="text-gray-600 mt-1">Video content tailored to your learning goals.</p>
                </div>
                <button
                    onClick={() => setShowUpload(true)}
                    className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-6 py-3 rounded-2xl shadow-lg transition hover:scale-105"
                >
                    <Upload className="h-5 w-5" /> Upload Video
                </button>
            </div>

            {/* Video Grid */}
            {videos.length === 0 ? (
                <div className="text-center py-20 bg-white rounded-3xl shadow-sm border border-gray-100">
                    <Play className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-xl font-bold text-gray-700">No videos yet</h3>
                    <p className="text-gray-500 mt-2">Be the first — upload a skill video above!</p>
                    <button
                        onClick={() => setShowUpload(true)}
                        className="mt-6 inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-6 py-3 rounded-2xl transition"
                    >
                        <Upload className="h-5 w-5" /> Upload Video
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {videos.map(video => (
                        <div key={video._id} className="bg-white rounded-2xl overflow-hidden shadow-lg border border-gray-100 hover:shadow-xl transition-shadow flex flex-col">
                            {/* Inline Video Player */}
                            <div className="h-48 bg-gray-900 relative overflow-hidden">
                                <video
                                    src={`${API_BASE}${video.videoUrl}`}
                                    className="w-full h-full object-cover"
                                    controls
                                    preload="metadata"
                                />
                            </div>

                            <div className="p-5 flex-grow flex flex-col">
                                <div className="flex items-center gap-2 mb-2">
                                    <span className="bg-indigo-100 text-indigo-700 text-xs font-bold px-2 py-1 rounded-md">
                                        {video.relatedSkill?.name || 'Skill'}
                                    </span>
                                </div>

                                <h3 className="text-base font-bold text-gray-900 mb-1 line-clamp-2">
                                    {video.title}
                                </h3>

                                {video.description && (
                                    <p className="text-sm text-gray-500 line-clamp-2 flex-grow">{video.description}</p>
                                )}

                                <div className="pt-4 border-t border-gray-100 mt-4 flex items-center gap-3">
                                    {video.user?.profilePicture ? (
                                        <img src={video.user.profilePicture} alt={video.user.name} className="h-8 w-8 rounded-full border border-gray-200 object-cover" />
                                    ) : (
                                        <div className="h-8 w-8 bg-gray-100 rounded-full flex items-center justify-center">
                                            <UserIcon className="h-4 w-4 text-gray-400" />
                                        </div>
                                    )}
                                    <p className="text-sm font-semibold text-gray-900">{video.user?.name}</p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default VideoFeed;
