import { useState } from 'react';
import { Plus, Trash2, Save, Check, Brain, Sparkles, PenTool, ExternalLink, Clock } from 'lucide-react';
import { motion } from 'framer-motion';
import type { InterviewConfig, Question } from '../types';

const PREDEFINED_MODULES = {
    pricefx: {
        title: 'PriceFx Consultant',
        icon: Brain,
        description: 'Evaluate PriceFx consulting expertise and domain knowledge.',
        questions: [
            "What is your experience with PriceFx platform implementations?",
            "Explain the key modules in PriceFx and their business use cases.",
            "How would you approach a pricing optimization project for a retail client?",
            "Describe a complex pricing scenario you've handled and how you resolved it.",
            "What are the best practices for PriceFx data integration and migration?"
        ]
    },
    developer: {
        title: 'Software Developer',
        icon: Sparkles,
        description: 'Assess technical skills and software development expertise.',
        questions: [
            "Describe your experience with software development and your preferred tech stack.",
            "Explain the difference between object-oriented and functional programming.",
            "How do you approach debugging a complex production issue?",
            "Walk me through how you would design a scalable REST API.",
            "What are your strategies for writing clean, maintainable code?"
        ]
    },
    hr: {
        title: 'HR Related Questions',
        icon: PenTool,
        description: 'General HR and behavioral assessment questions.',
        questions: [
            "Why are you interested in this position?",
            "Describe a time when you worked effectively in a team.",
            "How do you handle conflicts with colleagues?",
            "What are your salary expectations and notice period?",
            "Where do you see yourself in 5 years?"
        ]
    }
};

export default function ConfigPage() {
    const [questions, setQuestions] = useState<Question[]>([
        { id: crypto.randomUUID(), text: '', timeLimit: 60, author: 'Interviewer' }
    ]);
    const [generatedLink, setGeneratedLink] = useState<string | null>(null);
    const [copied, setCopied] = useState(false);

    const loadModule = (moduleKey: keyof typeof PREDEFINED_MODULES) => {
        const module = PREDEFINED_MODULES[moduleKey];
        const newQuestions = module.questions.map(text => ({
            id: crypto.randomUUID(),
            text,
            timeLimit: 60,
            author: 'Interviewer'
        }));
        setQuestions(newQuestions);
    };

    const resetToCustom = () => {
        setQuestions([
            { id: crypto.randomUUID(), text: '', timeLimit: 60, author: 'Interviewer' }
        ]);
    };

    const addQuestion = () => {
        setQuestions([
            ...questions,
            { id: crypto.randomUUID(), text: '', timeLimit: 60, author: 'Interviewer' }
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

    const saveConfig = () => {
        const configId = crypto.randomUUID();
        const newConfig: InterviewConfig = {
            id: configId,
            questions: questions.filter(q => q.text.trim() !== ''),
            createdAt: new Date().toISOString(),
        };

        const savedConfigs = JSON.parse(localStorage.getItem('interview_configs') || '{}');
        savedConfigs[configId] = newConfig;
        localStorage.setItem('interview_configs', JSON.stringify(savedConfigs));

        const link = `${window.location.origin}/interview/${configId}`;
        setGeneratedLink(link);
    };

    const copyLink = () => {
        if (generatedLink) {
            navigator.clipboard.writeText(generatedLink);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    return (
        <div style={{
            background: 'linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 50%, #1a1a1a 100%)',
            minHeight: '100vh',
            padding: '2rem 1rem',
            position: 'relative',
            overflow: 'auto'
        }}>
            {/* Red Accent Glows */}
            <div style={{
                position: 'fixed',
                top: '10%',
                right: '5%',
                width: '500px',
                height: '500px',
                background: 'radial-gradient(circle, rgba(229, 36, 33, 0.1) 0%, transparent 70%)',
                borderRadius: '50%',
                filter: 'blur(80px)',
                pointerEvents: 'none',
                zIndex: 0
            }} />

            {/* Train AI Button - Top Right */}
            <motion.a
                href="/admin"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                style={{
                    position: 'fixed',
                    top: '1.5rem',
                    right: '1.5rem',
                    zIndex: 10,
                    padding: '0.75rem 1.5rem',
                    background: '#E52421',
                    color: 'white',
                    borderRadius: '12px',
                    textDecoration: 'none',
                    fontSize: '0.95rem',
                    fontWeight: 600,
                    boxShadow: '0 8px 20px rgba(229, 36, 33, 0.3)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                }}
            >
                <span>🎓</span>
                <span>Train AI</span>
            </motion.a>

            <div style={{ maxWidth: '1400px', margin: '0 auto', position: 'relative', zIndex: 1 }}>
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
                        Create Interview Configuration
                    </h1>
                    <p style={{
                        color: '#999',
                        fontSize: 'clamp(1rem, 2vw, 1.25rem)'
                    }}>
                        Choose a preset module or create your own custom questions
                    </p>
                </motion.div>

                {/* Module Cards */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                        gap: '1.5rem',
                        marginBottom: '3rem'
                    }}
                >
                    {(Object.keys(PREDEFINED_MODULES) as Array<keyof typeof PREDEFINED_MODULES>).map((key, idx) => {
                        const module = PREDEFINED_MODULES[key];
                        const Icon = module.icon;
                        return (
                            <motion.button
                                key={key}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.2 + idx * 0.1 }}
                                whileHover={{ scale: 1.03, y: -5 }}
                                whileTap={{ scale: 0.98 }}
                                onClick={() => loadModule(key)}
                                style={{
                                    padding: '2rem',
                                    background: 'rgba(255, 255, 255, 0.05)',
                                    backdropFilter: 'blur(10px)',
                                    border: '1px solid rgba(255, 255, 255, 0.1)',
                                    borderRadius: '20px',
                                    textAlign: 'left',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: '1rem',
                                    transition: 'all 0.3s',
                                    boxShadow: '0 10px 30px rgba(0, 0, 0, 0.3)'
                                }}
                            >
                                <div style={{
                                    padding: '1rem',
                                    background: '#E52421',
                                    width: 'fit-content',
                                    borderRadius: '16px',
                                    boxShadow: '0 8px 20px rgba(229, 36, 33, 0.3)'
                                }}>
                                    <Icon size={32} color="white" />
                                </div>
                                <div>
                                    <h3 style={{
                                        margin: '0 0 0.5rem 0',
                                        fontSize: '1.5rem',
                                        fontWeight: 700,
                                        color: 'white'
                                    }}>{module.title}</h3>
                                    <p style={{
                                        margin: 0,
                                        fontSize: '1rem',
                                        color: '#999',
                                        lineHeight: 1.6
                                    }}>{module.description}</p>
                                </div>
                            </motion.button>
                        );
                    })}

                    {/* Create Your Own Button */}
                    <motion.button
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5 }}
                        whileHover={{ scale: 1.03, y: -5 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={resetToCustom}
                        style={{
                            padding: '2rem',
                            background: 'rgba(255, 255, 255, 0.05)',
                            backdropFilter: 'blur(10px)',
                            border: '2px dashed rgba(229, 36, 33, 0.5)',
                            borderRadius: '20px',
                            textAlign: 'left',
                            cursor: 'pointer',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '1rem',
                            transition: 'all 0.3s',
                            boxShadow: '0 10px 30px rgba(0, 0, 0, 0.3)'
                        }}
                    >
                        <div style={{
                            padding: '1rem',
                            background: 'rgba(229, 36, 33, 0.2)',
                            width: 'fit-content',
                            borderRadius: '16px',
                            border: '2px solid #E52421'
                        }}>
                            <PenTool size={32} color="#E52421" />
                        </div>
                        <div>
                            <h3 style={{
                                margin: '0 0 0.5rem 0',
                                fontSize: '1.5rem',
                                fontWeight: 700,
                                color: 'white'
                            }}>Create Your Own</h3>
                            <p style={{
                                margin: 0,
                                fontSize: '1rem',
                                color: '#999',
                                lineHeight: 1.6
                            }}>Start from scratch with custom questions</p>
                        </div>
                    </motion.button>
                </motion.div>

                {/* Questions Section */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3 }}
                    style={{
                        background: 'rgba(255, 255, 255, 0.05)',
                        backdropFilter: 'blur(20px)',
                        borderRadius: '24px',
                        padding: 'clamp(1.5rem, 3vw, 2.5rem)',
                        border: '1px solid rgba(255, 255, 255, 0.1)',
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
                            background: '#E52421',
                            borderRadius: '2px'
                        }} />
                        Interview Questions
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
                                    border: '1px solid rgba(255, 255, 255, 0.1)'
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
                                        color: '#E52421'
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
                                        onFocus={(e) => e.target.style.borderColor = '#E52421'}
                                        onBlur={(e) => e.target.style.borderColor = 'rgba(255, 255, 255, 0.1)'}
                                    />
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', minWidth: '140px' }}>
                                        <label style={{
                                            fontSize: '0.875rem',
                                            fontWeight: 600,
                                            color: '#999',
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
                                            onFocus={(e) => e.target.style.borderColor = '#E52421'}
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
                                border: '2px solid rgba(255, 255, 255, 0.2)',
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
                            whileHover={{ scale: 1.02, boxShadow: '0 15px 40px rgba(229, 36, 33, 0.4)' }}
                            whileTap={{ scale: 0.98 }}
                            onClick={saveConfig}
                            disabled={questions.some(q => !q.text.trim())}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.5rem',
                                padding: '1rem 2rem',
                                background: '#E52421',
                                border: 'none',
                                borderRadius: '12px',
                                color: 'white',
                                fontSize: '1rem',
                                fontWeight: 700,
                                cursor: questions.some(q => !q.text.trim()) ? 'not-allowed' : 'pointer',
                                transition: 'all 0.3s',
                                opacity: questions.some(q => !q.text.trim()) ? 0.5 : 1,
                                boxShadow: '0 10px 30px rgba(229, 36, 33, 0.3)'
                            }}
                        >
                            <Save size={20} />
                            <span>Save & Generate Link</span>
                        </motion.button>
                    </div>

                    {/* Generated Link Section */}
                    {generatedLink && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            style={{
                                marginTop: '2rem',
                                padding: '1.5rem',
                                background: 'rgba(16, 185, 129, 0.1)',
                                borderRadius: '16px',
                                border: '1px solid rgba(16, 185, 129, 0.3)'
                            }}
                        >
                            <h3 style={{ color: '#10B981', marginBottom: '1rem', fontSize: '1.25rem', fontWeight: 700 }}>
                                ✓ Interview Link Ready!
                            </h3>
                            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                                <input
                                    readOnly
                                    value={generatedLink}
                                    style={{
                                        flex: 1,
                                        minWidth: '200px',
                                        padding: '1rem',
                                        background: 'rgba(255, 255, 255, 0.1)',
                                        border: '1px solid rgba(255, 255, 255, 0.2)',
                                        borderRadius: '12px',
                                        color: 'white',
                                        fontSize: '0.95rem'
                                    }}
                                />
                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={copyLink}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        width: '60px',
                                        padding: '1rem',
                                        background: 'rgba(255, 255, 255, 0.1)',
                                        border: '1px solid rgba(255, 255, 255, 0.2)',
                                        borderRadius: '12px',
                                        color: 'white',
                                        cursor: 'pointer',
                                        transition: 'all 0.2s'
                                    }}
                                    title="Copy Link"
                                >
                                    {copied ? <Check size={20} /> : <span style={{ fontSize: '1.5rem' }}>📋</span>}
                                </motion.button>
                                <motion.a
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    href={generatedLink}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        width: '60px',
                                        padding: '1rem',
                                        background: '#E52421',
                                        border: 'none',
                                        borderRadius: '12px',
                                        color: 'white',
                                        cursor: 'pointer',
                                        textDecoration: 'none',
                                        transition: 'all 0.2s',
                                        boxShadow: '0 8px 20px rgba(229, 36, 33, 0.3)'
                                    }}
                                    title="Open Interview"
                                >
                                    <ExternalLink size={20} />
                                </motion.a>
                            </div>
                        </motion.div>
                    )}
                </motion.div>
            </div>
        </div>
    );
}
