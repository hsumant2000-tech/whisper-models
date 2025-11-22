import { useState } from 'react';
import { motion } from 'framer-motion';
import { GraduationCap, Plus, Trash2, ArrowRight, Clock } from 'lucide-react';
import type { Question } from '../types';

export default function TrainingConfigPage() {
    const [questions, setQuestions] = useState<Question[]>([
        { id: crypto.randomUUID(), text: 'Tell me about yourself and your background.', timeLimit: 60, author: 'Trainer' }
    ]);

    const addQuestion = () => {
        setQuestions([
            ...questions,
            { id: crypto.randomUUID(), text: '', timeLimit: 60, author: 'Trainer' }
        ]);
    };

    const removeQuestion = (id: string) => {
        setQuestions(questions.filter(q => q.id !== id));
    };

    const updateQuestion = (id: string, field: keyof Question, value: any) => {
        setQuestions(questions.map(q =>
            q.id === id ? { ...q, [field]: value } : q
        ));
    };

    const startTrainingInterview = () => {
        const configId = crypto.randomUUID();
        const trainingConfig = {
            id: configId,
            questions: questions.filter(q => q.text.trim() !== ''),
            createdAt: new Date().toISOString(),
        };

        // Store in sessionStorage (not localStorage) for training
        sessionStorage.setItem('training_config', JSON.stringify(trainingConfig));

        // Navigate to training interview page
        window.location.href = `/training-interview/${configId}`;
    };

    return (
        <div style={{
            background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
            minHeight: '100vh',
            padding: '2rem 1rem',
            position: 'relative',
            overflow: 'auto'
        }}>
            {/* Blue Accent Glows */}
            <div style={{
                position: 'fixed',
                top: '10%',
                right: '5%',
                width: '500px',
                height: '500px',
                background: 'radial-gradient(circle, rgba(59, 130, 246, 0.15) 0%, transparent 70%)',
                borderRadius: '50%',
                filter: 'blur(80px)',
                pointerEvents: 'none',
                zIndex: 0
            }} />

            {/* Training Mode Banner */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                style={{
                    position: 'fixed',
                    top: '1rem',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    zIndex: 10,
                    padding: '0.75rem 2rem',
                    background: 'rgba(59, 130, 246, 0.2)',
                    border: '2px solid #3B82F6',
                    borderRadius: '12px',
                    color: '#60A5FA',
                    fontSize: '0.95rem',
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                }}
            >
                <GraduationCap size={20} />
                <span>TRAINING MODE</span>
            </motion.div>

            <div style={{ maxWidth: '900px', margin: '0 auto', position: 'relative', zIndex: 1, paddingTop: '4rem' }}>
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    style={{
                        textAlign: 'center',
                        marginBottom: '3rem'
                    }}
                >
                    <h1 style={{
                        fontSize: 'clamp(2rem, 5vw, 3rem)',
                        fontWeight: 700,
                        color: 'white',
                        marginBottom: '0.5rem',
                        letterSpacing: '-1px'
                    }}>
                        Configure Training Interview
                    </h1>
                    <p style={{
                        color: '#94a3b8',
                        fontSize: 'clamp(1rem, 2vw, 1.25rem)'
                    }}>
                        Set up questions for your sample training interview
                    </p>
                </motion.div>

                {/* Questions Section */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.2 }}
                    style={{
                        background: 'rgba(255, 255, 255, 0.05)',
                        backdropFilter: 'blur(20px)',
                        borderRadius: '24px',
                        padding: 'clamp(1.5rem, 3vw, 2.5rem)',
                        border: '1px solid rgba(59, 130, 246, 0.2)',
                        boxShadow: '0 20px 60px rgba(0, 0, 0, 0.4)'
                    }}
                >
                    <h2 style={{
                        color: 'white',
                        fontSize: '1.75rem',
                        fontWeight: 700,
                        marginBottom: '2rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem'
                    }}>
                        <span style={{
                            width: '4px',
                            height: '2rem',
                            background: '#3B82F6',
                            borderRadius: '2px'
                        }} />
                        Training Questions
                    </h2>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', marginBottom: '2rem' }}>
                        {questions.map((q, index) => (
                            <motion.div
                                key={q.id}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: index * 0.05 }}
                                style={{
                                    padding: '1.5rem',
                                    background: 'rgba(255, 255, 255, 0.03)',
                                    borderRadius: '16px',
                                    border: '1px solid rgba(59, 130, 246, 0.2)'
                                }}
                            >
                                <div style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    marginBottom: '1rem'
                                }}>
                                    <span style={{
                                        fontWeight: 700,
                                        fontSize: '1.1rem',
                                        color: '#3B82F6'
                                    }}>Question {index + 1}</span>
                                    {questions.length > 1 && (
                                        <motion.button
                                            whileHover={{ scale: 1.1 }}
                                            whileTap={{ scale: 0.9 }}
                                            onClick={() => removeQuestion(q.id)}
                                            style={{
                                                background: 'rgba(239, 68, 68, 0.2)',
                                                border: '1px solid rgba(239, 68, 68, 0.5)',
                                                color: '#ef4444',
                                                cursor: 'pointer',
                                                padding: '8px',
                                                borderRadius: '8px',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center'
                                            }}
                                        >
                                            <Trash2 size={18} />
                                        </motion.button>
                                    )}
                                </div>
                                <div style={{
                                    display: 'grid',
                                    gridTemplateColumns: '1fr auto',
                                    gap: '1rem',
                                    alignItems: 'start'
                                }}>
                                    <input
                                        type="text"
                                        value={q.text}
                                        onChange={(e) => updateQuestion(q.id, 'text', e.target.value)}
                                        placeholder="Enter question text..."
                                        style={{
                                            width: '100%',
                                            padding: '1rem',
                                            fontSize: '1rem',
                                            background: 'rgba(255, 255, 255, 0.05)',
                                            border: '2px solid rgba(255, 255, 255, 0.1)',
                                            borderRadius: '12px',
                                            color: 'white',
                                            outline: 'none',
                                            transition: 'all 0.2s',
                                            boxSizing: 'border-box'
                                        }}
                                        onFocus={(e) => e.target.style.borderColor = '#3B82F6'}
                                        onBlur={(e) => e.target.style.borderColor = 'rgba(255, 255, 255, 0.1)'}
                                    />
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', minWidth: '140px' }}>
                                        <label style={{
                                            fontSize: '0.875rem',
                                            fontWeight: 600,
                                            color: '#94a3b8',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '0.25rem'
                                        }}>
                                            <Clock size={14} />
                                            Time Limit (s)
                                        </label>
                                        <input
                                            type="number"
                                            value={q.timeLimit}
                                            onChange={(e) => updateQuestion(q.id, 'timeLimit', parseInt(e.target.value) || 0)}
                                            style={{
                                                width: '100%',
                                                padding: '0.875rem 1rem',
                                                fontSize: '1rem',
                                                background: 'rgba(255, 255, 255, 0.05)',
                                                border: '2px solid rgba(255, 255, 255, 0.1)',
                                                borderRadius: '12px',
                                                color: 'white',
                                                outline: 'none',
                                                transition: 'all 0.2s',
                                                boxSizing: 'border-box'
                                            }}
                                            onFocus={(e) => e.target.style.borderColor = '#3B82F6'}
                                            onBlur={(e) => e.target.style.borderColor = 'rgba(255, 255, 255, 0.1)'}
                                        />
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>

                    {/* Action Buttons */}
                    <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                        <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={addQuestion}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.5rem',
                                padding: '1rem 2rem',
                                background: 'rgba(255, 255, 255, 0.1)',
                                border: '2px solid rgba(59, 130, 246, 0.3)',
                                borderRadius: '12px',
                                color: 'white',
                                fontSize: '1rem',
                                fontWeight: 600,
                                cursor: 'pointer',
                                transition: 'all 0.3s'
                            }}
                        >
                            <Plus size={20} />
                            <span>Add Question</span>
                        </motion.button>

                        <motion.button
                            whileHover={{ scale: 1.02, boxShadow: '0 15px 40px rgba(59, 130, 246, 0.4)' }}
                            whileTap={{ scale: 0.98 }}
                            onClick={startTrainingInterview}
                            disabled={questions.some(q => !q.text.trim())}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.5rem',
                                padding: '1rem 2rem',
                                background: '#3B82F6',
                                border: 'none',
                                borderRadius: '12px',
                                color: 'white',
                                fontSize: '1rem',
                                fontWeight: 700,
                                cursor: questions.some(q => !q.text.trim()) ? 'not-allowed' : 'pointer',
                                transition: 'all 0.3s',
                                opacity: questions.some(q => !q.text.trim()) ? 0.5 : 1,
                                boxShadow: '0 10px 30px rgba(59, 130, 246, 0.3)'
                            }}
                        >
                            <span>Start Training Interview</span>
                            <ArrowRight size={20} />
                        </motion.button>
                    </div>
                </motion.div>
            </div>
        </div>
    );
}
