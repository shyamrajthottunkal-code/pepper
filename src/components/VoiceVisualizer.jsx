import React, { useRef, useEffect, useState } from 'react';
import { Mic } from 'lucide-react';

const VoiceVisualizer = () => {
    const canvasRef = useRef(null);
    const audioContextRef = useRef(null);
    const analyserRef = useRef(null);
    const sourceRef = useRef(null);
    const [isListening, setIsListening] = useState(false);

    useEffect(() => {
        return () => {
            if (audioContextRef.current) {
                audioContextRef.current.close();
            }
        };
    }, []);

    const startListening = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
            analyserRef.current = audioContextRef.current.createAnalyser();
            sourceRef.current = audioContextRef.current.createMediaStreamSource(stream);

            sourceRef.current.connect(analyserRef.current);
            analyserRef.current.fftSize = 256;

            setIsListening(true);
            draw();
        } catch (err) {
            console.error("Error accessing microphone:", err);
            alert("Microphone access denied or error occurred.");
        }
    };

    const stopListening = () => {
        if (audioContextRef.current) {
            audioContextRef.current.close();
            audioContextRef.current = null;
        }
        setIsListening(false);
    };

    const draw = () => {
        if (!isListening || !canvasRef.current || !analyserRef.current) return;

        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        const bufferLength = analyserRef.current.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);

        const animate = () => {
            if (!isListening) return;

            requestAnimationFrame(animate);
            analyserRef.current.getByteFrequencyData(dataArray);

            ctx.clearRect(0, 0, canvas.width, canvas.height);

            const centerX = canvas.width / 2;
            const centerY = canvas.height / 2;
            const radius = 30;

            ctx.beginPath();
            ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
            ctx.strokeStyle = 'rgba(0, 240, 255, 0.5)';
            ctx.stroke();

            for (let i = 0; i < bufferLength; i++) {
                const value = dataArray[i];
                const rad = radius + (value / 255) * 50;
                const angle = (i / bufferLength) * 2 * Math.PI;

                const x = centerX + Math.cos(angle) * rad;
                const y = centerY + Math.sin(angle) * rad;

                ctx.beginPath();
                ctx.moveTo(centerX, centerY);
                ctx.lineTo(x, y);
                ctx.strokeStyle = `hsl(${(i / bufferLength) * 360}, 100%, 50%)`;
                ctx.globalAlpha = 0.6;
                ctx.stroke();
            }
        };

        animate();
    };

    return (
        <div style={{ position: 'relative', width: '100px', height: '100px' }}>
            <canvas
                ref={canvasRef}
                width={100}
                height={100}
                style={{ position: 'absolute', top: 0, left: 0, borderRadius: '50%' }}
            />
            <button
                onClick={isListening ? stopListening : startListening}
                style={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    background: 'transparent',
                    border: 'none',
                    color: isListening ? '#ff0055' : '#00f0ff',
                    cursor: 'pointer',
                    zIndex: 10
                }}
                title={isListening ? "Stop Listening" : "Start Voice Viz"}
            >
                <Mic size={24} />
            </button>
        </div>
    );
};

export default VoiceVisualizer;
