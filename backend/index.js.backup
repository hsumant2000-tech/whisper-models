const express = require('express');
const multer = require('multer');
const { execFile } = require('child_process');
const path = require('path');
const fs = require('fs');
const puppeteer = require('puppeteer');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const upload = multer({ dest: '/tmp/uploads' });
const app = express();
app.use(require('cors')());
app.use(express.json({ limit: '2mb' }));

const WHISPER_MODEL = process.env.WHISPER_MODEL || path.join(process.env.HOME, 'whisper-models', 'ggml-base.en.bin');
const TRAINING_FILE = path.join(__dirname, 'data', 'training_data.json');
const ADMIN_KEY = process.env.ADMIN_KEY || 'admin123'; // Simple auth
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

// Initialize Gemini
const genAI = GEMINI_API_KEY ? new GoogleGenerativeAI(GEMINI_API_KEY) : null;

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

// Helper to read training data
function getTrainingData() {
  try {
    if (fs.existsSync(TRAINING_FILE)) {
      const data = JSON.parse(fs.readFileSync(TRAINING_FILE, 'utf8'));
      // Support new example-based structure
      if (data.examples) {
        return data;
      }
      // Backward compatibility with old text-based criteria
      return data;
    }
  } catch (e) {
    console.error('Error reading training data', e);
  }
  return {
    examples: [],
    clarity_criteria: "Evaluate clarity based on articulation, pacing, and minimal use of filler words.",
    confidence_criteria: "Evaluate confidence based on steady tone, assertive language, and flow.",
    structure_criteria: "Evaluate structure based on logical flow, clear introduction, and conclusion."
  };
}

// Temporary storage for pending training evaluations
const pendingTrainingEvaluations = new Map();

// health
app.get('/_ping', (req, res) => {
  console.log('PING hit from', req.ip, 'UA:', req.headers['user-agent']);
  res.json({ ok: true, pid: process.pid, ts: new Date().toISOString() });
});

// Admin Endpoints
app.post('/admin/train', (req, res) => {
  const auth = req.headers['x-admin-key'];
  if (auth !== ADMIN_KEY) return res.status(403).json({ error: 'Unauthorized' });

  const { clarity_criteria, confidence_criteria, structure_criteria } = req.body;
  const data = { clarity_criteria, confidence_criteria, structure_criteria };

  try {
    fs.writeFileSync(TRAINING_FILE, JSON.stringify(data, null, 2));
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: 'Failed to save training data' });
  }
});

app.get('/admin/data', (req, res) => {
  const auth = req.headers['x-admin-key'];
  if (auth !== ADMIN_KEY) return res.status(403).json({ error: 'Unauthorized' });
  res.json(getTrainingData());
});

// New Training Endpoints
app.post('/admin/approve-training/:id', (req, res) => {
  const auth = req.headers['x-admin-key'];
  if (auth !== ADMIN_KEY) return res.status(403).json({ error: 'Unauthorized' });

  const { id } = req.params;
  const pendingEval = pendingTrainingEvaluations.get(id);

  if (!pendingEval) {
    return res.status(404).json({ error: 'Training evaluation not found' });
  }

  try {
    const trainingData = getTrainingData();
    if (!trainingData.examples) {
      trainingData.examples = [];
    }

    // Add approved example
    trainingData.examples.push({
      id,
      transcript: pendingEval.transcript,
      duration: pendingEval.duration,
      approved_scores: {
        clarity: pendingEval.metrics.clarity,
        confidence: pendingEval.metrics.confidence,
        structure: pendingEval.metrics.structure
      },
      feedback: pendingEval.metrics.feedback || '',
      timestamp: new Date().toISOString()
    });

    // Save to file
    fs.writeFileSync(TRAINING_FILE, JSON.stringify(trainingData, null, 2));

    // Remove from pending
    pendingTrainingEvaluations.delete(id);

    res.json({ success: true, message: 'Training example approved and saved' });
  } catch (e) {
    console.error('Error approving training', e);
    res.status(500).json({ error: 'Failed to save training example' });
  }
});

app.post('/admin/decline-training/:id', (req, res) => {
  const auth = req.headers['x-admin-key'];
  if (auth !== ADMIN_KEY) return res.status(403).json({ error: 'Unauthorized' });

  const { id } = req.params;
  if (pendingTrainingEvaluations.has(id)) {
    pendingTrainingEvaluations.delete(id);
    res.json({ success: true, message: 'Training example declined' });
  } else {
    res.status(404).json({ error: 'Training evaluation not found' });
  }
});

app.get('/admin/pending-training/:id', (req, res) => {
  const auth = req.headers['x-admin-key'];
  if (auth !== ADMIN_KEY) return res.status(403).json({ error: 'Unauthorized' });

  const { id } = req.params;
  const pendingEval = pendingTrainingEvaluations.get(id);

  if (pendingEval) {
    res.json(pendingEval);
  } else {
    res.status(404).json({ error: 'Training evaluation not found' });
  }
});

app.get('/admin/training-examples', (req, res) => {
  const auth = req.headers['x-admin-key'];
  if (auth !== ADMIN_KEY) return res.status(403).json({ error: 'Unauthorized' });

  const trainingData = getTrainingData();
  res.json({ examples: trainingData.examples || [] });
});

// download route - streams and removes file after sending
app.get('/download/:name', async (req, res) => {
  try {
    const name = path.basename(req.params.name); // sanitize
    const filePath = path.join('/tmp', name);
    if (!fs.existsSync(filePath)) return res.status(404).send('Not found');
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${name}"`);
    const stream = fs.createReadStream(filePath);
    stream.pipe(res);
    stream.on('close', () => {
      try { fs.unlinkSync(filePath); console.log('Deleted pdf', filePath); } catch (e) { }
    });
  } catch (e) {
    console.error('Download error', e);
    res.status(500).send('server error');
  }
});

async function evaluateWithGemini(transcript, durationSec) {
  if (!genAI) {
    console.log('Gemini API key not found, falling back to heuristic');
    return null; // Fallback
  }

  const training = getTrainingData();
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

  // Build training examples section
  let examplesSection = '';
  if (training.examples && training.examples.length > 0) {
    examplesSection = `\nTRAINING EXAMPLES (use these as reference for scoring):\n`;
    training.examples.slice(0, 5).forEach((ex, idx) => {
      examplesSection += `
Example ${idx + 1}:
Transcript: "${ex.transcript.substring(0, 200)}..."
Duration: ${ex.duration}s
Approved Scores: Clarity ${ex.approved_scores.clarity}, Confidence ${ex.approved_scores.confidence}, Structure ${ex.approved_scores.structure}
Feedback: ${ex.feedback}
---
`;
    });
  }

  const prompt = `
    You are an expert interview evaluator. Evaluate the following transcript based on the provided criteria.
    ${examplesSection}
    
    TRANSCRIPT: "${transcript}"
    DURATION: ${durationSec} seconds

    CRITERIA:
    1. Clarity (1-10): ${training.clarity_criteria}
    2. Confidence (1-10): ${training.confidence_criteria}
    3. Structure (1-10): ${training.structure_criteria}

    OUTPUT FORMAT (JSON only):
    {
      "clarity": number,
      "confidence": number,
      "structure": number,
      "feedback": "Brief summary of strengths and weaknesses"
    }
  `;

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    // Clean up markdown code blocks if present
    const jsonStr = text.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(jsonStr);
  } catch (e) {
    console.error('Gemini evaluation failed', e);
    return null;
  }
}

app.post('/upload', upload.single('video'), async (req, res) => {
  console.log('--- /upload handler START ---');
  console.log('Upload handler hit', req.file && req.file.originalname, 'from', req.ip);
  try {
    if (!req.file) {
      console.log('No file in request');
      return res.status(400).json({ error: 'no file' });
    }
    const inPath = req.file.path;
    console.log('Received file saved at', inPath, 'size:', req.file.size);

    const wav = `/tmp/${path.basename(inPath)}.wav`;
    console.log('Starting ffmpeg convert to', wav);
    await new Promise((resolve, reject) => {
      execFile('ffmpeg', ['-y', '-i', inPath, '-vn', '-acodec', 'pcm_s16le', '-ar', '16000', '-ac', '1', wav], (err, stdout, stderr) => {
        if (err) {
          console.error('ffmpeg error', err, stderr && stderr.toString());
          return reject(err);
        }
        console.log('ffmpeg conversion done:', wav);
        resolve();
      });
    });

    const outBase = `/tmp/transcript-${Date.now()}`;
    const args = ['-m', WHISPER_MODEL, '-f', wav, '-otxt', '-of', outBase];
    console.log('Running whisper-cli with args:', args.join(' '));

    execFile('whisper-cli', args, async (err, stdout, stderr) => {
      if (err) {
        console.error('whisper error', err, stderr && stderr.toString());
        try { fs.unlinkSync(inPath); fs.unlinkSync(wav); } catch (e) { }
        return res.status(500).json({ error: 'transcription failed' });
      }

      const txtPath = outBase + '.txt';
      let text = '';
      try { text = fs.readFileSync(txtPath, 'utf8'); } catch (e) { text = ''; }
      console.log('Transcription done, text length:', text.length);

      // --- compute metrics ---
      async function getAudioDurationSecs(filePath) {
        return new Promise((resolve) => {
          execFile('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', filePath], (e, out) => {
            if (e || !out) return resolve(null);
            const v = parseFloat(out.trim());
            if (Number.isFinite(v)) resolve(v); else resolve(null);
          });
        });
      }

      function computeTextMetrics(transcript) {
        const raw = (transcript || '').trim();
        if (!raw) return {
          word_count: 0, wpm: 0, filler_count: 0, filler_words: [], sentence_count: 0
        };
        const sentences = raw.split(/[.!?\n]+/).map(s => s.trim()).filter(Boolean);
        const words = raw.split(/\s+/).filter(Boolean);
        const word_count = words.length;
        const fillers = ['um', 'uh', 'like', 'you know', 'i mean', 'so', 'actually', 'basically', 'right', 'well', 'hmm'];
        const low = raw.toLowerCase();
        let filler_count = 0;
        const found = new Set();
        for (const f of fillers) {
          const re = new RegExp('\\b' + f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'g');
          const m = (low.match(re) || []).length;
          if (m > 0) { filler_count += m; found.add(f); }
        }
        return {
          word_count,
          sentence_count: sentences.length,
          filler_count,
          filler_words: Array.from(found)
        };
      }

      function mapScores(metrics, durationSec) {
        const { word_count, filler_count, sentence_count } = metrics;
        const durationMin = (durationSec && durationSec > 0) ? (durationSec / 60) : null;
        const wpm = durationMin ? Math.round(word_count / durationMin) : 0;
        const fillerRate = word_count ? (filler_count / word_count) : 0;
        const fillerFactor = Math.max(0, 1 - (fillerRate / 0.3));
        const wpmIdeal = 120;
        const wpmDiff = wpm ? Math.abs(wpm - wpmIdeal) : wpmIdeal;
        const wpmFactor = Math.max(0, 1 - Math.min(wpmDiff / 120, 1));
        const clarityScore = Math.max(1, Math.min(10, Math.round((0.6 * fillerFactor + 0.4 * wpmFactor) * 9 + 1)));
        const rateFactor = wpm ? Math.max(0, Math.min(1, (wpm - 80) / (180 - 80))) : 0.5;
        const confidenceScore = Math.max(1, Math.min(10, Math.round((0.65 * rateFactor + 0.35 * fillerFactor) * 9 + 1)));
        const avgSentenceLen = sentence_count ? (word_count / sentence_count) : word_count;
        const sentFactor = 1 - Math.min(Math.abs(avgSentenceLen - 14) / 14, 1);
        const structureScore = Math.max(1, Math.min(10, Math.round((0.7 * sentFactor + 0.3 * (1 - fillerRate)) * 9 + 1)));
        return { wpm: Math.round(wpm), clarityScore, confidenceScore, structureScore };
      }

      const durationSec = await getAudioDurationSecs(wav);
      const textMetrics = computeTextMetrics(text);

      // Try Gemini first, fallback to heuristic
      let scores = { wpm: 0, clarityScore: 0, confidenceScore: 0, structureScore: 0 };
      let aiFeedback = null;

      const geminiResult = await evaluateWithGemini(text, durationSec);
      if (geminiResult) {
        console.log('Using Gemini scores');
        scores = {
          wpm: mapScores(textMetrics, durationSec).wpm, // Keep heuristic WPM
          clarityScore: geminiResult.clarity,
          confidenceScore: geminiResult.confidence,
          structureScore: geminiResult.structure
        };
        aiFeedback = geminiResult.feedback;
      } else {
        console.log('Using heuristic scores');
        scores = mapScores(textMetrics, durationSec);
      }

      const metrics = {
        word_count: textMetrics.word_count,
        sentence_count: textMetrics.sentence_count,
        filler_count: textMetrics.filler_count,
        filler_words: textMetrics.filler_words,
        duration_sec: durationSec,
        wpm: scores.wpm,
        clarity: scores.clarityScore,
        confidence: scores.confidenceScore,
        structure: scores.structureScore,
        feedback: aiFeedback
      };

      console.log('Metrics computed:', metrics);

      // Check if this is a training interview
      const isTraining = req.body && req.body.isTraining === 'true';
      const trainingId = req.body && req.body.trainingId;

      if (isTraining && trainingId) {
        console.log('Training mode detected, storing pending evaluation');
        // Store pending training evaluation
        pendingTrainingEvaluations.set(trainingId, {
          transcript: text,
          duration: durationSec,
          metrics: metrics
        });

        // Clean up temp files
        try { fs.unlinkSync(inPath); fs.unlinkSync(wav); fs.unlinkSync(txtPath); } catch (e) { }

        // Return metrics without generating PDF
        return res.json({
          success: true,
          isTraining: true,
          trainingId: trainingId,
          metrics: metrics,
          transcript: text
        });
      }

      // build a simple HTML report including computed scores
      const candidateName = (req.body && req.body.candidateName) ? escapeHtml(req.body.candidateName) : 'Candidate';
      const timestamp = new Date().toLocaleString();
      const html = `
        <html>
        <head>
          <meta charset="utf-8"/>
          <style>
            body { font-family: Arial, sans-serif; margin: 28px; color: #222 }
            header { text-align:center; margin-bottom: 12px }
            h1 { font-size: 20px; margin: 0 }
            .meta { font-size: 12px; color: #666; margin-bottom: 12px }
            .section { margin-top:14px; }
            pre.transcript { white-space: pre-wrap; background:#f7f7f7; padding:12px; border-radius:6px }
            table { width:100%; border-collapse: collapse; margin-top:8px; }
            td, th { padding:8px; border:1px solid #eee; text-align:left; }
          </style>
        </head>
        <body>
          <header>
            <h1>Pre-Interview Analysis Report</h1>
            <div class="meta">Generated: ${escapeHtml(timestamp)}</div>
          </header>

          <div class="section">
            <strong>Candidate:</strong> ${candidateName}<br/>
            <strong>Duration (s):</strong> ${metrics.duration_sec ? metrics.duration_sec.toFixed(2) : 'unknown'}<br/>
            <strong>Words:</strong> ${metrics.word_count} &nbsp; <strong>WPM:</strong> ${metrics.wpm}
          </div>

          <div class="section">
            <h3>Scores ${geminiResult ? '(AI Evaluated)' : '(Auto-calculated)'}</h3>
            <table>
              <tr><th>Metric</th><th>Score (1-10)</th><th>Notes</th></tr>
              <tr><td>Communication clarity</td><td>${metrics.clarity}</td><td>${geminiResult ? 'AI Assessment' : 'filler_count: ' + metrics.filler_count}</td></tr>
              <tr><td>Confidence</td><td>${metrics.confidence}</td><td>${geminiResult ? 'AI Assessment' : 'wpm: ' + metrics.wpm}</td></tr>
              <tr><td>Structure & coherence</td><td>${metrics.structure}</td><td>${geminiResult ? 'AI Assessment' : 'sentences: ' + metrics.sentence_count}</td></tr>
            </table>
            ${metrics.feedback ? `<p><strong>Feedback:</strong> ${escapeHtml(metrics.feedback)}</p>` : ''}
          </div>

          <div class="section">
            <h3>Transcript</h3>
            <pre class="transcript">${escapeHtml(text || '')}</pre>
          </div>
        </body>
        </html>
      `;

      // render pdf with puppeteer
      const pdfName = `report-${Date.now()}.pdf`;
      const pdfPath = path.join('/tmp', pdfName);
      try {
        const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-setuid-sandbox'] });
        const page = await browser.newPage();
        await page.setContent(html, { waitUntil: 'networkidle0' });
        await page.pdf({ path: pdfPath, format: 'A4', printBackground: true });
        await browser.close();
        console.log('PDF created', pdfPath);
      } catch (pdfErr) {
        console.error('PDF generation error', pdfErr);
      }

      // cleanup audio/transcript files
      try { fs.unlinkSync(inPath); fs.unlinkSync(wav); fs.unlinkSync(txtPath); } catch (e) { }

      const downloadUrl = `/download/${path.basename(pdfPath)}`;
      // return transcript + metrics + download URL
      return res.json({ transcript: text, metrics, downloadUrl });
    });

  } catch (e) {
    console.error('Upload handler exception', e);
    res.status(500).json({ error: 'server error' });
  }
});

// Consolidated report: accepts { profile, qa: [{ question, transcript }] }
app.post('/report', async (req, res) => {
  try {
    const { profile, qa } = req.body || {};
    if (!qa || !Array.isArray(qa) || qa.length === 0) {
      return res.status(400).json({ error: 'invalid payload: qa required' });
    }

    const safeName = escapeHtml((profile && (profile.name || profile.fullName)) || 'Candidate');
    const timestamp = new Date().toLocaleString();

    // Calculate overall metrics
    let totalClarity = 0, totalConfidence = 0, totalStructure = 0, validScores = 0;
    qa.forEach(item => {
      if (item.metrics) {
        if (item.metrics.clarity) totalClarity += item.metrics.clarity;
        if (item.metrics.confidence) totalConfidence += item.metrics.confidence;
        if (item.metrics.structure) totalStructure += item.metrics.structure;
        if (item.metrics.clarity || item.metrics.confidence || item.metrics.structure) validScores++;
      }
    });

    const overallMetrics = {
      clarity: validScores ? Math.round(totalClarity / validScores) : 'N/A',
      confidence: validScores ? Math.round(totalConfidence / validScores) : 'N/A',
      structure: validScores ? Math.round(totalStructure / validScores) : 'N/A'
    };

    // Build HTML with all Q&A
    const qaSections = qa.map((item, idx) => {
      const qText = escapeHtml((item && item.question && (item.question.text || item.question.title)) || `Question ${idx + 1}`);
      const ans = escapeHtml((item && item.transcript) || '');
      const metrics = item.metrics || {};
      const duration = metrics.duration_sec ? Math.round(metrics.duration_sec) : 0;
      const wordCount = metrics.word_count || 0;
      const wpm = metrics.wpm || 0;
      const clarity = metrics.clarity || 'N/A';
      const confidence = metrics.confidence || 'N/A';
      const structure = metrics.structure || 'N/A';
      const feedback = metrics.feedback || '';

      return `
        <div class="question-block">
          <div class="question">
            <div class="question-header">
              <div class="question-number">Question ${idx + 1}</div>
              <div class="metrics-badge">
                <span title="Clarity">🎯 ${clarity}/10</span>
                <span title="Confidence">💪 ${confidence}/10</span>
                <span title="Structure">🏗️ ${structure}/10</span>
              </div>
            </div>
            <div class="question-text">${qText}</div>
            <div class="answer">
              <div class="answer-content">${ans}</div>
              <div class="stats">
                <div class="stat">⏱️ Duration: ${duration}s</div>
                <div class="stat">📝 Words: ${wordCount}</div>
                <div class="stat">🗣️ Pace: ${wpm} WPM</div>
              </div>
              ${feedback ? `<div style="margin-top:12px; padding:12px; background:#f0f9ff; border-radius:6px; font-size:14px; color:#0369a1;"><strong>AI Feedback:</strong> ${escapeHtml(feedback)}</div>` : ''}
            </div>
          </div>
        </div>
      `;
    }).join('\n'); const html = `
      <html>
      <head>
        <meta charset="utf-8"/>
        <style>
          body { 
            font-family: 'Helvetica Neue', Arial, sans-serif; 
            margin: 40px; 
            color: #2d3748;
            line-height: 1.6;
            background: #f8fafc;
          }
          header { 
            text-align: center; 
            margin-bottom: 32px;
            border-bottom: 2px solid #E52421;
            padding-bottom: 16px;
          }
          h1 { 
            font-size: 28px; 
            margin: 0;
            color: #1a202c;
            font-weight: 600;
          }
          .meta { 
            font-size: 14px; 
            color: #4a5568; 
            margin-top: 8px;
            display: flex;
            justify-content: center;
            gap: 16px;
          }
          .meta span {
            display: inline-flex;
            align-items: center;
          }
          .meta span::before {
            content: "•";
            margin: 0 8px;
            color: #E52421;
          }
          .meta span:first-child::before {
            display: none;
          }
          .section {
            margin-top: 32px;
            background: white;
            border-radius: 8px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
            padding: 24px;
            border: 1px solid #e2e8f0;
          }
          .section h2 {
            font-size: 20px;
            color: #2d3748;
            margin: 0 0 16px 0;
            padding-bottom: 8px;
            border-bottom: 1px solid #e2e8f0;
          }
          .scores {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 16px;
            margin: 24px 0;
          }
          .score-card {
            background: #f8fafc;
            padding: 16px;
            border-radius: 6px;
            border: 1px solid #e2e8f0;
          }
          .score-card h4 {
            margin: 0 0 8px 0;
            color: #4a5568;
            font-size: 14px;
            font-weight: 500;
          }
          .score-value {
            font-size: 24px;
            font-weight: 600;
            color: #E52421;
          }
          .score-card p {
            margin: 8px 0 0 0;
            font-size: 12px;
            color: #718096;
          }
          .question-block {
            margin-top: 40px;
            background: white;
            border-radius: 8px;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
            page-break-inside: avoid;
            break-inside: avoid;
          }
          .question-block:first-child {
            margin-top: 0;
          }
          .question {
            padding: 24px;
            background: white;
            border-radius: 8px;
            border: 1px solid #e2e8f0;
            position: relative;
          }
          .question::before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            width: 4px;
            height: 100%;
            background: #E52421;
            border-top-left-radius: 8px;
            border-bottom-left-radius: 8px;
          }
          .question-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 16px;
            padding-bottom: 16px;
            border-bottom: 1px solid #e2e8f0;
          }
          .question-number {
            font-size: 16px;
            font-weight: 600;
            color: #E52421;
          }
          .metrics-badge {
            display: flex;
            gap: 12px;
          }
          .metrics-badge span {
            font-size: 13px;
            color: #4a5568;
            background: #f7fafc;
            padding: 4px 8px;
            border-radius: 4px;
            border: 1px solid #e2e8f0;
          }
          .question-text {
            font-size: 17px;
            font-weight: 500;
            color: #1a202c;
            margin-bottom: 20px;
            line-height: 1.5;
          }
          .answer {
            background: #f8fafc;
            border-radius: 6px;
            overflow: hidden;
          }
          .answer-content {
            font-size: 15px;
            line-height: 1.7;
            color: #4a5568;
            white-space: pre-wrap;
            padding: 20px;
            background: white;
            border: 1px solid #e2e8f0;
            border-radius: 6px;
          }
          .stats {
            margin-top: 16px;
            padding: 12px 20px;
            background: #f8fafc;
            border-top: 1px solid #e2e8f0;
            font-size: 13px;
            color: #718096;
            display: flex;
            gap: 20px;
          }
          .stat {
            display: flex;
            align-items: center;
            gap: 6px;
          }
          .footer {
            margin-top: 48px;
            text-align: center;
            font-size: 12px;
            color: #a0aec0;
            padding-bottom: 24px;
          }
          @media print {
            body {
              margin: 20px;
              background: white;
            }
            .section {
              page-break-inside: avoid;
              background: transparent;
              box-shadow: none;
            }
            .question-block {
              page-break-inside: avoid;
              break-inside: avoid;
              margin-top: 30px;
            }
            .scores {
              page-break-inside: avoid;
            }
            .header {
              margin-bottom: 40px;
            }
          }
        </style>
      </head>
      <body>
        <header>
          <h1>Interview Assessment Report</h1>
          <div class="meta">
            <span>Candidate: ${safeName}</span>
            <span>Generated: ${escapeHtml(timestamp)}</span>
          </div>
        </header>

        <div class="section">
          <h2>Performance Overview</h2>
          <div class="scores">
            <div class="score-card">
              <h4>Communication Clarity</h4>
              <div class="score-value">${overallMetrics.clarity}/10</div>
              <p>Based on clarity of speech and filler word usage</p>
            </div>
            <div class="score-card">
              <h4>Speaking Confidence</h4>
              <div class="score-value">${overallMetrics.confidence}/10</div>
              <p>Based on speaking pace and delivery</p>
            </div>
            <div class="score-card">
              <h4>Response Structure</h4>
              <div class="score-value">${overallMetrics.structure}/10</div>
              <p>Based on organization and coherence</p>
            </div>
          </div>
        </div>

        <div class="section">
          <h2>Question-wise Analysis</h2>
          ${qaSections}
        </div>

        <div class="footer">
          Generated by Interview Assessment System • ${new Date().getFullYear()}
        </div>
      </body>
      </html>
    `;

    const pdfName = `report-${Date.now()}.pdf`;
    const pdfPath = path.join('/tmp', pdfName);
    try {
      const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-setuid-sandbox'] });
      const page = await browser.newPage();
      await page.setContent(html, { waitUntil: 'networkidle0' });
      await page.pdf({ path: pdfPath, format: 'A4', printBackground: true });
      await browser.close();
      console.log('Consolidated PDF created', pdfPath);
    } catch (pdfErr) {
      console.error('Consolidated PDF generation error', pdfErr);
      return res.status(500).json({ error: 'pdf generation failed' });
    }

    const downloadUrl = `/download/${path.basename(pdfPath)}`;
    return res.json({ downloadUrl });

  } catch (e) {
    console.error('Final /report error', e);
    res.status(500).json({ error: 'server error' });
  }
});

const PORT = 3000;
app.listen(PORT, () => console.log(`Backend listening ${PORT} pid=${process.pid}`));
