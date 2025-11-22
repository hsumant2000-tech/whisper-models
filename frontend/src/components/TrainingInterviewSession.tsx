import { useEffect, useRef, useState, useCallback } from 'react';
import {
    Square,
    Upload,
    Mic,
    Video,
    VideoOff,
    AlertCircle,
    CheckCircle,
    GraduationCap,
} from 'lucide-react';
import { motion } from 'framer-motion';
import type { InterviewConfig, UserProfile } from '../types';

interface TrainingInterviewSessionProps {
    config: InterviewConfig;
    profile: UserProfile;
}

export function TrainingInterviewSession({ config, profile }: TrainingInterviewSessionProps) {
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [recording, setRecording] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [transcript, setTranscript] = useState<string | null>(null);
    const [isCompleted, setIsCompleted] = useState(false);
    const [hasAcknowledgedRules, setHasAcknowledgedRules] = useState(false);
    const [cameraError, setCameraError] = useState(false);
    const [timeRemaining, setTimeRemaining] = useState(config.questions[0].timeLimit);

    const isTraining = sessionStorage.getItem('isTraining') === 'true';
    const trainingId = sessionStorage.getItem('trainingId');

    const videoRef = useRef<HTMLVideoElement | null>(null);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const chunksRef = useRef<Blob[]>([]);
    const timerRef = useRef<NodeJS.Timeout>();
    const skipRef = useRef<boolean>(false);

    const currentQuestion = config.questions[currentQuestionIndex];
    const uploadUrl = "http://localhost:3000/upload";

    const startRecording = useCallback(() => {
        const stream = videoRef.current?.srcObject as MediaStream | undefined;
        if (!stream) {
            setCameraError(true);
            return;
        }
        chunksRef.current = [];
        const mr = new MediaRecorder(stream, { mimeType: "video/webm;codecs=vp8,opus" });
        mediaRecorderRef.current = mr;
        mr.ondataavailable = (e) => {
            if (e.data && e.data.size) chunksRef.current.push(e.data);
        };
        mr.onstop = async () => {
            if (skipRef.current) {
                skipRef.current = false;
                setRecording(false);
                chunksRef.current = [];
                if (currentQuestionIndex < config.questions.length - 1) {
                    setCurrentQuestionIndex(prev => prev + 1);
                }
                return;
            }

            setUploading(true);
            const blob = new Blob(chunksRef.current, { type: "video/webm" });
            const fd = new FormData();
            fd.append("video", blob, "answer.webm");
            fd.append("profile", JSON.stringify(profile));
            fd.append("question", JSON.stringify(currentQuestion));

            if (isTraining && trainingId) {
                fd.append("isTraining", "true");
                fd.append("trainingId", trainingId);
            }

            try {
                const resp = await fetch(uploadUrl, { method: "POST", body: fd });
                const data = await resp.json();
                if (!resp.ok) {
                    alert("Upload failed: " + (data.error || resp.status));
                    setTranscript(null);
                } else {
                    const t = data.transcript || "(empty)";
                    setTranscript(t);
                }
            } catch (e: any) {
                console.error("Upload error", e);
                alert("Upload exception: " + (e?.message || e));
                setTranscript(null);
            } finally {
                setUploading(false);
                const isLast = currentQuestionIndex >= config.questions.length - 1;
                if (!isLast) {
                    setCurrentQuestionIndex(prev => prev + 1);
                } else {
                    try {
                        const stream = videoRef.current?.srcObject as MediaStream | undefined;
                        stream?.getTracks().forEach(t => t.stop());
                    } catch { }
                    setIsCompleted(true);
                    setTimeout(() => {
                        window.location.href = `/training-review?trainingId=${trainingId}`;
                    }, 2000);
                }
            }
        };
        mr.start();
        setRecording(true);
    }, [profile, currentQuestion, currentQuestionIndex, config.questions.length, isTraining, trainingId]);

    useEffect(() => {
        if (hasAcknowledgedRules) {
            enableCamera();
        }
    }, [hasAcknowledgedRules]);

    useEffect(() => {
        if (hasAcknowledgedRules && !cameraError && !recording && !uploading && !isCompleted) {
            const timer = setTimeout(() => {
                startRecording();
            }, 1000);
            return () => clearTimeout(timer);
        }
    }, [hasAcknowledgedRules, cameraError, recording, uploading, isCompleted, startRecording]);

    useEffect(() => {
        if (recording) {
            timerRef.current = setInterval(() => {
                setTimeRemaining((prev: number) => {
                    if (prev <= 1) {
                        stopRecording();
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
        } else {
            clearInterval(timerRef.current);
            setTimeRemaining(currentQuestion.timeLimit);
        }

        return () => clearInterval(timerRef.current);
    }, [recording, currentQuestion.timeLimit]);

    async function enableCamera() {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: { width: 1600, height: 900 },
                audio: true,
            });
            if (videoRef.current) videoRef.current.srcObject = stream;
            setCameraError(false);
        } catch (err) {
            console.error("Camera/Mic access error:", err);
            setCameraError(true);
        }
    }

    function stopRecording() {
        mediaRecorderRef.current?.stop();
        setRecording(false);
    }

    function formatTime(seconds: number) {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
    }

    return (
        <div className="interview-layout" style={{ background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)' }}>
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                style={{
                    position: 'fixed',
                    top: '1rem',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    zIndex: 100,
                    padding: '0.5rem 1.5rem',
                    background: 'rgba(59, 130, 246, 0.2)',
                    border: '2px solid #3B82F6',
                    borderRadius: '8px',
                    color: '#60A5FA',
                    fontSize: '0.85rem',
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                }}
            >
                <GraduationCap size={16} />
                <span>TRAINING MODE</span>
            </motion.div>

            <div className="question-display">
                <div className="question-header">
                    <div className="status-display">
                        {recording && <div className="status-icon" />}
                        {uploading && <div className="status-icon" />}
                        {recording ? "Recording" : uploading ? "Processing" : "Ready"}
                    </div>
                </div>

                <div className="question-content">
                    <p><span className="question-label">Que:</span> {currentQuestion.text} ❓</p>
                    <div className="question-meta">
                        <span>⏱️ {formatTime(currentQuestion.timeLimit)}</span>
                        <span>👤 {currentQuestion.author || 'Trainer'}</span>
                    </div>
                </div>
            </div>

            <div className="main-content">
                {!hasAcknowledgedRules ? (
                    <div className="video-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <div className="preinterview-card card" style={{ maxWidth: 560, border: '2px solid rgba(59, 130, 246, 0.3)' }}>
                            <div className="accent-left" style={{ background: '#3B82F6' }} />
                            <div style={{ padding: 16 }}>
                                <h3 style={{ marginBottom: 8, color: '#60A5FA' }}>Training Interview Instructions</h3>
                                <ul style={{ margin: 0, paddingLeft: 18, lineHeight: 1.6, color: '#94a3b8' }}>
                                    <li>This is a <strong>sample training interview</strong></li>
                                    <li>Answer naturally as you would in a real interview</li>
                                    <li>The AI will evaluate your responses</li>
                                    <li>You'll review and approve/decline the evaluation afterward</li>
                                    <li>Ensure your camera and microphone permissions are enabled</li>
                                </ul>
                                <div style={{ display: 'flex', justifyContent: 'center', marginTop: 12 }}>
                                    <button
                                        className="btn-primary"
                                        onClick={() => setHasAcknowledgedRules(true)}
                                        style={{ background: '#3B82F6', boxShadow: '0 8px 20px rgba(59, 130, 246, 0.3)' }}
                                    >
                                        I understand, start training
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                ) : cameraError ? (
                    <div className="video-container">
                        <div className="camera-error">
                            <VideoOff className="icon-lg" />
                            <p>Camera Access Required</p>
                            <button onClick={enableCamera} className="btn-primary" style={{ background: '#3B82F6' }}>Retry</button>
                        </div>
                    </div>
                ) : isCompleted ? (
                    <div style={{
                        width: '100%',
                        maxWidth: 800,
                        aspectRatio: '16/9',
                        backgroundColor: '#16213e',
                        borderRadius: '12px',
                        border: '2px solid rgba(59, 130, 246, 0.3)',
                        boxShadow: 'var(--shadow-lg)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#e2e8f0'
                    }}>
                        <div style={{ textAlign: 'center', padding: '20px' }}>
                            <CheckCircle className="icon-lg success" style={{ color: '#3B82F6' }} />
                            <h2 style={{
                                marginTop: '12px',
                                marginBottom: '8px',
                                fontSize: '1.5rem',
                                fontWeight: 600,
                                color: 'white'
                            }}>Training Interview Complete!</h2>
                            <p style={{
                                fontSize: '1.1rem',
                                lineHeight: 1.5,
                                color: '#94a3b8',
                                marginBottom: '16px'
                            }}>Redirecting to review page...</p>
                        </div>
                    </div>
                ) : (
                    <div className="video-container">
                        <video ref={videoRef} autoPlay muted playsInline className="video-element" />
                        {recording && (
                            <>
                                <div className="recording-indicator" style={{ background: '#3B82F6' }} />
                                <div className="recording-timer">
                                    <div className="pulse-dot" style={{ background: '#3B82F6' }} />
                                    {formatTime(timeRemaining)}
                                </div>
                            </>
                        )}
                    </div>
                )}

                {!isCompleted && (
                    <div className="controls" style={{ marginBottom: 8 }}>
                        {recording && !isCompleted && (
                            <motion.button
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                onClick={stopRecording}
                                className="btn-secondary"
                                style={{
                                    background: '#3B82F6',
                                    boxShadow: '0 8px 20px rgba(59, 130, 246, 0.3)'
                                }}
                            >
                                <Square className="icon-sm" />
                                <span>{currentQuestionIndex >= config.questions.length - 1 ? 'Finish & Review' : 'Finish Answer & Next'}</span>
                            </motion.button>
                        )}
                    </div>
                )}

                {!isCompleted && (
                    <div className="status-section" style={{ marginTop: 8 }}>
                        <p style={{ color: '#94a3b8' }}>Ensure camera and microphone permissions are enabled</p>
                        <div className="device-status">
                            <div className="status-item">
                                <Video className="icon-xs" />
                                {!cameraError ? <CheckCircle className="icon-xs success" style={{ color: '#3B82F6' }} /> : <AlertCircle className="icon-xs error" />}
                            </div>
                            <div className="status-item">
                                <Mic className="icon-xs" />
                                <CheckCircle className="icon-xs success" style={{ color: '#3B82F6' }} />
                            </div>
                            <div className="status-item">
                                <Upload className="icon-xs" />
                                <CheckCircle className="icon-xs success" style={{ color: '#3B82F6' }} />
                            </div>
                        </div>
                    </div>
                )}

                {transcript && !isCompleted && (
                    <div className="transcript-container">
                        <h3>Transcript</h3>
                        <div className="transcript-content">
                            <pre>{transcript}</pre>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
