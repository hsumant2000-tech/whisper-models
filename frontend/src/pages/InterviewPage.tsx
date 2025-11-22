import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import type { InterviewConfig, UserProfile } from '../types';
import { RegistrationForm } from '../components/RegistrationForm';
import { InterviewSession } from '../components/InterviewSession';

export default function InterviewPage() {
  const { configId } = useParams<{ configId: string }>();
  const [config, setConfig] = useState<InterviewConfig | null>(null);
  const [isRegistered, setIsRegistered] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [countdown, setCountdown] = useState<number | null>(null);

  useEffect(() => {
    if (configId) {
      const savedConfigs = JSON.parse(localStorage.getItem('interview_configs') || '{}');
      const interviewConfig = savedConfigs[configId];
      if (interviewConfig) {
        setConfig(interviewConfig);
      }
    }
  }, [configId]);

  useEffect(() => {
    if (countdown === null) return;
    if (countdown <= 0) {
      setIsRegistered(true);
      setCountdown(null);
      return;
    }
    const t = setTimeout(() => setCountdown(prev => (prev ?? 0) - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown]);

  if (!config) {
    return (
      <div className="error-container">
        <h1>Interview Not Found</h1>
        <p>The interview configuration you're looking for doesn't exist.</p>
      </div>
    );
  }

  return (
    <div className="app-container">
      <main className="main-container">
        <div className="content-wrapper">
          {!isRegistered ? (
            countdown !== null ? (
              <div className="loading-container" style={{ textAlign: 'center', padding: '2rem' }}>
                <h2>Preparing your interview…</h2>
                <p>Starting in {countdown}s</p>
              </div>
            ) : (
              <RegistrationForm
                onSubmit={(data) => {
                  setProfile(data);
                  setCountdown(5);
                }}
              />
            )
          ) : profile ? (
            <InterviewSession
              config={config}
              profile={profile}
            />
          ) : null}
        </div>
      </main>
    </div>
  );
}
