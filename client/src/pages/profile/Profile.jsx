import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../../context/AuthContext';
import { Plus, X, Save, BookOpen, AlertCircle } from 'lucide-react';

const Profile = () => {
    const { user, login } = useContext(AuthContext); // Can trigger re-fetch by doing an auth check if needed

    // Local state
    const [bio, setBio] = useState(user?.bio || '');
    const [profilePicture, setProfilePicture] = useState(user?.profilePicture || '');
    const [globalSkills, setGlobalSkills] = useState([]);

    const [mySkillsTeach, setMySkillsTeach] = useState(user?.skillsTeach || []);
    const [mySkillsLearn, setMySkillsLearn] = useState(user?.skillsLearn || []);

    const [teachSelect, setTeachSelect] = useState('');
    const [teachLevel, setTeachLevel] = useState('Intermediate');
    const [learnSelect, setLearnSelect] = useState('');
    const [learnLevel, setLearnLevel] = useState('Beginner');

    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });

    // Fetch dictionary of skills on load
    useEffect(() => {
        const fetchSkills = async () => {
            try {
                const res = await axios.get('/skills');
                setGlobalSkills(res.data.data.skills);
            } catch (err) {
                console.error("Failed to fetch skills", err);
            }
        };
        fetchSkills();
    }, []);

    const handleUpdateProfile = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage({ type: '', text: '' });
        try {
            await axios.put('/users/profile', { bio, profilePicture });

            // Map skills array back to just IDs/Levels for the API payload
            const teachPayload = mySkillsTeach.map(s => ({
                skill: s.skill._id ? s.skill._id : s.skill,
                level: s.level
            }));

            const learnPayload = mySkillsLearn.map(s => ({
                skill: s.skill?._id ? s.skill._id : (s.skill || s._id || s),
                level: s.level || 'Beginner'
            }));

            await axios.put('/users/skills', {
                skillsTeach: teachPayload,
                skillsLearn: learnPayload
            });

            setMessage({ type: 'success', text: 'Profile updated successfully! Check your Dashboard.' });
        } catch (err) {
            setMessage({ type: 'error', text: err.response?.data?.message || 'Error updating profile' });
        } finally {
            setLoading(false);
        }
    };

    const addTeachSkill = () => {
        if (!teachSelect) return;
        const skillObj = globalSkills.find(s => s._id === teachSelect);
        if (!skillObj) return;

        // Prevent duplicates
        if (mySkillsTeach.find(s => (s.skill._id || s.skill) === teachSelect)) return;

        setMySkillsTeach([...mySkillsTeach, { skill: skillObj, level: teachLevel }]);
        setTeachSelect('');
    };

    const removeTeachSkill = (idToRemove) => {
        setMySkillsTeach(mySkillsTeach.filter(s => (s.skill._id || s.skill) !== idToRemove));
    };

    const addLearnSkill = () => {
        if (!learnSelect) return;
        const skillObj = globalSkills.find(s => s._id === learnSelect);
        if (!skillObj) return;

        if (mySkillsLearn.find(s => (s.skill?._id || s.skill || s._id || s) === learnSelect)) return;

        setMySkillsLearn([...mySkillsLearn, { skill: skillObj, level: learnLevel }]);
        setLearnSelect('');
    };

    const removeLearnSkill = (idToRemove) => {
        setMySkillsLearn(mySkillsLearn.filter(s => (s.skill?._id || s.skill || s._id || s) !== idToRemove));
    };

    return (
        <div className="max-w-4xl mx-auto px-4 py-10">
            <div className="bg-white rounded-3xl shadow-lg border border-gray-100 overflow-hidden">
                <div className="px-8 py-6 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900">Profile Settings</h2>
                        <p className="text-sm text-gray-500">Configure what you teach and what you want to learn</p>
                    </div>
                    <BookOpen className="h-8 w-8 text-indigo-300" />
                </div>

                <div className="p-8">
                    {message.text && (
                        <div className={`mb-6 p-4 rounded-xl flex items-start gap-3 ${message.type === 'error' ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-green-50 text-green-700 border border-green-200'}`}>
                            <AlertCircle className="h-5 w-5 flex-shrink-0" />
                            <p className="font-medium">{message.text}</p>
                        </div>
                    )}

                    <div className="space-y-8">
                        {/* Basic Info */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Profile Picture URL</label>
                                <input
                                    type="text"
                                    value={profilePicture}
                                    onChange={(e) => setProfilePicture(e.target.value)}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                                    placeholder="https://..."
                                />
                            </div>
                            <div className="md:row-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-1">Bio</label>
                                <textarea
                                    value={bio}
                                    onChange={(e) => setBio(e.target.value)}
                                    className="w-full h-32 px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none resize-none"
                                    placeholder="Tell others about yourself..."
                                ></textarea>
                            </div>
                            <div className="flex items-center gap-4 hidden md:flex">
                                <img src={profilePicture || 'https://via.placeholder.com/150'} alt="Preview" className="h-16 w-16 rounded-full object-cover border-2 border-indigo-100 shadow-sm" />
                                <span className="text-sm text-gray-500">Live Preview</span>
                            </div>
                        </div>

                        <hr className="border-gray-100" />

                        {/* Skills Teach section */}
                        <div>
                            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                                <span className="bg-indigo-100 text-indigo-700 p-1.5 rounded-lg"><Plus className="h-4 w-4" /></span>
                                Skills I can Teach
                            </h3>

                            <div className="flex flex-col sm:flex-row gap-3 mb-4">
                                <select
                                    value={teachSelect}
                                    onChange={(e) => setTeachSelect(e.target.value)}
                                    className="flex-grow px-4 py-2 border border-gray-300 rounded-xl outline-none"
                                >
                                    <option value="">Select a skill...</option>
                                    {globalSkills.map(s => <option key={s._id} value={s._id}>{s.name} ({s.category})</option>)}
                                </select>
                                <select
                                    value={teachLevel}
                                    onChange={(e) => setTeachLevel(e.target.value)}
                                    className="px-4 py-2 border border-gray-300 rounded-xl outline-none"
                                >
                                    <option value="Beginner">Beginner</option>
                                    <option value="Intermediate">Intermediate</option>
                                    <option value="Advanced">Advanced</option>
                                </select>
                                <button onClick={addTeachSkill} type="button" className="bg-indigo-600 text-white px-4 py-2 rounded-xl font-medium hover:bg-indigo-700 transition">
                                    Add
                                </button>
                            </div>

                            <div className="flex flex-wrap gap-2">
                                {mySkillsTeach.map((st, i) => (
                                    <div key={i} className="bg-indigo-50 border border-indigo-100 text-indigo-800 px-3 py-1.5 rounded-full text-sm font-medium flex items-center gap-2">
                                        {st.skill.name || globalSkills.find(g => g._id === st.skill)?.name} <span className="opacity-60 text-xs">({st.level})</span>
                                        <button onClick={() => removeTeachSkill(st.skill._id || st.skill)} className="hover:text-red-500 transition-colors"><X className="h-4 w-4" /></button>
                                    </div>
                                ))}
                                {mySkillsTeach.length === 0 && <span className="text-sm text-gray-400 italic">No teaching skills added yet.</span>}
                            </div>
                        </div>

                        {/* Skills Learn section */}
                        <div>
                            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                                <span className="bg-pink-100 text-pink-700 p-1.5 rounded-lg"><Plus className="h-4 w-4" /></span>
                                Skills I want to Learn
                            </h3>

                            <div className="flex flex-col sm:flex-row gap-3 mb-4">
                                <select
                                    value={learnSelect}
                                    onChange={(e) => setLearnSelect(e.target.value)}
                                    className="flex-grow px-4 py-2 border border-gray-300 rounded-xl outline-none"
                                >
                                    <option value="">Select a skill to learn...</option>
                                    {globalSkills.map(s => <option key={s._id} value={s._id}>{s.name} ({s.category})</option>)}
                                </select>
                                <select
                                    value={learnLevel}
                                    onChange={(e) => setLearnLevel(e.target.value)}
                                    className="px-4 py-2 border border-gray-300 rounded-xl outline-none"
                                >
                                    <option value="Beginner">Beginner</option>
                                    <option value="Intermediate">Intermediate</option>
                                    <option value="Advanced">Advanced</option>
                                </select>
                                <button onClick={addLearnSkill} type="button" className="bg-pink-600 text-white px-4 py-2 rounded-xl font-medium hover:bg-pink-700 transition">
                                    Add
                                </button>
                            </div>

                            <div className="flex flex-wrap gap-2">
                                {mySkillsLearn.map((s, i) => (
                                    <div key={i} className="bg-pink-50 border border-pink-100 text-pink-800 px-3 py-1.5 rounded-full text-sm font-medium flex items-center gap-2">
                                        {s.skill?.name || globalSkills.find(g => g._id === (s.skill?._id || s.skill))?.name || s.name || globalSkills.find(g => g._id === s)?.name}
                                        <span className="opacity-60 text-xs">({s.level || 'Beginner'})</span>
                                        <button onClick={() => removeLearnSkill(s.skill?._id || s.skill || s._id || s)} className="hover:text-red-500 transition-colors"><X className="h-4 w-4" /></button>
                                    </div>
                                ))}
                                {mySkillsLearn.length === 0 && <span className="text-sm text-gray-400 italic">No learning skills added yet.</span>}
                            </div>
                        </div>

                        <div className="pt-4 border-t border-gray-100 flex justify-end">
                            <button
                                onClick={handleUpdateProfile}
                                disabled={loading}
                                className="flex items-center gap-2 bg-gray-900 hover:bg-black text-white px-8 py-3 rounded-full font-bold shadow-lg transition-transform hover:-translate-y-0.5 disabled:opacity-70"
                            >
                                <Save className="h-5 w-5" />
                                {loading ? 'Saving...' : 'Save Profile Settings'}
                            </button>
                        </div>

                    </div>
                </div>
            </div>
        </div>
    );
};

export default Profile;
