import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Lock, AlertCircle, Play, BookOpen } from 'lucide-react';

export default function AdminPage() {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [trainingExamples, setTrainingExamples] = useState<any[]>([]);
    const navigate = useNavigate();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            // Verify password by trying to fetch data
            const res = await fetch('http://localhost:3000/admin/data', {
                headers: { 'x-admin-key': password }
            });

            if (res.ok) {
                const trainingData = await res.json();
                setIsAuthenticated(true);

                // Load training examples
                if (trainingData.examples) {
                    setTrainingExamples(trainingData.examples);
                }
            } else {
                setError('Invalid password');
            }
        } catch (err) {
            setError('Connection error');
        } finally {
            setLoading(false);
        }
    };

    const startTrainingInterview = () => {
        // Generate training ID
        const trainingId = `training-${Date.now()}`;
        // Store in session storage
        sessionStorage.setItem('trainingId', trainingId);
        sessionStorage.setItem('adminPassword', password);
        sessionStorage.setItem('isTraining', 'true');
        navigate('/training-config');
    };

    if (!isAuthenticated) {
        return (
            <div style={{
                background: 'linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 50%, #1a1a1a 100%)',
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '2rem'
            }}>
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    style={{
                        maxWidth: '400px',
                        width: '100%',
                        padding: '2.5rem',
                        background: 'rgba(255, 255, 255, 0.05)',
                        backdropFilter: 'blur(20px)',
                        borderRadius: '24px',
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                        boxShadow: '0 20px 60px rgba(0, 0, 0, 0.4)'
                    }}
                >
                    <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                        <div style={{
                            background: 'rgba(229, 36, 33, 0.2)',
                            width: 'fit-content',
                            padding: '1rem',
                            borderRadius: '50%',
                            margin: '0 auto 1rem',
                            border: '2px solid #E52421'
                        }}>
                            <Lock size={32} color="#E52421" />
                        </div>
                        <h2 style={{ color: 'white', fontSize: '1.75rem', marginBottom: '0.5rem' }}>
                            Training Module
                        </h2>
                        <p style={{ color: '#999', fontSize: '1rem' }}>
                            Enter password to access AI training
                        </p>
                    </div>

                    <form onSubmit={handleLogin}>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Enter admin password"
                            style={{
                                width: '100%',
                                padding: '1rem',
                                marginBottom: '1rem',
                                background: 'rgba(255, 255, 255, 0.05)',
                                border: '2px solid rgba(255, 255, 255, 0.1)',
                                borderRadius: '12px',
                                color: 'white',
                                fontSize: '1rem',
                                outline: 'none',
                                transition: 'all 0.2s',
                                boxSizing: 'border-box'
                            }}
                            onFocus={(e) => e.target.style.borderColor = '#E52421'}
                            onBlur={(e) => e.target.style.borderColor = 'rgba(255, 255, 255, 0.1)'}
                            autoFocus
                        />
                        {error && (
                            <div style={{
                                color: '#ef4444',
                                marginBottom: '1rem',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.5rem',
                                fontSize: '0.9rem'
                            }}>
                                <AlertCircle size={16} />
                                {error}
                            </div>
                        )}
                        <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            type="submit"
                            disabled={loading}
                            style={{
                                width: '100%',
                                padding: '1rem',
                                background: '#E52421',
                                color: 'white',
                                border: 'none',
                                borderRadius: '12px',
                                fontSize: '1rem',
                                fontWeight: 600,
                                cursor: loading ? 'not-allowed' : 'pointer',
                                opacity: loading ? 0.7 : 1,
                                boxShadow: '0 8px 20px rgba(229, 36, 33, 0.3)'
                            }}
                        >
                            {loading ? 'Verifying...' : 'Access Training Module'}
                        </motion.button>
                    </form>
                </motion.div>
            </div>
        );
    }

    return (
        <div style={{
            background: 'linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 50%, #1a1a1a 100%)',
            minHeight: '100vh',
            padding: '2rem 1rem'
        }}>
            <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: '3rem'
                    }}
                >
                    <div>
                        <h1 style={{
                            color: 'white',
                            fontSize: 'clamp(2rem, 4vw, 2.5rem)',
                            fontWeight: 700,
                            marginBottom: '0.5rem'
                        }}>
                            AI Training Module
                        </h1>
                        <p style={{ color: '#999', fontSize: '1.1rem' }}>
                            Train the AI by conducting sample interviews
                        </p>
                    </div>
                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setIsAuthenticated(false)}
                        style={{
                            padding: '0.75rem 1.5rem',
                            background: 'rgba(255, 255, 255, 0.1)',
                            border: '1px solid rgba(255, 255, 255, 0.2)',
                            borderRadius: '12px',
                            color: 'white',
                            fontSize: '0.95rem',
                            fontWeight: 600,
                            cursor: 'pointer'
                        }}
                    >
                        Logout
                    </motion.button>
                </motion.div>

                {/* Start Training Interview Button */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    style={{
                        marginBottom: '3rem'
                    }}
                >
                    <motion.button
                        whileHover={{ scale: 1.02, boxShadow: '0 20px 50px rgba(229, 36, 33, 0.4)' }}
                        whileTap={{ scale: 0.98 }}
                        onClick={startTrainingInterview}
                        style={{
                            width: '100%',
                            padding: '2rem',
                            background: '#E52421',
                            border: 'none',
                            borderRadius: '20px',
                            color: 'white',
                            fontSize: '1.5rem',
                            fontWeight: 700,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '1rem',
                            boxShadow: '0 15px 40px rgba(229, 36, 33, 0.3)',
                            transition: 'all 0.3s'
                        }}
                    >
                        <Play size={32} />
                        <span>Start Training Interview</span>
                    </motion.button>
                    <p style={{
                        color: '#999',
                        textAlign: 'center',
                        marginTop: '1rem',
                        fontSize: '0.95rem'
                    }}>
                        Conduct a sample interview, review the AI's evaluation, then approve or decline it
                    </p>
                </motion.div>

                {/* Training Examples List */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.2 }}
                    style={{
                        background: 'rgba(255, 255, 255, 0.05)',
                        backdropFilter: 'blur(20px)',
                        borderRadius: '24px',
                        padding: '2rem',
                        border: '1px solid rgba(255, 255, 255, 0.1)'
                    }}
                >
                    <h2 style={{
                        color: 'white',
                        fontSize: '1.5rem',
                        fontWeight: 700,
                        marginBottom: '1.5rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem'
                    }}>
                        <BookOpen size={24} color="#E52421" />
                        Approved Training Examples ({trainingExamples.length})
                    </h2>

                    {trainingExamples.length === 0 ? (
                        <p style={{ color: '#999', textAlign: 'center', padding: '2rem' }}>
                            No training examples yet. Start a training interview to create your first example.
                        </p>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            {trainingExamples.map((example, idx) => (
                                <div
                                    key={example.id}
                                    style={{
                                        padding: '1.5rem',
                                        background: 'rgba(255, 255, 255, 0.03)',
                                        borderRadius: '16px',
                                        border: '1px solid rgba(255, 255, 255, 0.1)'
                                    }}
                                >
                                    <div style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        marginBottom: '1rem'
                                    }}>
                                        <span style={{ color: '#E52421', fontWeight: 700 }}>
                                            Example {idx + 1}
                                        </span>
                                        <span style={{ color: '#999', fontSize: '0.9rem' }}>
                                            {new Date(example.timestamp).toLocaleDateString()}
                                        </span>
                                    </div>
                                    <div style={{
                                        display: 'grid',
                                        gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                                        gap: '1rem',
                                        marginBottom: '1rem'
                                    }}>
                                        <div>
                                            <div style={{ color: '#999', fontSize: '0.85rem' }}>Clarity</div>
                                            <div style={{ color: 'white', fontSize: '1.5rem', fontWeight: 700 }}>
                                                {example.approved_scores.clarity}/10
                                            </div>
                                        </div>
                                        <div>
                                            <div style={{ color: '#999', fontSize: '0.85rem' }}>Confidence</div>
                                            <div style={{ color: 'white', fontSize: '1.5rem', fontWeight: 700 }}>
                                                {example.approved_scores.confidence}/10
                                            </div>
                                        </div>
                                        <div>
                                            <div style={{ color: '#999', fontSize: '0.85rem' }}>Structure</div>
                                            <div style={{ color: 'white', fontSize: '1.5rem', fontWeight: 700 }}>
                                                {example.approved_scores.structure}/10
                                            </div>
                                        </div>
                                    </div>
                                    <div style={{
                                        color: '#999',
                                        fontSize: '0.9rem',
                                        fontStyle: 'italic',
                                        borderTop: '1px solid rgba(255, 255, 255, 0.1)',
                                        paddingTop: '1rem'
                                    }}>
                                        "{example.transcript.substring(0, 150)}..."
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </motion.div>
            </div>
        </div>
    );
}
