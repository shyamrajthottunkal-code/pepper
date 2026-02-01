import { useEffect, useRef, useState } from 'react'
import { Camera, Mail, Calendar, Phone, CheckCircle, XCircle, RefreshCw } from 'lucide-react'
import { startCamera, stopCamera, openGmail, openGoogleCalendar, connectGoogleOAuth, fetchCallLogs, getGmailMessages, getCalendarEvents } from '../services/integrations'

const getInitialGoogleAuthState = () => {
  try {
    const stored = localStorage.getItem('google_auth_tokens')
    if (stored) return JSON.parse(stored)
  } catch (e) {
    console.error('Failed to parse auth tokens from localStorage', e)
    return null
  }
  return null
}

export default function IntegrationsPage(){
  const videoRef = useRef(null)
  const [cameraActive, setCameraActive] = useState(false)
  const [cameraError, setCameraError] = useState('')
  const [callLogsError, setCallLogsError] = useState('')

  // Google Auth State
  const [googleAuthTokens, setGoogleAuthTokens] = useState(getInitialGoogleAuthState)
  const [googleAuthError, setGoogleAuthError] = useState(null)
  const [isGoogleConnecting, setIsGoogleConnecting] = useState(false)

  // Gmail State
  const [gmailMessages, setGmailMessages] = useState([])
  const [gmailError, setGmailError] = useState(null)
  const [isGmailLoading, setIsGmailLoading] = useState(false)

  // Calendar State
  const [calendarEvents, setCalendarEvents] = useState([])
  const [calendarError, setCalendarError] = useState(null)
  const [isCalendarLoading, setIsCalendarLoading] = useState(false)

  // Persist tokens to localStorage
  useEffect(() => {
    if (googleAuthTokens) {
      localStorage.setItem('google_auth_tokens', JSON.stringify(googleAuthTokens))
    } else {
      localStorage.removeItem('google_auth_tokens')
    }
  }, [googleAuthTokens])

  const handleStartCamera = async () => {
    setCameraError('')
    try {
      await startCamera(videoRef.current)
      setCameraActive(true)
    } catch (e) {
      setCameraError(e.message)
    }
  }

  const handleStopCamera = () => {
    stopCamera(videoRef.current)
    setCameraActive(false)
  }

  const handleConnectGoogle = async () => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID
    const redirectUri = import.meta.env.VITE_GOOGLE_REDIRECT_URI || `${location.origin}/oauth2callback.html`

    if (!clientId) {
      setGoogleAuthError('Google Client ID is not configured. Please set VITE_GOOGLE_CLIENT_ID in your .env file.');
      return;
    }

    setIsGoogleConnecting(true)
    setGoogleAuthError(null)

    try {
      const tokens = await connectGoogleOAuth(clientId, redirectUri)
      setGoogleAuthTokens(tokens)
      // Reset dependent states
      setGmailMessages([]); setGmailError(null)
      setCalendarEvents([]); setCalendarError(null)
    } catch (e) {
      setGoogleAuthError('Connection failed: ' + e.message)
    } finally {
      setIsGoogleConnecting(false)
    }
  }

  const handleDisconnectGoogle = () => {
    setGoogleAuthTokens(null); setGoogleAuthError(null)
    setGmailMessages([]); setGmailError(null)
    setCalendarEvents([]); setCalendarError(null)
  }

  const handleFetchEmails = async () => {
    if (!googleAuthTokens?.access_token) return setGmailError('Not connected.')
    setIsGmailLoading(true); setGmailError(null)
    try {
      const messages = await getGmailMessages(googleAuthTokens.access_token)
      setGmailMessages(messages)
    } catch(e) {
      setGmailError('Failed to fetch emails: ' + e.message)
    } finally {
      setIsGmailLoading(false)
    }
  }

  const handleFetchEvents = async () => {
    if (!googleAuthTokens?.access_token) return setCalendarError('Not connected.')
    setIsCalendarLoading(true); setCalendarError(null)
    try {
      const events = await getCalendarEvents(googleAuthTokens.access_token)
      setCalendarEvents(events)
    } catch(e) {
      setCalendarError('Failed to fetch events: ' + e.message)
    } finally {
      setIsCalendarLoading(false)
    }
  }

  const handleFetchCallLogs = async () => {
    setCallLogsError('');
    try { await fetchCallLogs() }
    catch (e) { setCallLogsError(e.message) }
  }

  const GoogleConnectSection = ({ onFetch, isLoading, fetchBtnText='Fetch Recent' }) => (
    <>
      <div className="actions">
        {isGoogleConnecting ? (
          <button className="btn" disabled>Connecting...</button>
        ) : googleAuthTokens ? (
          <>
            <button className="btn" onClick={onFetch} disabled={isLoading}><RefreshCw size={14} className={isLoading ? 'spin' : ''}/> {isLoading ? 'Fetching...' : fetchBtnText}</button>
            <button className="btn ghost" onClick={handleDisconnectGoogle}>Disconnect</button>
            <span className="connected-status"><CheckCircle size={16} /> Connected</span>
          </>
        ) : (
          <button className="btn" onClick={handleConnectGoogle}>Connect Google Account</button>
        )}
      </div>
      {googleAuthError && <div className="error"><XCircle size={14}/> {googleAuthError}</div>}
    </>
  )

  return (
    <div className="integrations-container">
      <h2>Integrations & Device Access</h2>

      <section className="integration-card glass-panel">
        <div className="card-header"><Camera size={18} /> Camera</div>
        {/* Camera content... */}
      </section>

      <section className="integration-card glass-panel">
        <div className="card-header"><Mail size={18} /> Gmail</div>
        <div className="card-body">
          <p>Connect Gmail to let PEPPER read and compose emails (requires Google OAuth).</p>
          <GoogleConnectSection onFetch={handleFetchEmails} isLoading={isGmailLoading} fetchBtnText="Fetch Recent Emails" />
          <button className="btn ghost" style={{marginTop: 8}} onClick={() => openGmail()}>Open Gmail</button>
          
          {gmailError && <div className="error" style={{marginTop: '12px'}}><XCircle size={14}/> {gmailError}</div>}
          {gmailMessages.length > 0 && (
            <div className="data-list">
              <h4>Recent Email Threads</h4>
              <ul>{gmailMessages.map(m => <li key={m.id}>{m.snippet}</li>)}</ul>
            </div>
          )}
        </div>
      </section>

      <section className="integration-card glass-panel">
        <div className="card-header"><Calendar size={18} /> Google Calendar</div>
        <div className="card-body">
          <p>Connect your calendar to read events or create new ones.</p>
          <GoogleConnectSection onFetch={handleFetchEvents} isLoading={isCalendarLoading} fetchBtnText="Fetch Upcoming Events" />
          <button className="btn ghost" style={{marginTop: 8}} onClick={() => openGoogleCalendar()}>Open Google Calendar</button>

          {calendarError && <div className="error" style={{marginTop: '12px'}}><XCircle size={14}/> {calendarError}</div>}
          {calendarEvents.length > 0 && (
            <div className="data-list">
              <h4>Upcoming Events</h4>
              <ul>{calendarEvents.map(e => <li key={e.id}>{e.summary} ({new Date(e.start.dateTime || e.start.date).toLocaleString()})</li>)}</ul>
            </div>
          )}
        </div>
      </section>

      <section className="integration-card glass-panel">
        <div className="card-header"><Phone size={18} /> Call Logs</div>
        {/* Call log content... */}
      </section>

      <style>{`
        /* ... existing styles ... */
        .data-list { margin-top: 16px; }
        .data-list h4 { margin-bottom: 8px; }
        .data-list ul { list-style: none; padding: 0; }
        .data-list li { background: var(--color-background-muted); padding: 8px; border-radius: 6px; margin-bottom: 6px; font-size: 0.9em; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        .spin { animation: spin 1s linear infinite; }
      `}</style>
    </div>
  )
}
