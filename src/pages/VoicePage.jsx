import { useState, useEffect, useRef } from 'react'
import { Mic, Square, Volume2, MessageCircle } from 'lucide-react'
import { startVoiceListener, stopVoiceListener, speak, interpretVoiceCommand, isVoiceListening } from '../services/voice'
import { sendMessageToGemini } from '../services/gemini'
import { startCamera, stopCamera, openGmail, openGoogleCalendar, connectGoogleOAuth } from '../services/integrations'
import { useNavigate } from 'react-router-dom'
import ArcReactor from '../components/ArcReactor'

export default function VoicePage() {
  const [isListening, setIsListening] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [interimText, setInterimText] = useState('')
  const [response, setResponse] = useState('')
  const [responseLoading, setResponseLoading] = useState(false)
  const [waveform, setWaveform] = useState(Array(20).fill(0))
  const waveformInterval = useRef(null)
  const navigate = useNavigate()

  // Animated waveform
  useEffect(() => {
    if (isListening) {
      waveformInterval.current = setInterval(() => {
        setWaveform(Array(20).fill(0).map(() => Math.random() * 100))
      }, 100)
    } else {
      if (waveformInterval.current) clearInterval(waveformInterval.current)
      setWaveform(Array(20).fill(0))
    }
    return () => {
      if (waveformInterval.current) clearInterval(waveformInterval.current)
    }
  }, [isListening])

  const handleStartListening = () => {
    if (isVoiceListening()) return

    setTranscript('')
    setInterimText('')
    setResponse('')
    setIsListening(true)

    startVoiceListener(
      (result) => {
        setInterimText(result.interim)
        if (result.isFinal) {
          setTranscript(result.final)
          handleVoiceInput(result.final)
        }
      },
      (error) => {
        alert(`Voice Error: ${error}`)
        setIsListening(false)
      },
      null,
      () => {
        setIsListening(false)
      }
    )
  }

  const handleStopListening = () => {
    stopVoiceListener()
    setIsListening(false)
  }

  const handleVoiceInput = async (text) => {
    const cmd = interpretVoiceCommand(text)

    if (cmd.type === 'navigate' && cmd.route) {
      speak(`Navigating to ${cmd.route === '/' ? 'home' : cmd.route.replace('/', '')}`, () => navigate(cmd.route))
      return
    }

    if (cmd.type === 'integration') {
      try {
        if (cmd.name === 'startCamera') {
          await startCamera(document.getElementById('pepper-camera'))
          speak('Camera started')
          return
        }

        if (cmd.name === 'stopCamera') {
          stopCamera(document.getElementById('pepper-camera'))
          speak('Camera stopped')
          return
        }

        if (cmd.name === 'openGmail') {
          openGmail()
          speak('Opening Gmail')
          return
        }

        if (cmd.name === 'openGoogleCalendar') {
          openGoogleCalendar()
          speak('Opening Google Calendar')
          return
        }

        if (cmd.name === 'connectGoogle') {
          const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID
          const redirectUri = import.meta.env.VITE_GOOGLE_REDIRECT_URI || `${location.origin}/oauth2callback`
          try {
            connectGoogleOAuth(clientId, redirectUri)
            speak('Opening Google authorization')
          } catch (e) {
            speak('Google connect failed')
          }
          return
        }
      } catch (e) {
        speak('Action failed: ' + e.message)
        return
      }
    }

    if (cmd.type === 'setting') {
      if (cmd.name === 'darkMode') {
        try {
          if (cmd.value) document.documentElement.classList.add('dark')
          else document.documentElement.classList.remove('dark')
          speak(`Dark mode ${cmd.value ? 'enabled' : 'disabled'}`)
        } catch (e) {
          speak('Could not toggle dark mode')
        }
        return
      }

      if (cmd.name === 'autoVoice') {
        // store user pref in localStorage so other parts can read
        localStorage.setItem('pepper_autoVoice', cmd.value ? '1' : '0')
        speak(`Voice response ${cmd.value ? 'enabled' : 'disabled'}`)
        return
      }
    }

    if (cmd.type === 'todo' && cmd.action === 'add') {
      // dispatch a global event so TodoPage (or other listeners) can add it
      window.dispatchEvent(new CustomEvent('pepper:add-todo', { detail: { text: cmd.text } }))
      speak(`Added todo: ${cmd.text}`)
      navigate('/todos')
      return
    }

    if (cmd.type === 'chat') {
      // Send to Gemini
      setResponseLoading(true)
      try {
        const botResponse = await sendMessageToGemini(text)
        setResponse(botResponse)
        speak(botResponse)
      } catch (error) {
        const errorMsg = `Sorry, I couldn't process that. ${error.message}`
        setResponse(errorMsg)
        speak(errorMsg)
      } finally {
        setResponseLoading(false)
      }
      return
    }

    // Unknown fallback: send to Gemini as general input
    setResponseLoading(true)
    try {
      const botResponse = await sendMessageToGemini(text)
      setResponse(botResponse)
      speak(botResponse)
    } catch (error) {
      const errorMsg = `Sorry, I couldn't process that. ${error.message}`
      setResponse(errorMsg)
      speak(errorMsg)
    } finally {
      setResponseLoading(false)
    }
  }

  return (
    <div className="voice-container">
      {/* Arc Reactor UI */}
      <ArcReactor
        isListening={isListening}
        isSpeaking={responseLoading || (!!response && !transcript && !isListening)}
        audioLevel={waveform.reduce((a, b) => a + b, 0) / waveform.length}
      />

      {/* Transcript display */}
      <div className="transcript-container glass-panel">
        {transcript && (
          <div className="transcript-text">
            <div className="label">You said:</div>
            <p className="text">{transcript}</p>
          </div>
        )}
        {interimText && (
          <div className="interim-text">
            <div className="label">Listening for:</div>
            <p className="text">{interimText}...</p>
          </div>
        )}
        {!transcript && !interimText && (
          <p className="placeholder">Click the microphone to start speaking</p>
        )}
      </div>

      {/* Response display */}
      {response && (
        <div className="response-container glass-panel">
          <div className="label">
            <Volume2 size={16} /> Response:
          </div>
          <p className="response-text">{response}</p>
          {responseLoading && <div className="loading-spinner" />}
        </div>
      )}

      {/* Control buttons */}
      <div className="voice-controls">
        <button
          className={`voice-btn primary ${isListening ? 'active' : ''}`}
          onClick={isListening ? handleStopListening : handleStartListening}
          disabled={responseLoading}
        >
          {isListening ? (
            <>
              <Square size={24} />
              <span>Stop Recording</span>
            </>
          ) : (
            <>
              <Mic size={24} />
              <span>Start Recording</span>
            </>
          )}
        </button>

        <button
          className="voice-btn secondary"
          onClick={() => {
            setTranscript('')
            setInterimText('')
            setResponse('')
          }}
        >
          <MessageCircle size={20} />
          <span>Clear</span>
        </button>
      </div>

      {/* Commands help */}
      <div className="commands-help glass-panel">
        <h3>Voice Commands</h3>
        <div className="command-list">
          <div className="command-item">
            <span className="cmd">"Open Chat"</span>
            <span className="desc">Go to chat page</span>
          </div>
          <div className="command-item">
            <span className="cmd">"Show Snippets"</span>
            <span className="desc">Go to code snippets</span>
          </div>
          <div className="command-item">
            <span className="cmd">"Open Todos"</span>
            <span className="desc">Go to task list</span>
          </div>
          <div className="command-item">
            <span className="cmd">"Settings"</span>
            <span className="desc">Go to settings</span>
          </div>
          <div className="command-item">
            <span className="cmd">Ask any question</span>
            <span className="desc">Get AI response</span>
          </div>
        </div>
      </div>

      <style>{`
        .voice-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 32px;
          padding: 40px 20px;
          max-width: 600px;
          margin: 0 auto;
        }

        .transcript-container {
          width: 100%;
          padding: 20px;
          border-radius: var(--radius-md);
          min-height: 80px;
        }

        .label {
          color: var(--color-primary);
          font-size: 0.85rem;
          text-transform: uppercase;
          letter-spacing: 1px;
          font-weight: 600;
          margin-bottom: 8px;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .transcript-text .text,
        .interim-text .text {
          margin: 0;
          font-size: 1.1rem;
          line-height: 1.6;
        }

        .transcript-text .text {
          color: white;
        }

        .interim-text .text {
          color: var(--color-text-muted);
          font-style: italic;
        }

        .placeholder {
          color: var(--color-text-muted);
          margin: 0;
          text-align: center;
          font-style: italic;
        }

        .response-container {
          width: 100%;
          padding: 20px;
          border-radius: var(--radius-md);
          border-left: 4px solid var(--color-secondary);
        }

        .response-text {
          margin: 12px 0 0 0;
          font-size: 1rem;
          line-height: 1.6;
          color: white;
        }

        .loading-spinner {
          display: inline-block;
          width: 16px;
          height: 16px;
          border: 2px solid rgba(0, 240, 255, 0.3);
          border-top-color: var(--color-primary);
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
          margin-left: 8px;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .voice-controls {
          display: flex;
          gap: 16px;
          width: 100%;
          justify-content: center;
        }

        .voice-btn {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 12px 24px;
          border-radius: 50px;
          border: none;
          font-family: var(--font-main);
          font-size: 1rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
          text-transform: uppercase;
          letter-spacing: 1px;
        }

        .voice-btn.primary {
          background: linear-gradient(135deg, var(--color-secondary), var(--color-primary));
          color: black;
          box-shadow: 0 4px 15px rgba(0, 240, 255, 0.3);
        }

        .voice-btn.primary:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(0, 240, 255, 0.5);
        }

        .voice-btn.primary.active {
          animation: pulse-btn 1s ease-in-out infinite;
        }

        @keyframes pulse-btn {
          0%, 100% { box-shadow: 0 4px 15px rgba(0, 240, 255, 0.3); }
          50% { box-shadow: 0 6px 25px rgba(0, 240, 255, 0.6); }
        }

        .voice-btn.secondary {
          background: rgba(255,255,255,0.05);
          color: var(--color-text-muted);
          border: 1px solid var(--color-border);
        }

        .voice-btn.secondary:hover {
          background: rgba(255,255,255,0.1);
          color: var(--color-primary);
          border-color: var(--color-primary);
        }

        .voice-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .commands-help {
          width: 100%;
          padding: 20px;
          border-radius: var(--radius-md);
        }

        .commands-help h3 {
          margin: 0 0 16px 0;
          color: var(--color-primary);
          font-size: 1rem;
          text-transform: uppercase;
          letter-spacing: 1px;
        }

        .command-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .command-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 12px;
          background: rgba(0, 240, 255, 0.05);
          border-radius: 8px;
          border-left: 3px solid var(--color-primary);
        }

        .cmd {
          color: var(--color-primary);
          font-weight: 600;
          font-family: 'Monaco', 'Courier New', monospace;
          font-size: 0.9rem;
        }

        .desc {
          color: var(--color-text-muted);
          font-size: 0.85rem;
        }

        @media (max-width: 600px) {
          .voice-controls {
            flex-direction: column;
          }

          .voice-btn {
            width: 100%;
            justify-content: center;
          }
        }
      `}</style>
    </div>
  )
}
