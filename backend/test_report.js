const fetch = require('node-fetch');

async function testReport() {
    const payload = {
        profile: { name: 'Test Candidate', email: 'test@example.com' },
        qa: [
            {
                question: { text: 'Tell me about yourself.' },
                transcript: 'I am a software engineer.',
                metrics: {
                    clarity: 8,
                    confidence: 7,
                    structure: 9,
                    duration_sec: 10,
                    word_count: 5,
                    wpm: 30,
                    evaluation_method: 'hybrid',
                    clarity_breakdown: { audio: 8, text: 8, ai: 8, timing: 8 },
                    confidence_breakdown: { audio: 7, text: 7, ai: 7, timing: 7 },
                    structure_breakdown: { audio: 9, text: 9, ai: 9, timing: 9 }
                }
            }
        ]
    };

    try {
        const resp = await fetch('http://localhost:3000/report', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (!resp.ok) {
            console.error('Report failed:', resp.status, resp.statusText);
            const text = await resp.text();
            console.error('Body:', text);
        } else {
            const data = await resp.json();
            console.log('Report success:', data);
        }
    } catch (e) {
        console.error('Fetch error:', e);
    }
}

testReport();
