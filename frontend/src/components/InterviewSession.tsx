import { useEffect, useRef, useState, useCallback } from 'react';
import {
  Square,
  CheckCircle,
  VideoOff,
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
      let currentMetrics: Metrics | undefined;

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
          currentMetrics = data.metrics;
          setTranscript(t);
          setAnswers(prev => [...prev, {
            question: currentQuestion as unknown as Question,
            transcript: t,
            metrics: data.metrics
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
            console.log('Generating final report...');
            const payload = {
              profile,
              qa: [
                ...answers,
                {
                  question: currentQuestion as unknown as Question,
                  transcript: latestTranscript,
                  metrics: currentMetrics
                }
              ]
            };
            console.log('Report payload:', payload);

            const resp = await fetch('http://localhost:3000/report', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(payload)
            });

            if (!resp.ok) {
              throw new Error(`Report generation failed: ${resp.status} ${resp.statusText}`);
            }

            const r = await resp.json();
            console.log('Report response:', r);

            if (r?.downloadUrl) {
              const absoluteUrl = r.downloadUrl.startsWith("http")
                ? r.downloadUrl
                : `http://localhost:3000${r.downloadUrl}`;

              console.log('Downloading report from:', absoluteUrl);
              setManualDownloadUrl(absoluteUrl);

              // Trigger download
              const link = document.createElement('a');
              link.href = absoluteUrl;
              link.download = `Interview_Report_${profile.name || 'Candidate'}.pdf`;
              document.body.appendChild(link);
              link.click();
              document.body.removeChild(link);
            } else {
              console.error('No download URL in response');
              alert('Report generated but no download URL received.');
            }
          } catch (e) {
            console.error('Final report generation error:', e);
            alert('Failed to generate the interview report. Please check the console for details.');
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
    <div className="interview-fullscreen">
      {/* Fullscreen Video Background */}
      <div className="video-fullscreen-container">
        {!isCompleted && !cameraError && (
          <video ref={videoRef} autoPlay muted playsInline className="video-fullscreen" />
        )}
      </div>

      {/* Completion Overlay - Container Free */}
      {isCompleted && (
        <motion.div
          className="completion-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
        >
          <div className="completion-content">
            <motion.div
              className="completion-icon-wrapper"
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", damping: 12, delay: 0.2 }}
            >
              <CheckCircle className="icon-lg success" style={{ width: '64px', height: '64px', color: '#10b981' }} />
            </motion.div>

            <motion.h1
              className="completion-title"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.4 }}
            >
              Interview Complete
            </motion.h1>

            <motion.p
              className="completion-text"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.6 }}
            >
              Excellent work. Your session has been recorded and analyzed.
              We've generated a detailed performance report for you.
            </motion.p>

            <motion.div
              className="download-status"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.8 }}
            >
              <p style={{ fontSize: '1rem', fontWeight: 500, color: '#e2e8f0', marginBottom: '8px' }}>
                {manualDownloadUrl ? '✅ Report Downloaded Successfully' : '⚙️ Finalizing Analysis...'}
              </p>
              {manualDownloadUrl && (
                <a href={manualDownloadUrl} target="_blank" rel="noopener noreferrer" className="download-link">
                  Download didn't start? Click here
                </a>
              )}
            </motion.div>
          </div>
        </motion.div>
      )}

      {/* Active Interview Interface */}
      {!isCompleted && !hasAcknowledgedRules && (
        <div style={{ position: 'relative', zIndex: 10, height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.7)' }}>
          <div className="glass-panel" style={{ padding: '40px', borderRadius: '24px', maxWidth: '600px', color: 'white' }}>
            <h3 style={{ fontSize: '2rem', marginBottom: '24px', fontWeight: 700 }}>Ready to Begin?</h3>
            <ul style={{ margin: '0 0 32px 0', paddingLeft: '24px', lineHeight: 1.8, fontSize: '1.1rem', color: 'rgba(255,255,255,0.8)' }}>
              <li>Answer each question within the time limit.</li>
              <li>Click "Finish Answer" when you are done speaking.</li>
              <li>Your responses will be analyzed for clarity and confidence.</li>
            </ul>
            <button
              className="control-btn primary"
              style={{ width: '100%', borderRadius: '12px', height: '56px', fontSize: '1.1rem', fontWeight: 600 }}
              onClick={() => setHasAcknowledgedRules(true)}
            >
              Start Interview
            </button>
          </div>
        </div>
      )}

      {!isCompleted && hasAcknowledgedRules && (
        <>
          {/* Floating Question Card */}
          <motion.div
            className="glass-panel floating-question-card"
            initial={{ y: -50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            key={currentQuestionIndex}
          >
            <div className="floating-question-text">{currentQuestion.text}</div>
            <div className="floating-meta">
              <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                ⏱️ {formatTime(timeRemaining)}
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                Question {currentQuestionIndex + 1} of {config.questions.length}
              </span>
            </div>
          </motion.div>

          {/* Floating Controls Bar */}
          <div className="glass-panel-dark floating-controls-bar">
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginRight: '24px', color: 'rgba(255,255,255,0.6)', fontSize: '0.9rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ width: '8px', height: '8px', background: !cameraError ? '#10b981' : '#ef4444', borderRadius: '50%' }} />
                Camera
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ width: '8px', height: '8px', background: '#10b981', borderRadius: '50%' }} />
                Mic
              </div>
            </div>

            {recording ? (
              <button
                className="control-btn primary"
                onClick={stopRecording}
                title="Finish Answer"
              >
                <Square style={{ width: '24px', height: '24px', fill: 'white' }} />
              </button>
            ) : (
              <div style={{ color: 'white', fontWeight: 500 }}>
                {uploading ? 'Processing...' : 'Get Ready...'}
              </div>
            )}

            {recording && (
              <div style={{ marginLeft: '24px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div className="recording-pulse" />
                <span style={{ color: '#E52421', fontWeight: 700, letterSpacing: '1px' }}>REC</span>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}