import React, { useState, useRef, useEffect } from 'react';
import { Send, Loader2, Compass, MapPin, GraduationCap, BookOpen, Users, ClipboardList } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import './App.css';

// ---- Customize these for your department ----
const DEPARTMENT_NAME = 'BSIT Department';
const SCHOOL_NAME = 'CPSU Main Campus';
const TAGLINE = 'Your campus guide, online 24/7';
const DESCRIPTION =
  'Ask me anything about the BSIT program \u2014 courses, requirements, faculty, or how to get around the department.';

const QUICK_TOPICS = [
  { label: 'Courses offered', icon: BookOpen, prompt: 'What courses are offered in the BSIT program?' },
  { label: 'Enrollment steps', icon: ClipboardList, prompt: 'How do I enroll as a BSIT student?' },
  { label: 'Faculty & staff', icon: Users, prompt: 'Who are the faculty members in the BSIT department?' },
  { label: 'Campus location', icon: MapPin, prompt: 'Where is the BSIT department located on campus?' },
];
// -----------------------------------------------

function App() {
  const [messages, setMessages] = useState([
    { sender: 'bot', text: `Hello! I'm the ${DEPARTMENT_NAME} assistant. How can I help you today?` },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const sendMessage = async (text) => {
    const userMessage = text.trim();
    if (!userMessage || loading) return;

    setInput('');
    setMessages((prev) => [...prev, { sender: 'user', text: userMessage }]);
    setLoading(true);

    try {
      const response = await fetch('http://localhost:5000/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMessage }),
      });

      const data = await response.json();
      const botReply = data.reply || data.error || 'No response received from backend.';
      setMessages((prev) => [...prev, { sender: 'bot', text: botReply }]);
    } catch (error) {
      console.error('Error sending message:', error);
      setMessages((prev) => [
        ...prev,
        { sender: 'bot', text: 'Error: Unable to connect to backend server.' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSend = (e) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <div className="dashboard">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">
            <Compass size={22} strokeWidth={2.2} />
          </div>
          <div>
            <h1>{DEPARTMENT_NAME}</h1>
            <span className="brand-sub">{SCHOOL_NAME}</span>
          </div>
        </div>

        <p className="tagline">{TAGLINE}</p>
        <p className="description">{DESCRIPTION}</p>

        <div className="divider" />

        <span className="section-label">Ask about</span>
        <div className="topics">
          {QUICK_TOPICS.map((topic) => {
            const Icon = topic.icon;
            return (
              <button
                key={topic.label}
                className="topic-chip"
                onClick={() => sendMessage(topic.prompt)}
                disabled={loading}
              >
                <Icon size={16} />
                <span>{topic.label}</span>
              </button>
            );
          })}
        </div>

        <div className="sidebar-footer">
          <GraduationCap size={14} />
          <span>Powered by Gemini AI</span>
        </div>
      </aside>

      <main className="chat-panel">
        <header className="chat-topbar">
          <div className="status-dot" />
          <span>Assistant online</span>
        </header>

        <div className="chat-box">
          {messages.map((msg, index) => (
            <div key={index} className={`chat-message ${msg.sender}`}>
              <div className="message-content">
                {msg.sender === 'bot' ? (
                  <ReactMarkdown>{msg.text}</ReactMarkdown>
                ) : (
                  msg.text
                )}
              </div>
            </div>
          ))}

          {loading && (
            <div className="chat-message bot">
              <div className="message-content loading-content">
                <Loader2 className="spinner" size={16} />
                <span>Thinking...</span>
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        <form className="chat-input-form" onSubmit={handleSend}>
          <input
            type="text"
            placeholder="Type your question..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={loading}
          />
          <button type="submit" disabled={loading || !input.trim()}>
            <Send size={16} />
          </button>
        </form>
      </main>
    </div>
  );
}

export default App;