import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { TrainingInterviewSession } from '../components/TrainingInterviewSession';
import type { InterviewConfig, UserProfile } from '../types';

export default function TrainingInterviewPage() {
    const { configId } = useParams();
    const navigate = useNavigate();
    const [config, setConfig] = useState<InterviewConfig | null>(null);
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [name, setName] = useState('');
    const [submitted, setSubmitted] = useState(false);

    useEffect(() => {
        // Load config from sessionStorage
        const storedConfig = sessionStorage.getItem('training_config');
        if (!storedConfig) {
            navigate('/admin');
            return;
        }
        setConfig(JSON.parse(storedConfig));
    }, [configId, navigate]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim()) return;

        // Create simple profile for training
        const trainingProfile: UserProfile = {
            name: name,
            email: 'training@example.com',
            phone: '000-000-0000',
        };

        setProfile(trainingProfile);
        setSubmitted(true);
    };

    if (!config) {
        return (
            <div style={{
                background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white'
            }}>
                Loading...
            </div>
        );
    }

    if (!submitted || !profile) {
        return (
            <div style={{
                background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '2rem'
            }}>
                <div style={{
                    maxWidth: '500px',
                    width: '100%',
                    padding: '2.5rem',
                    background: 'rgba(255, 255, 255, 0.05)',
                    backdropFilter: 'blur(20px)',
                    borderRadius: '24px',
                    border: '2px solid rgba(59, 130, 246, 0.3)',
                    boxShadow: '0 20px 60px rgba(0, 0, 0, 0.4)'
                }}>
                    <div style={{
                        textAlign: 'center',
                        marginBottom: '2rem',
                        padding: '1rem',
                        background: 'rgba(59, 130, 246, 0.2)',
                        borderRadius: '12px',
                        border: '1px solid #3B82F6'
                    }}>
                        <h3 style={{
                            color: '#60A5FA',
                            fontSize: '1rem',
                            fontWeight: 700,
                            margin: 0
                        }}>
                            🎓 TRAINING MODE
                        </h3>
                    </div>

                    <h2 style={{
                        color: 'white',
                        fontSize: '1.75rem',
                        marginBottom: '0.5rem',
                        textAlign: 'center'
                    }}>
                        Training Interview
                    </h2>
                    <p style={{
                        color: '#94a3b8',
                        fontSize: '1rem',
                        textAlign: 'center',
                        marginBottom: '2rem'
                    }}>
                        Enter your name to begin the sample interview
                    </p>

                    <form onSubmit={handleSubmit}>
                        <div style={{ marginBottom: '1.5rem' }}>
                            <label style={{
                                display: 'block',
                                marginBottom: '0.5rem',
                                color: '#e2e8f0',
                                fontSize: '0.95rem',
                                fontWeight: 600
                            }}>
                                Your Name
                            </label>
                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Enter your name"
                                required
                                style={{
                                    width: '100%',
                                    padding: '1rem',
                                    background: 'rgba(255, 255, 255, 0.05)',
                                    border: '2px solid rgba(255, 255, 255, 0.1)',
                                    borderRadius: '12px',
                                    color: 'white',
                                    fontSize: '1rem',
                                    outline: 'none',
                                    transition: 'all 0.2s',
                                    boxSizing: 'border-box'
                                }}
                                onFocus={(e) => e.target.style.borderColor = '#3B82F6'}
                                onBlur={(e) => e.target.style.borderColor = 'rgba(255, 255, 255, 0.1)'}
                            />
                        </div>

                        <button
                            type="submit"
                            style={{
                                width: '100%',
                                padding: '1rem',
                                background: '#3B82F6',
                                color: 'white',
                                border: 'none',
                                borderRadius: '12px',
                                fontSize: '1rem',
                                fontWeight: 700,
                                cursor: 'pointer',
                                transition: 'all 0.3s',
                                boxShadow: '0 10px 30px rgba(59, 130, 246, 0.3)'
                            }}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.transform = 'scale(1.02)';
                                e.currentTarget.style.boxShadow = '0 15px 40px rgba(59, 130, 246, 0.4)';
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.transform = 'scale(1)';
                                e.currentTarget.style.boxShadow = '0 10px 30px rgba(59, 130, 246, 0.3)';
                            }}
                        >
                            Start Training Interview
                        </button>
                    </form>
                </div>
            </div>
        );
    }

    return <TrainingInterviewSession config={config} profile={profile} />;
}
