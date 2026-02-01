// Voice Recognition Service using Web Speech API
let recognition = null;
let isListening = false;

const initializeVoiceRecognition = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
        console.error('Speech Recognition not supported');
        return null;
    }

    recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    return recognition;
};

export const startVoiceListener = (onResult, onError, onStart, onEnd) => {
    if (!recognition) {
        recognition = initializeVoiceRecognition();
    }

    if (!recognition) {
        onError('Voice recognition not supported on this browser');
        return;
    }

    isListening = true;

    if (onStart) onStart();

    recognition.onstart = () => {
        console.log('Voice listening started...');
    };

    recognition.onresult = (event) => {
        let interimTranscript = '';
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
            const transcript = event.results[i][0].transcript;

            if (event.results[i].isFinal) {
                finalTranscript += transcript + ' ';
            } else {
                interimTranscript += transcript;
            }
        }

        if (onResult) {
            onResult({
                final: finalTranscript.trim(),
                interim: interimTranscript.trim(),
                isFinal: finalTranscript.length > 0
            });
        }
    };

    recognition.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        if (onError) onError(event.error);
    };

    recognition.onend = () => {
        isListening = false;
        console.log('Voice listening ended');
        if (onEnd) onEnd();
    };

    try {
        recognition.start();
    } catch (e) {
        console.error('Error starting voice recognition:', e);
        onError(e.message);
    }
};

export const stopVoiceListener = () => {
    if (recognition && isListening) {
        recognition.stop();
        isListening = false;
    }
};

export const isVoiceListening = () => isListening;

export const speak = (text, callback) => {
    if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        
        const voices = window.speechSynthesis.getVoices();
        const preferredVoice = voices.find(v =>
            v.name.includes('Zira') ||
            v.name.includes('Samantha') ||
            v.name.includes('Female') ||
            v.name.includes('Google US English')
        );

        if (preferredVoice) utterance.voice = preferredVoice;

        utterance.rate = 1.0;
        utterance.pitch = 1.2;
        utterance.volume = 1.0;

        utterance.onend = () => {
            if (callback) callback();
        };

        window.speechSynthesis.speak(utterance);
    }
};

// Interpret voice transcript into a structured command
export const interpretVoiceCommand = (transcript) => {
    const lower = transcript.toLowerCase().trim();

    // Navigation commands
    if (/\b(open|go to|navigate to) (chat|home|dashboard)\b/.test(lower)) return { type: 'navigate', route: '/' };
    if (/\b(open|go to|navigate to) (voice|siri|assistant)\b/.test(lower)) return { type: 'navigate', route: '/voice' };
    if (/\b(open|go to|navigate to) (snippets|code)\b/.test(lower)) return { type: 'navigate', route: '/snippets' };
    if (/\b(open|go to|navigate to) (todos|tasks|todo list)\b/.test(lower)) return { type: 'navigate', route: '/todos' };
    if (/\b(open|go to|navigate to) (settings|preferences|config)\b/.test(lower)) return { type: 'navigate', route: '/settings' };

    // Camera controls
    if (/\b(start|turn on|turn on the|enable) (camera|video)\b/.test(lower)) return { type: 'integration', name: 'startCamera' };
    if (/\b(stop|turn off|disable|turn off the) (camera|video)\b/.test(lower)) return { type: 'integration', name: 'stopCamera' };

    // Gmail / Calendar
    if (/\b(open|show) (gmail|mail)\b/.test(lower)) return { type: 'integration', name: 'openGmail' };
    if (/\b(open|show) (calendar|google calendar)\b/.test(lower)) return { type: 'integration', name: 'openGoogleCalendar' };
    if (/\b(connect|authorize|login) (google|gmail|calendar)\b/.test(lower)) return { type: 'integration', name: 'connectGoogle' };

    // Settings toggles
    if (/\b(turn on|enable) (dark mode|dark theme)\b/.test(lower)) return { type: 'setting', name: 'darkMode', value: true };
    if (/\b(turn off|disable) (dark mode|dark theme)\b/.test(lower)) return { type: 'setting', name: 'darkMode', value: false };
    if (/\b(turn on|enable) voice response\b/.test(lower)) return { type: 'setting', name: 'autoVoice', value: true };
    if (/\b(turn off|disable) voice response\b/.test(lower)) return { type: 'setting', name: 'autoVoice', value: false };

    // Todo creation: "add todo buy milk" or "create todo buy milk"
    const addTodoMatch = lower.match(/\b(?:add|create) (?:a )?(?:todo |task )?(.+)$/);
    if (addTodoMatch) return { type: 'todo', action: 'add', text: addTodoMatch[1].trim() };

    // If it's a question or general chat
    if (lower.endsWith('?') || /\b(what|how|who|when|why|where)\b/.test(lower)) return { type: 'chat', text: transcript };

    // Fallback: try simple keywords to navigate
    if (/\b(snippets|code|tasks|todos|settings|gmail|calendar|camera)\b/.test(lower)) {
        // treat as navigation or integration depending on keyword
        if (lower.includes('camera')) return { type: 'integration', name: lower.includes('start') ? 'startCamera' : 'openCamera' };
        if (lower.includes('gmail') || lower.includes('mail')) return { type: 'integration', name: 'openGmail' };
        if (lower.includes('calendar')) return { type: 'integration', name: 'openGoogleCalendar' };
        if (lower.includes('snipp')) return { type: 'navigate', route: '/snippets' };
        if (lower.includes('todo') || lower.includes('tasks')) return { type: 'navigate', route: '/todos' };
        if (lower.includes('setting')) return { type: 'navigate', route: '/settings' };
    }

    return { type: 'unknown' };
}

// keep backward-compatible alias (previously used name)
export const processVoiceCommand = (transcript) => {
    const result = interpretVoiceCommand(transcript);
    if (result.type === 'navigate') return result.route;
    return null;
}
