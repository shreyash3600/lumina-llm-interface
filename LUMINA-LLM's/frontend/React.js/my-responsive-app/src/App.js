import axios from 'axios';
import React, { useState, useEffect, useRef, useCallback } from 'react';

// --- Icon Components ---
const PlusIcon = () => <svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 4V20M4 12H20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>;
const SendIcon = () => <svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M22 2L11 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"></path><path d="M22 2L15 22L11 13L2 9L22 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"></path></svg>;
const EditIcon = () => <svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M11 4H4C3.46957 4 2.96086 4.21071 2.58579 4.58579C2.21071 4.96086 2 5.46957 2 6V20C2 20.5304 2.21071 21.0391 2.58579 21.4142C2.96086 21.7893 3.46957 22 4 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><path d="M18.5 2.5C18.8978 2.10218 19.4374 1.87868 20 1.87868C20.5626 1.87868 21.1022 2.10218 21.5 2.5C21.8978 2.89782 22.1213 3.43739 22.1213 4C22.1213 4.56261 21.8978 5.10218 21.5 5.5L12 15L8 16L9 12L18.5 2.5Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>;
const DeleteIcon = () => <svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M3 6H5H21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><path d="M8 6V4C8 3.46957 8.21071 2.96086 8.58579 2.58579C8.96086 2.21071 9.46957 2 10 2H14C14.5304 2 15.0391 2.21071 15.4142 2.58579C15.7893 2.96086 16 3.46957 16 4V6M19 6V20C19 20.5304 18.7893 21.0391 18.4142 21.4142C18.0391 21.7893 17.5304 22 17 22H7C6.46957 22 5.96086 21.7893 5.58579 21.4142C5.21071 21.0391 5 20.5304 5 20V6H19Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>;
const MenuIcon = () => <svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M3 12H21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><path d="M3 6H21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><path d="M3 18H21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>;
const LoaderIcon = () => <div className="loader-icon"></div>;

// --- Components ---
const MessageBubble = React.memo(({ message, isTyping }) => ( <div className={`message-group ${message.type}`}><div className={`message-bubble ${message.type}`}>{message.content}{isTyping && <span className="typing-cursor"></span>}</div></div> ));
const ChatWindow = React.memo(({ conversation, isAgentTyping }) => { const chatEndRef = useRef(null); useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [conversation, isAgentTyping]); return ( <div className="chat-window">{conversation.length === 0 ? ( <div className="welcome-screen"><h1 className="welcome-title">Project LUMINA</h1></div> ) : ( conversation.map((message, index) => <MessageBubble key={message.id} message={message} isTyping={isAgentTyping && index === conversation.length - 1} />) )}<div ref={chatEndRef} /></div> ); });
const Sidebar = React.memo(({ isOpen, history, onSelect, onNew, onRename, onDelete, editingId, setEditingId, setEditingTitle, editingTitle }) => { const saveRename = useCallback((id) => { onRename(id, editingTitle); setEditingId(null); }, [onRename, editingTitle, setEditingId]); return ( <aside className={`sidebar ${isOpen ? 'open' : ''}`}><button className="new-chat-btn" onClick={onNew}><PlusIcon /> New Session</button><div className="conversation-list">{history.length > 0 ? history.map((conv) => ( <div key={conv.id} className="conversation-item" onClick={() => onSelect(conv.id)}>{editingId === conv.id ? ( <input type="text" className="rename-input" value={editingTitle} onChange={(e) => setEditingTitle(e.target.value)} onBlur={() => saveRename(conv.id)} onKeyDown={(e) => e.key === 'Enter' && saveRename(conv.id)} autoFocus onClick={(e) => e.stopPropagation()} /> ) : ( <><div className="conversation-title">{conv.title}</div><div className="conversation-actions"><button className="action-btn" aria-label="Rename" onClick={(e) => { e.stopPropagation(); setEditingId(conv.id); setEditingTitle(conv.title); }}><EditIcon /></button><button className="action-btn delete" aria-label="Delete" onClick={(e) => { e.stopPropagation(); onDelete(conv.id); }}><DeleteIcon /></button></div></> )}</div> )) : isOpen && <div className="empty-history">No past sessions.</div>}</div></aside> ); });
const Header = React.memo(({ onToggle, selectedOption }) => ( <header className="header"><button className="toggle-sidebar-btn" onClick={onToggle} aria-label="Toggle Sidebar"><MenuIcon /></button><div className="current-mode">{selectedOption}</div></header> ));

// --- Root App Component ---
function App() {
    const [selectedOption, setSelectedOption] = useState('Q&A');
    const [inputValue, setInputValue] = useState('');
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [currentConversation, setCurrentConversation] = useState([]);
    const [conversationHistory, setConversationHistory] = useState([]);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [editingTitle, setEditingTitle] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isAgentTyping, setIsAgentTyping] = useState(false);
    const [imagePreview, setImagePreview] = useState(null);
    const [imageFile, setImageFile] = useState(null);
    const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
    const dropdownRef = useRef(null);
    const fileInputRef = useRef(null);
    const typingTimeoutRef = useRef(null);

    useEffect(() => { const handleMouseMove = (event) => setMousePos({ x: event.clientX, y: event.clientY }); window.addEventListener('mousemove', handleMouseMove); return () => window.removeEventListener('mousemove', handleMouseMove); }, []);
    useEffect(() => () => { if (imagePreview) URL.revokeObjectURL(imagePreview) }, [imagePreview]);
    
    const handleFileChange = useCallback((e) => {
        const file = e.target.files[0];
        if (file) {
            if(imagePreview) URL.revokeObjectURL(imagePreview);
            setImageFile(file);
            setImagePreview(URL.createObjectURL(file));
        }
    }, [imagePreview]);

    const handleRemoveImage = useCallback(() => {
        if (imagePreview) URL.revokeObjectURL(imagePreview);
        setImagePreview(null);
        setImageFile(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
    }, [imagePreview]);

    const streamResponse = useCallback((fullText) => {
        if (!fullText) { setIsAgentTyping(false); return; }
        const newAgentMessage = { id: Date.now() + 1, type: 'agent', content: '' };
        setCurrentConversation(prev => [...prev, newAgentMessage]);
        setIsAgentTyping(true); let index = 0;
        clearTimeout(typingTimeoutRef.current);
        const typeChar = () => {
            if (index < fullText.length) {
                setCurrentConversation(prev => {
                    const newConv = [...prev];
                    if (newConv.length > 0) newConv[newConv.length - 1].content = fullText.substring(0, index + 1);
                    return newConv;
                });
                index++;
                typingTimeoutRef.current = setTimeout(typeChar, 20);
            } else { setIsAgentTyping(false); }
        };
        typeChar();
    }, [setIsAgentTyping]);

    // =======================================================================
    // --- THIS IS THE CORRECTED AND FINAL handleSubmit FUNCTION ---
    // =======================================================================
    const handleSubmit = useCallback(async (e) => {
        e?.preventDefault();
        if ((!inputValue.trim() && !imageFile) || isLoading || isAgentTyping) return;

        setIsLoading(true);

        const userMessageContent = imageFile && selectedOption === 'Image Classifier' ? `Analyzing Image: ${imageFile.name}` : inputValue;
        const newMessage = { id: Date.now(), type: 'user', content: userMessageContent };
        setCurrentConversation(prev => [...prev, newMessage]);
        
        const formData = new FormData();
        formData.append('prompt', inputValue.trim() || 'Analyze the attached image');
        if (imageFile) {
            formData.append('file', imageFile);
        }
        
        const tempInputValue = inputValue;
        setInputValue('');
        handleRemoveImage();

        try {
            // ALWAYS call the single, unified endpoint. The backend will handle routing.
            const url = 'http://localhost:8000/process_query/';
            const response = await axios.post(url, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            
            streamResponse(response.data.response || "Analysis complete.");

        } catch (error) {
            console.error("API Error:", error);
            const errorText = `// ERROR: ${error.message || 'Could not connect to the neural hub.'}`;
            streamResponse(errorText);
            // Restore input on error so the user doesn't lose their message
            setInputValue(tempInputValue);
        } finally {
            setIsLoading(false);
        }
    }, [inputValue, imageFile, selectedOption, isLoading, isAgentTyping, handleRemoveImage, streamResponse, setCurrentConversation]);
    // =======================================================================
    // --- END OF THE CHANGE ---
    // =======================================================================

    const startNewChat = useCallback(() => { if (currentConversation.length > 0 && !isAgentTyping) { const newEntry = { id: Date.now(), messages: currentConversation, title: currentConversation[0]?.content.substring(0, 30) + '...' || 'New Chat' }; setConversationHistory(prev => [newEntry, ...prev]); } setCurrentConversation([]); handleRemoveImage(); clearTimeout(typingTimeoutRef.current); setIsAgentTyping(false); }, [currentConversation, isAgentTyping, handleRemoveImage, setConversationHistory]);
    const handleOptionChange = useCallback((option) => { setSelectedOption(option); setIsDropdownOpen(false); setInputValue(''); handleRemoveImage(); }, [handleRemoveImage]);
    const loadConversation = useCallback((id) => { const convo = conversationHistory.find(c => c.id === id); if (convo) { setCurrentConversation(convo.messages || []); clearTimeout(typingTimeoutRef.current); setIsAgentTyping(false); } }, [conversationHistory]);
    const handleRename = useCallback((id, newTitle) => { if (newTitle.trim()) { setConversationHistory(prev => prev.map(c => c.id === id ? { ...c, title: newTitle.trim() } : c)); } }, []);
    const handleDelete = useCallback((id) => { const isCurrent = currentConversation.length > 0 && conversationHistory.find(c => c.id === id)?.messages[0]?.id === currentConversation[0]?.id; if (isCurrent) { setCurrentConversation([]); } setConversationHistory(prev => prev.filter(c => c.id !== id)); }, [conversationHistory, currentConversation]);
    useEffect(() => { const handleClickOutside = (event) => { if (dropdownRef.current && !dropdownRef.current.contains(event.target)) setIsDropdownOpen(false); }; document.addEventListener('mousedown', handleClickOutside); return () => document.removeEventListener('mousedown', handleClickOutside); }, []);

    const hasContent = inputValue.trim().length > 0 || imagePreview;

    return (
        <div className="app-container" style={{ '--mouse-x': `${mousePos.x}px`, '--mouse-y': `${mousePos.y}px` }}>
            <style jsx global>{`@import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;700&family=Orbitron:wght@700;900&display=swap'); :root { --bg-color: #0d0c1d; --primary-glow: #00ff9f; --secondary-glow: #ff0080; --tertiary-glow: #00d4ff; --text-color: #e0e0e0; --text-dark: #888; --font-primary: 'JetBrains Mono', monospace; --font-display: 'Orbitron', sans-serif; } * { margin: 0; padding: 0; box-sizing: border-box; scrollbar-width: thin; scrollbar-color: var(--primary-glow) transparent; } *::-webkit-scrollbar { width: 6px; } *::-webkit-scrollbar-track { background: transparent; } *::-webkit-scrollbar-thumb { background-color: var(--primary-glow); border-radius: 20px; border: 3px solid transparent; } `}</style>
            <style jsx>{`.app-container { height: 100vh; width: 100vw; font-family: var(--font-primary); background-color: var(--bg-color); display: flex; position: relative; overflow: hidden; color: var(--text-color); } .app-container::before, .app-container::after { content: ''; position: fixed; top: 0; left: 0; width: 100%; height: 100%; pointer-events: none; } .app-container::before { background: radial-gradient(circle at 20% 30%, rgba(0, 255, 159, 0.1) 0%, transparent 40%), radial-gradient(circle at 80% 70%, rgba(255, 0, 128, 0.08) 0%, transparent 40%); animation: bgPulse 8s ease-in-out infinite; z-index: 1; } .app-container::after { background: repeating-linear-gradient(0deg, rgba(0,255,159,0.05) 0, rgba(0,255,159,0.05) 1px, transparent 1px, transparent 24px), repeating-linear-gradient(90deg, rgba(255,0,128,0.05) 0, rgba(255,0,128,0.05) 1px, transparent 1px, transparent 24px); animation: gridFlicker 12s infinite linear; z-index: 0; } .mouse-spotlight { position: fixed; top: 0; left: 0; width: 100%; height: 100%; pointer-events: none; z-index: 2; background: radial-gradient(600px circle at var(--mouse-x) var(--mouse-y), rgba(0, 255, 159, 0.06), transparent 80%); } .typing-cursor { display: inline-block; width: 8px; height: 1em; background-color: var(--primary-glow); margin-left: 4px; animation: blink 1s step-end infinite; vertical-align: bottom; } @keyframes blink { from, to { background-color: transparent; } 50% { background-color: var(--primary-glow); } } .loader-icon { width: 20px; height: 20px; border: 2px solid rgba(13, 12, 29, 0.5); border-top-color: var(--bg-color); border-radius: 50%; animation: spin 1s linear infinite; } @keyframes spin { to { transform: rotate(360deg); } } @keyframes bgPulse { 0%, 100% { opacity: 0.8; } 50% { opacity: 1; } } @keyframes gridFlicker { 0%, 100% { opacity: 0.5; } 50% { opacity: 0.8; } } @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } } .sidebar { width: 0; background: rgba(20, 20, 35, 0.8); border-right: 1px solid rgba(0,255,159,0.2); display: flex; flex-direction: column; transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1); overflow: hidden; backdrop-filter: blur(10px); position: relative; z-index: 11; flex-shrink: 0; } .sidebar.open { width: 260px; padding: 20px 0; } .new-chat-btn { margin: 0 20px 20px; padding: 12px 16px; background: transparent; border: 1px solid rgba(0,255,159,0.3); border-radius: 4px; color: var(--primary-glow); cursor: pointer; display: flex; align-items: center; gap: 10px; transition: all 0.2s ease; opacity: ${isSidebarOpen ? '1' : '0'}; font-size: 14px; font-family: var(--font-primary); white-space: nowrap; } .new-chat-btn:hover { background: rgba(0,255,159,0.1); border-color: var(--primary-glow); box-shadow: 0 0 20px rgba(0,255,159,0.5); transform: translateY(-2px); } .conversation-list { flex-grow: 1; overflow-y: auto; padding: 0 20px; opacity: ${isSidebarOpen ? '1' : '0'}; } .conversation-item { display: flex; align-items: center; padding: 8px 12px; margin-bottom: 8px; border-radius: 4px; cursor: pointer; transition: background 0.2s ease, color 0.2s ease; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; position: relative; } .conversation-item:hover { background: rgba(0,255,159,0.1); } .conversation-title { flex-grow: 1; overflow: hidden; text-overflow: ellipsis; font-size: 14px; color: var(--text-color); } .conversation-actions { display: flex; gap: 8px; position: absolute; right: 12px; top: 50%; transform: translateY(-50%); background: rgba(0,255,159,0.1); padding: 4px; border-radius: 4px; opacity: 0; pointer-events: none; transition: opacity 0.2s ease; } .conversation-item:hover .conversation-actions { opacity: 1; pointer-events: auto; } .action-btn { background: none; border: none; color: var(--text-dark); cursor: pointer; font-size: 16px; transition: color 0.2s ease, transform 0.2s ease; } .action-btn:hover { transform: translateY(-2px) scale(1.1); color: var(--primary-glow); } .action-btn.delete:hover { color: var(--secondary-glow); } .rename-input { width: 100%; background: #0d0c1d; border: 1px solid var(--primary-glow); color: var(--text-color); padding: 6px 8px; border-radius: 4px; font-family: var(--font-primary); font-size: 14px; outline: none; } .empty-history { color: var(--text-dark); text-align: center; font-style: italic; padding: 20px; } .main-content { flex-grow: 1; display: flex; flex-direction: column; position: relative; z-index: 3; min-width: 0; } .header { position: absolute; top: 20px; left: 20px; display: flex; align-items: center; gap: 16px; z-index: 20; } .toggle-sidebar-btn { background: rgba(20, 20, 35, 0.8); border: 1px solid rgba(0, 255, 159, 0.3); color: var(--primary-glow); cursor: pointer; font-size: 20px; padding: 8px; border-radius: 4px; transition: all 0.2s ease; backdrop-filter: blur(5px); display: flex; align-items: center; justify-content: center; } .toggle-sidebar-btn:hover { background: rgba(0,255,159,0.1); border-color: var(--primary-glow); box-shadow: 0 0 20px rgba(0,255,159,0.5); transform: translateY(-2px); } .current-mode { font-family: var(--font-display); font-size: 18px; color: var(--tertiary-glow); text-transform: uppercase; letter-spacing: 2px; text-shadow: 0 0 8px var(--tertiary-glow); } .chat-window { flex-grow: 1; overflow-y: auto; padding: 80px 40px 20px; } .welcome-screen { flex-grow: 1; display: flex; flex-direction: column; justify-content: center; align-items: center; text-align: center; padding: 40px; animation: fadeIn 1s ease; } .welcome-title { font-family: var(--font-display); font-size: clamp(2rem, 5vw, 3.5rem); font-weight: 900; line-height: 1.2; background: linear-gradient(45deg, var(--primary-glow), var(--tertiary-glow), var(--secondary-glow)); -webkit-background-clip: text; -webkit-text-fill-color: transparent; text-shadow: 0 0 30px rgba(0,255,159,0.3); animation: textGlitch 5s infinite; } @keyframes textGlitch { 2%, 64% { transform: translate(2px, 0) skew(0deg); } 4%, 60% { transform: translate(-2px, 0) skew(0deg); } 62% { transform: translate(0, 0) skew(5deg); } } .message-group { margin-bottom: 24px; animation: messageSlideIn 0.5s ease-out; max-width: 75%; display: flex; flex-direction: column; } @keyframes messageSlideIn { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } } .message-group.user { margin-left: auto; align-items: flex-end; } .message-group.agent { margin-right: auto; align-items: flex-start; } .message-bubble { padding: 12px 16px; border-radius: 16px; line-height: 1.6; font-size: 14px; backdrop-filter: blur(5px); position: relative; white-space: pre-wrap; word-wrap: break-word; } .message-bubble.user { background: rgba(0, 255, 159, 0.1); border: 1px solid rgba(0, 255, 159, 0.3); border-top-right-radius: 4px; color: var(--text-color); } .message-bubble.agent { background: rgba(20, 20, 35, 0.6); border: 1px solid rgba(255, 0, 128, 0.2); border-top-left-radius: 4px; color: var(--text-color); } .input-container-wrapper { position: absolute; bottom: 0; left: 0; right: 0; padding: 20px 40px; transition: transform 0.6s cubic-bezier(0.4, 0, 0.2, 1); transform: ${currentConversation.length === 0 ? 'translateY(-35vh)' : 'translateY(0)'}; z-index: 100; } .input-container { max-width: 800px; margin: 0 auto; position: relative; display: flex; flex-direction: column; align-items: center;} .image-preview-container { position: relative; display: inline-block; margin-bottom: 15px; animation: previewFadeIn 0.3s ease; } @keyframes previewFadeIn { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } } .image-preview-thumbnail { max-height: 120px; max-width: 240px; border-radius: 8px; border: 1px solid var(--secondary-glow); box-shadow: 0 0 15px rgba(255, 0, 128, 0.4); object-fit: cover; } .remove-image-btn { position: absolute; top: -12px; right: -12px; width: 24px; height: 24px; background: rgba(20, 20, 35, 0.9); color: var(--secondary-glow); border: 1px solid var(--secondary-glow); border-radius: 50%; display: flex; align-items: center; justify-content: center; cursor: pointer; font-size: 14px; font-weight: bold; transition: all 0.2s ease; backdrop-filter: blur(5px); } .remove-image-btn:hover { background: var(--secondary-glow); color: var(--bg-color); transform: translateY(-2px) scale(1.1); box-shadow: 0 0 10px var(--secondary-glow); } .input-area { width: 100%; display: flex; align-items: center; gap: 12px; background: rgba(20, 20, 35, 0.9); border: 1px solid rgba(0,255,159,0.3); border-radius: 12px; padding: 8px 12px; transition: all 0.2s ease; backdrop-filter: blur(15px); box-shadow: 0 0 30px rgba(0,0,0,0.5); } .input-area:focus-within { border-color: var(--primary-glow); box-shadow: 0 0 20px rgba(0,255,159,0.3); } .dropdown-toggle { position: relative; } .plus-btn { width: 36px; height: 36px; border-radius: 8px; background: transparent; border: 1px solid rgba(0,255,159,0.3); color: var(--primary-glow); display: flex; align-items: center; justify-content: center; font-size: 20px; cursor: pointer; transition: all 0.3s ease; } .plus-btn:hover { transform: translateY(-2px) scale(1.05); border-color: var(--primary-glow); } .plus-btn.open { transform: rotate(45deg); background: rgba(0,255,159,0.1); } .dropdown-menu { position: absolute; bottom: 50px; left: 0; background: rgba(20, 20, 35, 0.95); border: 1px solid rgba(0,255,159,0.3); border-radius: 8px; overflow: hidden; box-shadow: 0 8px 24px rgba(0,0,0,0.5); min-width: 220px; z-index: 1000; animation: dropdownFadeIn 0.2s ease-out; backdrop-filter: blur(15px); } @keyframes dropdownFadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } } .dropdown-menu div { padding: 12px 18px; cursor: pointer; color: var(--text-color); font-size: 14px; transition: all 0.2s ease; } .dropdown-menu div:hover { background: rgba(0,255,159,0.1); color: var(--primary-glow); } .main-input-wrapper { flex-grow: 1; position: relative; } .chat-input { width: 100%; border: none; outline: none; background: transparent; color: var(--text-color); font-size: 16px; line-height: 1.5; padding: 8px 0; font-family: var(--font-primary); } .chat-input::placeholder { color: var(--text-dark); opacity: 1; } .file-input { position: absolute; left: 0; top: 0; width: 100%; height: 100%; opacity: 0; cursor: pointer; } .send-btn { width: 36px; height: 36px; border-radius: 8px; background: var(--primary-glow); color: var(--bg-color); border: none; display: flex; align-items: center; justify-content: center; font-size: 18px; cursor: pointer; transition: all 0.2s ease; } .send-btn:hover:not(:disabled) { transform: translateY(-2px) scale(1.05); box-shadow: 0 0 15px var(--primary-glow); } .send-btn:disabled { opacity: 0.5; cursor: not-allowed; } `}</style>
            
            <div className="mouse-spotlight"></div>
            <Sidebar isOpen={isSidebarOpen} history={conversationHistory} onSelect={loadConversation} onNew={startNewChat} onRename={handleRename} onDelete={handleDelete} editingId={editingId} setEditingId={setEditingId} editingTitle={editingTitle} setEditingTitle={setEditingTitle} />
            <main className="main-content">
                <Header onToggle={() => setIsSidebarOpen(p => !p)} selectedOption={selectedOption}/>
                <ChatWindow conversation={currentConversation} isAgentTyping={isAgentTyping}/>
                <div className="input-container-wrapper">
                  <div className="input-container">
                    {imagePreview && selectedOption === 'Image Classifier' && (
                      <div className="image-preview-container">
                        <img src={imagePreview} alt="Preview" className="image-preview-thumbnail" />
                        <button onClick={handleRemoveImage} className="remove-image-btn" aria-label="Remove Image">&times;</button>
                      </div>
                    )}
                    
                    <form className="input-area" onSubmit={handleSubmit}>
                      <div className="dropdown-toggle" ref={dropdownRef}>
                        <button type="button" className={`plus-btn ${isDropdownOpen ? 'open' : ''}`} onClick={() => setIsDropdownOpen(p => !p)} aria-label="Select Mode">
                          <PlusIcon />
                        </button>
                        {isDropdownOpen && (
                          <div className="dropdown-menu">
                            <div role="button" tabIndex={0} onClick={() => handleOptionChange('Q&A')}>Q&A</div>
                            <div role="button" tabIndex={0} onClick={() => handleOptionChange('Image Classifier')}>Image Classifier</div>
                            <div role="button" tabIndex={0} onClick={() => handleOptionChange('Situation Solver')}>Situation Solver</div>
                          </div>
                        )}
                      </div>
                      <div className="main-input-wrapper">
                        {selectedOption === 'Image Classifier' ? (
                          <>
                            <input className="chat-input" type="text" placeholder={imagePreview ? 'Add a question for the image...' : 'Click to upload an image...'} value={inputValue} onChange={(e) => setInputValue(e.target.value)} disabled={isLoading || isAgentTyping} onKeyPress={(e) => {if (e.key === 'Enter' && !e.shiftKey) handleSubmit(e);}} />
                            <input ref={fileInputRef} type="file" className="file-input" accept="image/*" onChange={handleFileChange} disabled={isLoading || isAgentTyping} />
                          </>
                        ) : (
                          <input className="chat-input" type="text" placeholder="Ask me anything..." value={inputValue} onChange={(e) => setInputValue(e.target.value)} disabled={isLoading || isAgentTyping} onKeyPress={(e) => {if (e.key === 'Enter' && !e.shiftKey) handleSubmit(e);}} />
                        )}
                      </div>
                      <button type="submit" className="send-btn" disabled={!hasContent || isLoading || isAgentTyping} aria-label="Send Message">
                        {isLoading ? <LoaderIcon /> : <SendIcon />}
                      </button>
                    </form>
                  </div>
                </div>
            </main>
        </div>
    );
}

export default App;