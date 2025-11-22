import { useEffect, useRef, useState, useCallback } from 'react';
import {
  Square,
  Upload,
  Mic,
  Video,
  VideoOff,
  AlertCircle,
  CheckCircle,
} from 'lucide-react';
import { motion } from 'framer-motion';
import type { InterviewConfig, UserProfile, Question } from '../types';
import type { Metrics } from '../types/metrics';

interface InterviewSessionProps {
  config: InterviewConfig;
  profile: UserProfile;
}

export function InterviewSession({ config, profile }: InterviewSessionProps) {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [recording, setRecording] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [transcript, setTranscript] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Array<{ question: Question; transcript: string; metrics?: Metrics }>>([]);
  const [isCompleted, setIsCompleted] = useState(false);
  const [hasAcknowledgedRules, setHasAcknowledgedRules] = useState(false);
  const [cameraError, setCameraError] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(config.questions[0].timeLimit);
  const [manualDownloadUrl, setManualDownloadUrl] = useState<string | null>(null);

  // Check if this is a training interview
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
      let latestTranscript = '';
      // If skipping, do not upload, just advance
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

      // Add training mode parameters if this is a training interview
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
          latestTranscript = t;
          setTranscript(t);
          setAnswers(prev => [...prev, {
            question: currentQuestion as unknown as Question,
            transcript: t,
            metrics: data.metrics  // Include the metrics from the response
          }]);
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
          // Generate consolidated PDF with all Q&A
          try {
            const lastAnswer = answers[answers.length - 1];
            const payload = {
              profile,
              qa: [
                ...answers,
                {
                  question: currentQuestion as unknown as Question,
                  transcript: latestTranscript,
                  metrics: lastAnswer?.metrics
                }
              ]
            };
            const resp = await fetch('http://localhost:3000/report', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(payload)
            });
            const r = await resp.json();
            if (resp.ok && r?.downloadUrl) {
              const absoluteUrl = r.downloadUrl.startsWith("http")
                ? r.downloadUrl
                : `http://localhost:3000${r.downloadUrl}`;

              setManualDownloadUrl(absoluteUrl);
              const link = document.createElement('a');
              link.href = absoluteUrl;
              link.download = 'interview-report.pdf';
              document.body.appendChild(link);
              link.click();
              document.body.removeChild(link);
            }
          } catch (e) {
            console.error('final report error', e);
            alert('Failed to download the interview report. Please try again.');
          } finally {
            // Stop camera
            try {
              const stream = videoRef.current?.srcObject as MediaStream | undefined;
              stream?.getTracks().forEach(t => t.stop());
            } catch { }
            setIsCompleted(true);
          }
        }
      }
    };
    mr.start();
    setRecording(true);
  }, [profile, currentQuestion, currentQuestionIndex, config.questions.length]);

  useEffect(() => {
    if (hasAcknowledgedRules) {
      enableCamera();
    }
  }, [hasAcknowledgedRules]);

  useEffect(() => {
    if (hasAcknowledgedRules && !cameraError && !recording && !uploading && !isCompleted) {
      // Start recording immediately when camera is ready
      const timer = setTimeout(() => {
        startRecording();
      }, 1000); // Small delay to ensure camera is fully ready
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
    <div className="interview-layout">
      {/* Question Display - Above Camera */}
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
            <span>👤 {currentQuestion.author || 'Admin'}</span>
          </div>
        </div>
      </div>

      {/* Main Content Area - Centered */}
      <div className="main-content">
        {!hasAcknowledgedRules ? (
          <div className="video-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div className="preinterview-card card" style={{ maxWidth: 560 }}>
              <div className="accent-left" />
              <div style={{ padding: 16 }}>
                <h3 style={{ marginBottom: 8 }}>Before you begin</h3>
                <ul style={{ margin: 0, paddingLeft: 18, lineHeight: 1.6, color: '#475569' }}>
                  <li>Answer within the time limit; when time ends, it moves to the next question.</li>
                  <li>If you finish early, click <strong>Finish Answer & Next</strong> to proceed.</li>
                  <li>Skipping questions is not allowed.</li>
                  <li>Ensure your camera and microphone permissions are enabled.</li>
                </ul>
                <div style={{ display: 'flex', justifyContent: 'center', marginTop: 12 }}>
                  <button className="btn-primary" onClick={() => setHasAcknowledgedRules(true)}>I understand, start</button>
                </div>
              </div>
            </div>
          </div>
        ) : cameraError ? (
          <div className="video-container">
            <div className="camera-error">
              <VideoOff className="icon-lg" />
              <p>Camera Access Required</p>
              <button onClick={enableCamera} className="btn-primary">Retry</button>
            </div>
          </div>
        ) : isCompleted ? (
          <div style={{
            width: '100%',
            maxWidth: 800,
            aspectRatio: '16/9',
            backgroundColor: '#ffffff',
            borderRadius: '12px',
            border: '1px solid var(--border-light)',
            boxShadow: 'var(--shadow-lg)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#334155'
          }}>
            <div style={{ textAlign: 'center', padding: '20px' }}>
              <CheckCircle className="icon-lg success" />
              <h2 style={{
                marginTop: '12px',
                marginBottom: '8px',
                fontSize: '1.5rem',
                fontWeight: 600,
                color: '#1a202c'
              }}>Interview Complete!</h2>
              <p style={{
                fontSize: '1.1rem',
                lineHeight: 1.5,
                color: '#4a5568',
                marginBottom: '16px'
              }}>Thank you for participating in the interview.</p>
              <p style={{
                fontSize: '0.95rem',
                color: '#718096'
              }}>Your detailed report has been generated and downloaded automatically.</p>
              {manualDownloadUrl && (
                <a
                  href={manualDownloadUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: 'inline-block',
                    marginTop: '16px',
                    color: '#0ea5e9',
                    textDecoration: 'underline',
                    fontSize: '0.95rem'
                  }}
                >Click here to download your report</a>
              )}
            </div>
          </div>
        ) : (
          <div className="video-container">
            <video ref={videoRef} autoPlay muted playsInline className="video-element" />
            {recording && (
              <>
                <div className="recording-indicator" />
                <div className="recording-timer">
                  <div className="pulse-dot" />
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
              >
                <Square className="icon-sm" />
                <span>{currentQuestionIndex >= config.questions.length - 1 ? 'Finish & End Interview' : 'Finish Answer & Next'}</span>
              </motion.button>
            )}
          </div>
        )}

        {!isCompleted && (
          <div className="status-section" style={{ marginTop: 8 }}>
            <p>Ensure camera and microphone permissions are enabled</p>
            <div className="device-status">
              <div className="status-item">
                <Video className="icon-xs" />
                {!cameraError ? <CheckCircle className="icon-xs success" /> : <AlertCircle className="icon-xs error" />}
              </div>
              <div className="status-item">
                <Mic className="icon-xs" />
                <CheckCircle className="icon-xs success" />
              </div>
              <div className="status-item">
                <Upload className="icon-xs" />
                <CheckCircle className="icon-xs success" />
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