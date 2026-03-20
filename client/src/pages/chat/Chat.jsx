import React, { useState, useEffect, useContext, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import io from 'socket.io-client';
import { AuthContext } from '../../context/AuthContext';
import { Send, ArrowLeft, Loader2, Calendar } from 'lucide-react';

const Chat = () => {
    const { matchId } = useParams();
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();

    const [messages, setMessages] = useState([]);
    const [inputMsg, setInputMsg] = useState('');
    const [loading, setLoading] = useState(true);

    const socketRef = useRef(null);
    const messagesEndRef = useRef(null);

    // Auto-scroll to bottom of chat
    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    useEffect(() => {
        const initChat = async () => {
            try {
                // 1. Fetch historic messages from DB via REST
                const res = await axios.get(`/chats/${matchId}`);
                setMessages(res.data.data.chats);

                // 2. Initialize Socket Connection
                const token = localStorage.getItem('token');
                socketRef.current = io('http://localhost:5001', {
                    auth: { token }
                });

                // 3. Emit Join Room
                socketRef.current.emit('joinChat', { matchId });

                // 4. Listen for incoming WebSocket broadcasts
                socketRef.current.on('newMessage', (message) => {
                    setMessages((prev) => [...prev, message]);
                });

                setLoading(false);
            } catch (err) {
                console.error("Chat initialization error:", err);
                alert(err.response?.data?.message || 'Error loading chat. Are you sure you are Accepted?');
                navigate('/matches');
            }
        };

        initChat();

        // Cleanup on unmount
        return () => {
            if (socketRef.current) socketRef.current.disconnect();
        };
    }, [matchId, navigate]);

    const handleSendMessage = (e) => {
        e.preventDefault();
        if (!inputMsg.trim() || !socketRef.current) return;

        // Send to WebSocket backend
        socketRef.current.emit('sendMessage', {
            matchId,
            content: inputMsg.trim()
        });

        setInputMsg('');
    };

    if (loading) return <div className="flex h-[80vh] items-center justify-center"><Loader2 className="h-10 w-10 animate-spin text-indigo-600" /></div>;

    return (
        <div className="max-w-4xl mx-auto px-4 py-8 h-[90vh] flex flex-col">

            {/* Header */}
            <div className="bg-white rounded-t-3xl shadow-sm border border-gray-100 p-4 flex items-center justify-between z-10">
                <div className="flex items-center gap-4">
                    <button onClick={() => navigate(-1)} className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-500">
                        <ArrowLeft className="h-5 w-5" />
                    </button>
                    <div>
                        <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">Match Room</h2>
                        <p className="text-xs text-gray-500 font-mono hidden sm:block bg-gray-100 px-2 rounded">ID: {matchId}</p>
                    </div>
                </div>
                <button
                    onClick={() => navigate(`/sessions/new/${matchId}`)}
                    className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold px-4 py-2 rounded-xl text-sm flex items-center gap-2 transition-colors"
                >
                    <Calendar className="h-4 w-4" /> Schedule Session
                </button>
            </div>

            {/* Messages Window */}
            <div className="flex-grow bg-gray-50 p-6 overflow-y-auto border-x border-gray-100 flex flex-col gap-4">
                {messages.length === 0 ? (
                    <div className="text-center text-gray-400 mt-20 italic">No messages yet. Say hello!</div>
                ) : (
                    messages.map((msg, idx) => {
                        const isMe = msg.sender._id === user._id || msg.sender === user._id; // Accommodate populated or unpopulated
                        return (
                            <div key={idx} className={`flex max-w-[80%] ${isMe ? 'ml-auto flex-row-reverse' : ''} gap-3`}>
                                <img
                                    src={isMe ? user.profilePicture : msg.sender.profilePicture}
                                    className="h-8 w-8 rounded-full border border-gray-200 mt-1 object-cover"
                                    alt="avatar"
                                />
                                <div className={`px-5 py-3 rounded-2xl shadow-sm ${isMe ? 'bg-indigo-600 text-white rounded-tr-none' : 'bg-white text-gray-800 rounded-tl-none border border-gray-100'}`}>
                                    <p className="text-[15px] whitespace-pre-wrap">{msg.content}</p>
                                    <p className={`text-[10px] mt-1 text-right ${isMe ? 'text-indigo-200' : 'text-gray-400'}`}>
                                        {new Date(msg.createdAt || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </p>
                                </div>
                            </div>
                        )
                    })
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Input Box */}
            <div className="bg-white rounded-b-3xl shadow-sm border border-gray-100 p-4">
                <form onSubmit={handleSendMessage} className="flex gap-3 relative">
                    <input
                        type="text"
                        value={inputMsg}
                        onChange={(e) => setInputMsg(e.target.value)}
                        placeholder="Type a message..."
                        className="flex-grow bg-gray-50 border border-gray-200 rounded-full px-6 py-4 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all shadow-inner"
                    />
                    <button
                        type="submit"
                        disabled={!inputMsg.trim()}
                        className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-300 text-white p-4 rounded-full transition-colors flexitems-center justify-center min-w-[56px]"
                    >
                        <Send className="h-5 w-5" />
                    </button>
                </form>
            </div>

        </div>
    );
};

export default Chat;
