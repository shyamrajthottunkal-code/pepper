import { useState, useRef, useEffect } from 'react'
import { Send, Mic, Camera, FileText, Bot, User } from 'lucide-react'
import { sendChatMessage, getConversations } from '../services/database'
import Typewriter from '../components/Typewriter'

export default function ChatPage() {
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState([
    { id: 1, role: 'assistant', content: 'Hello, I am PEPPER. Powered by Google Gemini with MongoDB. How can I help you?', isTyping: false }
  ])
  const [loading, setLoading] = useState(false)
  const [conversationId, setConversationId] = useState(null)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const messagesEndRef = useRef(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  useEffect(() => {
    loadRecentConversation()
  }, [])

  const loadRecentConversation = async () => {
    try {
      const conversations = await getConversations('default_user', { limit: 1 })
      if (conversations.length > 0) {
        const recent = conversations[0]
        setConversationId(recent.conversationId)
        setMessages(recent.messages.map(msg => ({
          id: msg._id || Date.now(),
          role: msg.role,
          content: msg.content,
          isTyping: false
        })))
      }
    } catch (error) {
      console.error('Failed to load conversation:', error)
    }
  }

  const speak = (text) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel()
      const utterance = new SpeechSynthesisUtterance(text)
      const voices = window.speechSynthesis.getVoices()
      const preferred = voices.find(v =>
        v.name.includes('Zira') ||
        v.name.includes('Samantha') ||
        v.name.includes('Female') ||
        v.name.includes('Google US English')
      )

      if (preferred) utterance.voice = preferred
      utterance.rate = 1.0
      utterance.pitch = 1.0
      utterance.onstart = () => setIsSpeaking(true)
      utterance.onend = () => setIsSpeaking(false)
      utterance.onerror = () => setIsSpeaking(false)

      window.speechSynthesis.speak(utterance)
    }
  }

  const handleSend = async () => {
    if (!input.trim()) return

    const userMsg = { id: Date.now(), role: 'user', content: input, isTyping: false }
    setMessages(prev => [...prev, userMsg])
    const currentInput = input
    setInput('')
    setLoading(true)

    try {
      const response = await sendChatMessage(currentInput, conversationId)

      if (!conversationId) {
        setConversationId(response.conversationId)
      }

      const botMsg = {
        id: Date.now() + 1,
        role: 'assistant',
        content: response.message,
        isTyping: true
      }
      setMessages(prev => [...prev, botMsg])
      speak(response.message)
    } catch (e) {
      const errorMsg = { id: Date.now() + 1, role: 'assistant', content: `System Error: ${e.message}`, isTyping: false }
      setMessages(prev => [...prev, errorMsg])
      speak("System Error.")
    } finally {
      setLoading(false)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleTypingComplete = (id) => {
    setMessages(prev => prev.map(msg =>
      msg.id === id ? { ...msg, isTyping: false } : msg
    ))
  }

  // Holographic Tilt Effect
  const handleMouseMove = (e) => {
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Calculate rotation (-10deg to 10deg)
    const rotateX = ((y / rect.height) - 0.5) * -20;
    const rotateY = ((x / rect.width) - 0.5) * 20;

    card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
    card.style.background = `rgba(255, 255, 255, 0.1)`;
  }

  const handleMouseLeave = (e) => {
    const card = e.currentTarget;
    card.style.transform = `perspective(1000px) rotateX(0) rotateY(0) scale3d(1, 1, 1)`;
    card.style.background = e.currentTarget.classList.contains('user') ? 'var(--color-secondary)' : 'rgba(255, 255, 255, 0.05)';
  }

  return (
    <div className="dashboard-grid">
      <section className="chat-section glass-panel">
        <div className="chat-history">
          {messages.length === 0 ? (
            <div className="hero-empty">
              <div className="jarvis-icon huge">
                <div className="arc-reactor">
                  <div className="core"></div>
                  <div className="ring ring-1"></div>
                  <div className="ring ring-2"></div>
                  <div className="ring ring-3"></div>
                </div>
              </div>
              <h2>SYSTEM ONLINE</h2>
              <p>Awaiting command...</p>
            </div>
          ) : (
            messages.map((msg) => (
              <div key={msg.id}
                className={`message ${msg.role === 'user' ? 'user' : 'bot'}`}
                onMouseMove={handleMouseMove}
                onMouseLeave={handleMouseLeave}
              >
                <div className="avatar">
                  {msg.role === 'assistant' ? (
                    <div className={`jarvis-icon ${isSpeaking ? 'speaking' : ''}`}>
                      <div className="arc-reactor">
                        <div className="core"></div>
                        <div className="ring ring-1"></div>
                        <div className="ring ring-2"></div>
                        <div className="ring ring-3"></div>
                      </div>
                    </div>
                  ) : (
                    <User size={18} />
                  )}
                </div>
                <div className="bubble">
                  {msg.role === 'assistant' && msg.isTyping ? (
                    <Typewriter text={msg.content} onComplete={() => handleTypingComplete(msg.id)} />
                  ) : (
                    msg.content
                  )}
                </div>
              </div>
            )))}

          {loading && (
            <div className="message bot">
              <div className="avatar">
                <div className="jarvis-icon loading-pulse">
                  <div className="arc-reactor">
                    <div className="core"></div>
                    <div className="ring ring-1"></div>
                    <div className="ring ring-2"></div>
                    <div className="ring ring-3"></div>
                  </div>
                </div>
              </div>
              <div className="bubble loading">Thinking...</div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="input-area glass-panel">
          <div className="media-controls">
            <button className="media-btn" title="Voice Command" onClick={() => alert("Listening...")}>
              <Mic size={20} className="icon-glow" />
              <span>Voice</span>
            </button>
            <button className="media-btn" title="Upload Photo/Video">
              <Camera size={20} className="icon-blue" />
              <span>Media</span>
            </button>
            <button className="media-btn" title="Upload Document">
              <FileText size={20} className="icon-blue" />
              <span>Doc</span>
            </button>
          </div>

          <div className="text-input-wrapper">
            <textarea
              placeholder="Type your command here..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
            />
            <button className="send-btn-large" onClick={handleSend} disabled={loading}>
              <Send size={24} />
            </button>
          </div>
        </div>
      </section>

      <style>{`
        .dashboard-grid {
          display: grid;
          grid-template-columns: 2fr 1fr;
          gap: 24px;
          height: calc(100vh - 180px);
        }

        @media (max-width: 900px) {
          .dashboard-grid {
            grid-template-columns: 1fr;
            height: auto;
          }
        }

        .chat-section {
          display: flex;
          flex-direction: column;
          border-radius: var(--radius-md);
          overflow: hidden;
          height: 100%;
          min-height: 500px;
          position: relative;
          z-index: 10;
        }

        .chat-history {
          flex: 1;
          padding: 20px;
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          gap: 20px;
          perspective: 1000px; /* For 3D messages */
        }

        .hero-empty {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            height: 100%;
            color: var(--color-primary);
            text-align: center;
            animation: fadeIn 1s ease-in-out;
        }
        
        .jarvis-icon.huge {
            width: 120px;
            height: 120px;
            margin-bottom: 20px;
        }

        .message {
          display: flex;
          gap: 16px; 
          max-width: 85%;
          animation: slideUp 0.4s ease;
          padding: 10px;
          border-radius: 16px;
          transition: transform 0.1s ease-out, background 0.3s;
          /* 3D Transform Defaults */
          transform-style: preserve-3d;
        }
        
        .message.user {
          align-self: flex-end;
          flex-direction: row-reverse;
        }

        .avatar {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: rgba(255,255,255,0.1);
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          box-shadow: 0 0 10px rgba(0,0,0,0.5);
        }
        
        .message.bot .avatar {
          background: transparent;
        }
        
        .message.user .avatar {
          background: var(--color-primary);
          color: black;
          box-shadow: 0 0 10px var(--color-primary);
        }

        /* JARVIS Arc Reactor Icon - REUSED from previous, slightly enhanced */
        .jarvis-icon {
          width: 40px;
          height: 40px;
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .arc-reactor {
          width: 100%;
          height: 100%;
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .core {
          width: 30%;
          height: 30%;
          border-radius: 50%;
          background: radial-gradient(circle, #00f0ff 0%, #0066ff 50%, #003366 100%);
          box-shadow: 0 0 20px #00f0ff;
          animation: coreGlow 2s ease-in-out infinite;
          position: absolute;
          z-index: 3;
        }

        .ring {
          position: absolute;
          border-radius: 50%;
          border: 1px solid;
          opacity: 0.6;
        }

        .ring-1 { width: 50%; height: 50%; border-color: #00f0ff; animation: ringRotate 3s linear infinite; }
        .ring-2 { width: 70%; height: 70%; border-color: #0099ff; animation: ringRotate 4s linear infinite reverse; }
        .ring-3 { width: 90%; height: 90%; border-color: #0066ff; animation: ringRotate 5s linear infinite; }

        @keyframes coreGlow { 0%, 100% { transform: scale(1); opacity: 1; } 50% { transform: scale(1.1); opacity: 0.8; } }
        @keyframes ringRotate { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }

        .bubble {
          padding: 16px 20px;
          border-radius: 12px;
          font-size: 1rem;
          line-height: 1.6;
          word-break: break-word;
          backdrop-filter: blur(5px);
          font-family: 'Inter', sans-serif;
        }

        .message.bot .bubble {
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(0, 240, 255, 0.2);
          border-top-left-radius: 2px;
          color: var(--color-text-main);
          box-shadow: inset 0 0 20px rgba(0,0,0,0.5);
        }

        .message.user .bubble {
          background: rgba(112, 0, 255, 0.2); 
          border: 1px solid var(--color-secondary);
          color: white;
          border-top-right-radius: 2px;
          box-shadow: 0 0 15px rgba(112, 0, 255, 0.3);
          text-shadow: 0 0 2px black;
        }
        
        .loading {
           font-style: italic;
           opacity: 0.7;
           font-family: var(--font-mono);
        }

        .input-area {
          background: rgba(3, 0, 20, 0.9);
          border-top: 1px solid var(--color-border);
          padding: 16px;
          display: flex;
          flex-direction: column;
          gap: 12px;
          box-shadow: 0 -5px 20px rgba(0,0,0,0.5);
        }

        .media-controls {
          display: flex;
          gap: 12px;
          padding-bottom: 8px;
          border-bottom: 1px solid rgba(255,255,255,0.05);
        }

        .media-btn {
          background: rgba(255,255,255,0.03);
          border: 1px solid var(--color-border);
          color: var(--color-text-muted);
          padding: 8px 16px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          gap: 8px;
          cursor: pointer;
          font-family: var(--font-mono);
          font-size: 0.8rem;
          transition: all 0.2s;
          text-transform: uppercase;
          letter-spacing: 1px;
        }

        .media-btn:hover {
          background: rgba(0, 240, 255, 0.1);
          color: var(--color-primary);
          border-color: var(--color-primary);
          box-shadow: 0 0 10px rgba(0, 240, 255, 0.2);
        }
        
        .icon-glow { color: var(--color-primary); }
        .icon-blue { color: var(--color-secondary); }

        .text-input-wrapper {
          display: flex;
          gap: 12px;
          align-items: flex-end;
          background: rgba(0,0,0,0.3);
          border-radius: 12px;
          padding: 12px;
          border: 1px solid var(--color-border);
          transition: border-color 0.3s, box-shadow 0.3s;
        }
        
        .text-input-wrapper:focus-within {
           border-color: var(--color-primary);
           box-shadow: 0 0 15px rgba(0, 240, 255, 0.1);
        }

        textarea {
          flex: 1;
          background: transparent;
          border: none;
          color: white;
          font-size: 1rem;
          font-family: var(--font-main);
          resize: none;
          min-height: 40px;
          max-height: 120px;
          outline: none;
          padding: 8px 0;
        }

        .send-btn-large {
          background: linear-gradient(135deg, var(--color-secondary), var(--color-primary));
          border: none;
          width: 50px;
          height: 50px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: black;
          cursor: pointer;
          box-shadow: 0 0 15px rgba(0, 240, 255, 0.4);
          transition: transform 0.2s, box-shadow 0.2s;
        }

        .send-btn-large:hover:not(:disabled) {
          transform: scale(1.05);
          box-shadow: 0 0 25px rgba(0, 240, 255, 0.7);
        }
        
        .send-btn-large:disabled {
          opacity: 0.5;
          cursor: not-allowed;
          background: #333;
          box-shadow: none;
        }
      `}</style>
    </div>
  )
}
