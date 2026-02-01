
export const openGmail = () => {
  window.open('https://mail.google.com', '_blank')
}

export const openGoogleCalendar = () => {
  window.open('https://calendar.google.com', '_blank')
}

let cameraStream = null
export const startCamera = async (videoElement) => {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    throw new Error('Camera functionality is not supported in this browser.');
  }

  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false })
    cameraStream = stream
    if (videoElement && 'srcObject' in videoElement) {
      videoElement.srcObject = stream
      await videoElement.play()
    }
    return stream
  } catch (err) { // More specific error handling can be added here for different error names (NotAllowedError, NotFoundError, etc.)
    throw new Error('Camera access denied or not available: ' + err.message)
  }
}

export const stopCamera = (videoElement) => {
  if (cameraStream) {
    cameraStream.getTracks().forEach(t => t.stop())
    cameraStream = null
  }
  if (videoElement) {
    try { videoElement.pause(); videoElement.srcObject = null } catch(e) {}
  }
}

export const fetchCallLogs = async () => {
  // Call logs are not accessible from a web app for privacy/security reasons.
  // To access device call logs you need a native mobile app (Android/iOS) with appropriate permissions
  // or a synced provider that exposes call history via an API (e.g., Twilio, Google Voice with OAuth).
  throw new Error('Call logs cannot be accessed from a browser. Use a mobile companion app or a provider API.')
}

export const connectGoogleOAuth = (clientId, redirectUri, scope = 'https://www.googleapis.com/auth/gmail.readonly https://www.googleapis.com/auth/calendar.readonly') => {
  // Initiates OAuth2 code flow in a popup and exchanges the code via the backend.
  // Frontend must set VITE_API_BASE (e.g. http://localhost:4000) and the backend must
  // implement POST /api/auth/google/exchange that accepts { code, redirect_uri }.
  if (!clientId || !redirectUri) throw new Error('clientId and redirectUri required')

  const base = 'https://accounts.google.com/o/oauth2/v2/auth'
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    include_granted_scopes: 'true',
    scope,
    access_type: 'offline',
    prompt: 'consent'
  })
  const url = `${base}?${params.toString()}`

  return new Promise((resolve, reject) => {
    let interval = null;
    const cleanup = () => {
      if (interval) clearInterval(interval);
      window.removeEventListener('message', messageHandler);
    };

    const popup = window.open(url, 'oauth_popup', 'popup=true,width=600,height=700');
    if (!popup) {
      cleanup();
      return reject(new Error('Popup blocked. Please allow popups for this site.'));
    }

    const messageHandler = async (e) => {
      try {
        const msg = e.data || {};
        if (msg && msg.type === 'oauth-code' && msg.provider === 'google' && msg.code) {
          cleanup();
          popup.close();
          // Exchange code via backend
          const apiBase = import.meta.env.VITE_API_BASE || 'http://localhost:4000';
          const res = await fetch(`${apiBase}/api/auth/google/exchange`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ code: msg.code, redirect_uri: redirectUri })
          });
          if (!res.ok) {
            const errBody = await res.json().catch(() => ({}));
            throw new Error('Token exchange failed: ' + (errBody.error || res.status));
          }
          const tokens = await res.json();
          resolve(tokens);
        }
      } catch (ex) {
        cleanup();
        if (popup && !popup.closed) popup.close();
        reject(ex);
      }
    };

    window.addEventListener('message', messageHandler);

    // Fallback: if popup closed before auth, reject after timeout
    interval = setInterval(() => {
      if (popup.closed) {
        cleanup();
        reject(new Error('Popup closed before completing authentication.'));
      }
    }, 500)
  })
}

export const getGmailMessages = async (accessToken) => {
  if (!accessToken) throw new Error('Access token is required')

  const res = await fetch('https://www.googleapis.com/gmail/v1/users/me/messages?maxResults=5', {
    headers: {
      Authorization: `Bearer ${accessToken}`
    }
  })

  if (!res.ok) {
    const err = await res.json()
    throw new Error('Failed to fetch emails: ' + (err.error?.message || res.status))
  }

  const data = await res.json()
  return data.messages || []
}

export const getCalendarEvents = async (accessToken) => {
  if (!accessToken) throw new Error('Access token is required')

  const params = new URLSearchParams({
    maxResults: 5,
    orderBy: 'startTime',
    singleEvents: true,
    timeMin: (new Date()).toISOString(),
  })
  const url = `https://www.googleapis.com/calendar/v3/calendars/primary/events?${params.toString()}`

  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${accessToken}`
    }
  })

  if (!res.ok) {
    const err = await res.json()
    throw new Error('Failed to fetch calendar events: ' + (err.error?.message || res.status))
  }

  const data = await res.json()
  return data.items || []
}
