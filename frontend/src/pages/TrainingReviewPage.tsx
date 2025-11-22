import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Check, X, Loader } from 'lucide-react';

export default function TrainingReviewPage() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [evaluation, setEvaluation] = useState<any>(null);
    const [submitting, setSubmitting] = useState(false);
    const trainingId = searchParams.get('trainingId');
    const adminPassword = sessionStorage.getItem('adminPassword');

    useEffect(() => {
        if (!trainingId || !adminPassword) {
            navigate('/admin');
            return;
        }

        // Fetch pending training evaluation
        fetch(`http://localhost:3000/admin/pending-training/${trainingId}`, {
            headers: { 'x-admin-key': adminPassword }
        })
            .then(res => res.json())
            .then(data => {
                setEvaluation(data);
                setLoading(false);
            })
            .catch(err => {
                console.error('Failed to load evaluation', err);
                navigate('/admin');
            });
    }, [trainingId, adminPassword, navigate]);

    const handleApprove = async () => {
        setSubmitting(true);
        try {
            const res = await fetch(`http://localhost:3000/admin/approve-training/${trainingId}`, {
                method: 'POST',
                headers: { 'x-admin-key': adminPassword! }
            });

            if (res.ok) {
                // Clear session storage
                sessionStorage.removeItem('trainingId');
                sessionStorage.removeItem('isTraining');
                // Navigate back to admin
                navigate('/admin');
            }
        } catch (err) {
            console.error('Failed to approve', err);
        } finally {
            setSubmitting(false);
        }
    };

    const handleDecline = async () => {
        setSubmitting(true);
        try {
            const res = await fetch(`http://localhost:3000/admin/decline-training/${trainingId}`, {
                method: 'POST',
                headers: { 'x-admin-key': adminPassword! }
            });

            if (res.ok) {
                // Clear session storage
                sessionStorage.removeItem('trainingId');
                sessionStorage.removeItem('isTraining');
                // Navigate back to admin
                navigate('/admin');
            }
        } catch (err) {
            console.error('Failed to decline', err);
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div style={{
                background: 'linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 50%, #1a1a1a 100%)',
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
            }}>
                <Loader size={48} color="#E52421" className="animate-spin" />
            </div>
        );
    }

    if (!evaluation) {
        return null;
    }

    return (
        <div style={{
            background: 'linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 50%, #1a1a1a 100%)',
            minHeight: '100vh',
            padding: '2rem 1rem'
        }}>
            <div style={{ maxWidth: '900px', margin: '0 auto' }}>
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    style={{ textAlign: 'center', marginBottom: '3rem' }}
                >
                    <h1 style={{
                        color: 'white',
                        fontSize: 'clamp(2rem, 4vw, 2.5rem)',
                        fontWeight: 700,
                        marginBottom: '0.5rem'
                    }}>
                        Training Interview Evaluation
                    </h1>
                    <p style={{ color: '#999', fontSize: '1.1rem' }}>
                        Review the AI's evaluation and approve or decline this training example
                    </p>
                </motion.div>

                {/* Evaluation Card */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    style={{
                        background: 'rgba(255, 255, 255, 0.05)',
                        backdropFilter: 'blur(20px)',
                        borderRadius: '24px',
                        padding: '2.5rem',
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                        marginBottom: '2rem'
                    }}
                >
                    {/* Scores */}
                    <h2 style={{
                        color: 'white',
                        fontSize: '1.5rem',
                        fontWeight: 700,
                        marginBottom: '2rem'
                    }}>
                        AI-Generated Scores
                    </h2>
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                        gap: '1.5rem',
                        marginBottom: '2rem'
                    }}>
                        <div style={{
                            padding: '1.5rem',
                            background: 'rgba(255, 255, 255, 0.03)',
                            borderRadius: '16px',
                            textAlign: 'center'
                        }}>
                            <div style={{ color: '#999', fontSize: '0.9rem', marginBottom: '0.5rem' }}>
                                Clarity
                            </div>
                            <div style={{ color: '#E52421', fontSize: '3rem', fontWeight: 700 }}>
                                {evaluation.metrics.clarity}
                            </div>
                            <div style={{ color: '#999', fontSize: '0.85rem' }}>out of 10</div>
                        </div>
                        <div style={{
                            padding: '1.5rem',
                            background: 'rgba(255, 255, 255, 0.03)',
                            borderRadius: '16px',
                            textAlign: 'center'
                        }}>
                            <div style={{ color: '#999', fontSize: '0.9rem', marginBottom: '0.5rem' }}>
                                Confidence
                            </div>
                            <div style={{ color: '#E52421', fontSize: '3rem', fontWeight: 700 }}>
                                {evaluation.metrics.confidence}
                            </div>
                            <div style={{ color: '#999', fontSize: '0.85rem' }}>out of 10</div>
                        </div>
                        <div style={{
                            padding: '1.5rem',
                            background: 'rgba(255, 255, 255, 0.03)',
                            borderRadius: '16px',
                            textAlign: 'center'
                        }}>
                            <div style={{ color: '#999', fontSize: '0.9rem', marginBottom: '0.5rem' }}>
                                Structure
                            </div>
                            <div style={{ color: '#E52421', fontSize: '3rem', fontWeight: 700 }}>
                                {evaluation.metrics.structure}
                            </div>
                            <div style={{ color: '#999', fontSize: '0.85rem' }}>out of 10</div>
                        </div>
                    </div>

                    {/* Feedback */}
                    {evaluation.metrics.feedback && (
                        <div style={{ marginBottom: '2rem' }}>
                            <h3 style={{ color: 'white', fontSize: '1.2rem', marginBottom: '1rem' }}>
                                AI Feedback
                            </h3>
                            <div style={{
                                padding: '1.5rem',
                                background: 'rgba(255, 255, 255, 0.03)',
                                borderRadius: '16px',
                                color: '#ccc',
                                lineHeight: 1.6
                            }}>
                                {evaluation.metrics.feedback}
                            </div>
                        </div>
                    )}

                    {/* Transcript */}
                    <div>
                        <h3 style={{ color: 'white', fontSize: '1.2rem', marginBottom: '1rem' }}>
                            Transcript
                        </h3>
                        <div style={{
                            padding: '1.5rem',
                            background: 'rgba(255, 255, 255, 0.03)',
                            borderRadius: '16px',
                            color: '#999',
                            lineHeight: 1.6,
                            maxHeight: '200px',
                            overflowY: 'auto'
                        }}>
                            {evaluation.transcript}
                        </div>
                    </div>
                </motion.div>

                {/* Action Buttons */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.2 }}
                    style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr',
                        gap: '1.5rem'
                    }}
                >
                    <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={handleDecline}
                        disabled={submitting}
                        style={{
                            padding: '1.5rem',
                            background: 'rgba(239, 68, 68, 0.2)',
                            border: '2px solid rgba(239, 68, 68, 0.5)',
                            borderRadius: '16px',
                            color: '#ef4444',
                            fontSize: '1.25rem',
                            fontWeight: 700,
                            cursor: submitting ? 'not-allowed' : 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '0.75rem',
                            opacity: submitting ? 0.5 : 1
                        }}
                    >
                        <X size={28} />
                        <span>Decline</span>
                    </motion.button>

                    <motion.button
                        whileHover={{ scale: 1.02, boxShadow: '0 20px 50px rgba(16, 185, 129, 0.4)' }}
                        whileTap={{ scale: 0.98 }}
                        onClick={handleApprove}
                        disabled={submitting}
                        style={{
                            padding: '1.5rem',
                            background: '#10B981',
                            border: 'none',
                            borderRadius: '16px',
                            color: 'white',
                            fontSize: '1.25rem',
                            fontWeight: 700,
                            cursor: submitting ? 'not-allowed' : 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '0.75rem',
                            boxShadow: '0 15px 40px rgba(16, 185, 129, 0.3)',
                            opacity: submitting ? 0.5 : 1
                        }}
                    >
                        <Check size={28} />
                        <span>{submitting ? 'Submitting...' : 'Approve & Save Training'}</span>
                    </motion.button>
                </motion.div>
            </div>
        </div>
    );
}
