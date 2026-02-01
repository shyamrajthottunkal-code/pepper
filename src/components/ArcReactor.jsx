import React from 'react';
import '../styles/ArcReactor.css';

/**
 * Arc Reactor Component
 * Displays a vibrant, animated reactor interface for the AI.
 * 
 * @param {boolean} isListening - Whether the AI is listening to user
 * @param {boolean} isSpeaking - Whether the AI is speaking/processing
 * @param {number} audioLevel - Audio visualization level (0-100)
 */
const ArcReactor = ({ isListening, isSpeaking, audioLevel = 0 }) => {

    // Determine class state
    let stateClass = '';
    if (isSpeaking) stateClass = 'speaking';
    else if (isListening) stateClass = 'listening';

    return (
        <div className={`arc-reactor-container ${stateClass}`}>
            {/* Outer Rotating Ring */}
            <div className="reactor-ring ring-outer"></div>

            {/* Inner Counter-Rotating Ring */}
            <div className="reactor-ring ring-inner"></div>

            {/* Central Energy Core */}
            <div className="reactor-core">
                <div className="core-detail"></div>
                {/* Optional: Add SVG details here for more complexity */}
            </div>

            {/* Audio Visualization Overlay (Optional Future Expansion) */}
            {stateClass === 'listening' && (
                <div style={{
                    position: 'absolute',
                    bottom: '-40px',
                    color: 'var(--color-primary)',
                    fontSize: '0.8rem',
                    letterSpacing: '2px',
                    fontWeight: 'bold',
                    textTransform: 'uppercase'
                }}>
                    Listening...
                </div>
            )}
        </div>
    );
};

export default ArcReactor;
