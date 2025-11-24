/**
 * Professional PDF Report Generator for Interview Assessments
 * Generates a multi-page PDF with cover page, summary, and detailed analysis
 */

function escapeHtml(text) {
  if (!text) return '';
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function generateProfessionalPDF(profile, qa) {
  const safeName = escapeHtml((profile && (profile.name || profile.fullName)) || 'Candidate');
  const safeEmail = escapeHtml((profile && profile.email) || '');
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
    clarity: validScores ? (totalClarity / validScores).toFixed(1) : 'N/A',
    confidence: validScores ? (totalConfidence / validScores).toFixed(1) : 'N/A',
    structure: validScores ? (totalStructure / validScores).toFixed(1) : 'N/A'
  };

  // Build Q&A sections
  const qaSections = qa.map((item, idx) => {
    const qText = escapeHtml((item && item.question && (item.question.text || item.question.title)) || `Question ${idx + 1}`);
    const ans = escapeHtml((item && item.transcript) || 'No response recorded');
    const metrics = item.metrics || {};

    const duration = metrics.duration_sec ? Math.round(metrics.duration_sec) : 0;
    const wordCount = metrics.word_count || 0;
    const wpm = metrics.wpm || 0;
    const clarity = typeof metrics.clarity === 'number' ? metrics.clarity.toFixed(1) : 'N/A';
    const confidence = typeof metrics.confidence === 'number' ? metrics.confidence.toFixed(1) : 'N/A';
    const structure = typeof metrics.structure === 'number' ? metrics.structure.toFixed(1) : 'N/A';
    const feedback = escapeHtml(metrics.feedback || '');

    // Check if hybrid breakdown exists
    const isHybrid = metrics.evaluation_method === 'hybrid';
    const clarityBreakdown = metrics.clarity_breakdown || null;
    const confidenceBreakdown = metrics.confidence_breakdown || null;
    const structureBreakdown = metrics.structure_breakdown || null;

    return `
      <div class="question-block">
        <div class="question-header">
          <div class="question-number">Question ${idx + 1}</div>
          <div class="question-metrics">
            <div class="metric-badge">
              <span class="metric-label">Clarity</span>
              <span class="metric-value">${clarity}</span>
            </div>
            <div class="metric-badge">
              <span class="metric-label">Confidence</span>
              <span class="metric-value">${confidence}</span>
            </div>
            <div class="metric-badge">
              <span class="metric-label">Structure</span>
              <span class="metric-value">${structure}</span>
            </div>
          </div>
        </div>
        
        <div class="question-content">
          <div class="question-text">${qText}</div>
          
          <div class="answer-section">
            <div class="answer-label">Response</div>
            <div class="answer-text">${ans}</div>
          </div>
          
          <div class="answer-stats">
            <div class="stat-item">
              <div class="stat-icon">⏱️</div>
              <div class="stat-value">${duration}s</div>
              <div class="stat-label">Duration</div>
            </div>
            <div class="stat-item">
              <div class="stat-icon">📝</div>
              <div class="stat-value">${wordCount}</div>
              <div class="stat-label">Words</div>
            </div>
            <div class="stat-item">
              <div class="stat-icon">🗣️</div>
              <div class="stat-value">${wpm}</div>
              <div class="stat-label">WPM</div>
            </div>
          </div>
          
          ${feedback ? `
            <div class="ai-feedback">
              <div class="ai-feedback-title">🤖 AI Feedback</div>
              <div class="ai-feedback-text">${feedback}</div>
            </div>
          ` : ''}
          
          ${isHybrid && (clarityBreakdown || confidenceBreakdown || structureBreakdown) ? `
            <div class="hybrid-breakdown">
              <div class="breakdown-title">📊 Detailed Score Breakdown (Hybrid Analysis)</div>
              <div class="breakdown-grid">
                ${clarityBreakdown ? `
                  <div class="breakdown-card">
                    <div class="breakdown-card-title">Clarity Components</div>
                    <div class="breakdown-items">
                      <div class="breakdown-item">
                        <span>Audio</span>
                        <span>${clarityBreakdown.audio ? clarityBreakdown.audio.toFixed(1) : 'N/A'}/10</span>
                      </div>
                      <div class="breakdown-item">
                        <span>Text</span>
                        <span>${clarityBreakdown.text ? clarityBreakdown.text.toFixed(1) : 'N/A'}/10</span>
                      </div>
                      <div class="breakdown-item">
                        <span>AI</span>
                        <span>${clarityBreakdown.ai ? clarityBreakdown.ai.toFixed(1) : 'N/A'}/10</span>
                      </div>
                      <div class="breakdown-item">
                        <span>Timing</span>
                        <span>${clarityBreakdown.timing ? clarityBreakdown.timing.toFixed(1) : 'N/A'}/10</span>
                      </div>
                    </div>
                  </div>
                ` : ''}
                ${confidenceBreakdown ? `
                  <div class="breakdown-card">
                    <div class="breakdown-card-title">Confidence Components</div>
                    <div class="breakdown-items">
                      <div class="breakdown-item">
                        <span>Audio</span>
                        <span>${confidenceBreakdown.audio ? confidenceBreakdown.audio.toFixed(1) : 'N/A'}/10</span>
                      </div>
                      <div class="breakdown-item">
                        <span>Text</span>
                        <span>${confidenceBreakdown.text ? confidenceBreakdown.text.toFixed(1) : 'N/A'}/10</span>
                      </div>
                      <div class="breakdown-item">
                        <span>AI</span>
                        <span>${confidenceBreakdown.ai ? confidenceBreakdown.ai.toFixed(1) : 'N/A'}/10</span>
                      </div>
                      <div class="breakdown-item">
                        <span>Timing</span>
                        <span>${confidenceBreakdown.timing ? confidenceBreakdown.timing.toFixed(1) : 'N/A'}/10</span>
                      </div>
                    </div>
                  </div>
                ` : ''}
                ${structureBreakdown ? `
                  <div class="breakdown-card">
                    <div class="breakdown-card-title">Structure Components</div>
                    <div class="breakdown-items">
                      <div class="breakdown-item">
                        <span>Audio</span>
                        <span>${structureBreakdown.audio ? structureBreakdown.audio.toFixed(1) : 'N/A'}/10</span>
                      </div>
                      <div class="breakdown-item">
                        <span>Text</span>
                        <span>${structureBreakdown.text ? structureBreakdown.text.toFixed(1) : 'N/A'}/10</span>
                      </div>
                      <div class="breakdown-item">
                        <span>AI</span>
                        <span>${structureBreakdown.ai ? structureBreakdown.ai.toFixed(1) : 'N/A'}/10</span>
                      </div>
                      <div class="breakdown-item">
                        <span>Timing</span>
                        <span>${structureBreakdown.timing ? structureBreakdown.timing.toFixed(1) : 'N/A'}/10</span>
                      </div>
                    </div>
                  </div>
                ` : ''}
              </div>
            </div>
          ` : ''}
        </div>
      </div>
    `;
  }).join('\n');

  // Generate complete HTML
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8"/>
      <style>
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
        
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
        }
        
        body { 
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
          color: #1a202c;
          line-height: 1.6;
          background: white;
          font-size: 14px;
        }
        
        /* Cover Page */
        .cover-page {
          height: 100vh;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          text-align: center;
          background: linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%);
          color: white;
          page-break-after: always;
          break-after: always;
          padding: 60px;
        }
        
        .cover-logo {
          width: 80px;
          height: 80px;
          background: #E52421;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 36px;
          font-weight: 700;
          margin-bottom: 40px;
        }
        
        .cover-title {
          font-size: 48px;
          font-weight: 700;
          margin-bottom: 16px;
        }
        
        .cover-subtitle {
          font-size: 20px;
          color: #a0aec0;
          margin-bottom: 60px;
        }
        
        .cover-info {
          background: rgba(255, 255, 255, 0.1);
          border-radius: 12px;
          padding: 32px 48px;
          border: 1px solid rgba(255, 255, 255, 0.2);
        }
        
        .cover-info-row {
          display: flex;
          justify-content: space-between;
          gap: 60px;
          margin-bottom: 16px;
        }
        
        .cover-info-row:last-child {
          margin-bottom: 0;
        }
        
        .cover-info-label {
          font-size: 12px;
          color: #a0aec0;
          text-transform: uppercase;
          margin-bottom: 4px;
        }
        
        .cover-info-value {
          font-size: 18px;
          font-weight: 600;
        }
        
        /* Summary Page */
        .summary-page {
          padding: 60px;
          page-break-after: always;
          break-after: always;
        }
        
        .page-header {
          border-bottom: 3px solid #E52421;
          padding-bottom: 20px;
          margin-bottom: 40px;
        }
        
        .page-title {
          font-size: 32px;
          font-weight: 700;
          margin-bottom: 8px;
        }
        
        .page-subtitle {
          font-size: 16px;
          color: #718096;
        }
        
        .score-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 24px;
          margin-bottom: 48px;
        }
        
        .score-card {
          background: linear-gradient(135deg, #f8fafc 0%, #ffffff 100%);
          border: 2px solid #e2e8f0;
          border-radius: 16px;
          padding: 28px;
          text-align: center;
          position: relative;
          overflow: hidden;
        }
        
        .score-card::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 4px;
          background: linear-gradient(90deg, #E52421 0%, #ff6b6b 100%);
        }
        
        .score-label {
          font-size: 13px;
          font-weight: 600;
          color: #718096;
          text-transform: uppercase;
          margin-bottom: 12px;
        }
        
        .score-value {
          font-size: 56px;
          font-weight: 700;
          color: #E52421;
          line-height: 1;
        }
        
        .score-max {
          font-size: 20px;
          color: #a0aec0;
        }
        
        .score-description {
          font-size: 12px;
          color: #a0aec0;
          margin-top: 12px;
        }
        
        .summary-note {
          background: #f0f9ff;
          border-left: 4px solid #3b82f6;
          padding: 20px 24px;
          border-radius: 8px;
        }
        
        .summary-note-title {
          font-size: 14px;
          font-weight: 600;
          color: #1e40af;
          margin-bottom: 8px;
        }
        
        .summary-note-text {
          font-size: 13px;
          color: #1e3a8a;
          line-height: 1.6;
        }
        
        /* Questions Page */
        .questions-page {
          padding: 40px;
        }
        
        .question-block {
          margin-bottom: 24px;
          page-break-inside: avoid;
          break-inside: avoid;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          overflow: hidden; /* Contains children */
          background: white;
          box-shadow: 0 2px 4px rgba(0,0,0,0.05);
        }
        
        .question-header {
          background: #2d3748; /* Solid color fallback */
          background: linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%);
          color: white;
          padding: 12px 20px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 1px solid #4a5568;
        }
        
        .question-number {
          font-size: 16px;
          font-weight: 700;
          color: #E52421;
        }
        
        .question-metrics {
          display: flex;
          gap: 12px;
        }
        
        .metric-badge {
          background: rgba(255, 255, 255, 0.1);
          padding: 4px 10px;
          border-radius: 4px;
          border: 1px solid rgba(255, 255, 255, 0.2);
          font-size: 11px;
          font-weight: 600;
          display: flex;
          align-items: center;
        }
        
        .metric-label {
          color: #a0aec0;
          margin-right: 6px;
        }
        
        .metric-value {
          color: #E52421;
        }
        
        .question-content {
          padding: 20px;
          background: white;
        }
        
        .question-text {
          font-size: 15px;
          font-weight: 600;
          color: #2d3748;
          margin-bottom: 16px;
          padding-bottom: 12px;
          border-bottom: 1px solid #f7fafc;
          line-height: 1.4;
        }
        
        .answer-section {
          margin-bottom: 16px;
        }
        
        .answer-label {
          font-size: 10px;
          font-weight: 700;
          color: #718096;
          text-transform: uppercase;
          margin-bottom: 6px;
          letter-spacing: 0.5px;
        }
        
        .answer-text {
          background: #f8fafc;
          padding: 12px;
          border-radius: 6px;
          border: 1px solid #e2e8f0;
          font-size: 13px;
          line-height: 1.6;
          color: #4a5568;
          white-space: pre-wrap;
        }
        
        .answer-stats {
          display: flex; /* Changed from grid to flex for better stability */
          justify-content: space-between;
          gap: 12px;
          margin-top: 16px;
          padding-top: 12px;
          border-top: 1px solid #f0f0f0;
        }
        
        .stat-item {
          flex: 1;
          background: #f8fafc;
          padding: 8px;
          border-radius: 6px;
          border: 1px solid #e2e8f0;
          text-align: center;
        }
        
        .stat-icon {
          font-size: 16px;
          margin-bottom: 4px;
        }
        
        .stat-value {
          font-size: 14px;
          font-weight: 700;
          color: #2d3748;
        }
        
        .stat-label {
          font-size: 9px;
          color: #a0aec0;
          text-transform: uppercase;
        }
        
        .ai-feedback {
          background: #f0f9ff;
          border-left: 3px solid #3b82f6;
          padding: 12px;
          border-radius: 6px;
          margin-top: 16px;
        }
        
        .ai-feedback-title {
          font-size: 11px;
          font-weight: 700;
          color: #1e40af;
          margin-bottom: 4px;
          text-transform: uppercase;
        }
        
        .ai-feedback-text {
          font-size: 12px;
          color: #1e3a8a;
          line-height: 1.5;
        }
        
        /* Hybrid Breakdown */
        .hybrid-breakdown {
          background: #fefce8;
          border-left: 3px solid #eab308;
          padding: 12px;
          border-radius: 6px;
          margin-top: 16px;
        }
        
        .breakdown-title {
          font-size: 12px;
          font-weight: 700;
          color: #854d0e;
          margin-bottom: 8px;
        }
        
        .breakdown-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 8px;
        }
        
        .breakdown-card {
          background: white;
          border-radius: 6px;
          padding: 8px;
          border: 1px solid #fde047;
        }
        
        .breakdown-card-title {
          font-size: 10px;
          font-weight: 600;
          color: #854d0e;
          margin-bottom: 6px;
          text-transform: uppercase;
        }
        
        .breakdown-items {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        
        .breakdown-item {
          display: flex;
          justify-content: space-between;
          font-size: 10px;
          color: #4a5568;
        }
        
        .breakdown-item span:last-child {
          font-weight: 600;
          color: #E52421;
        }
        
        /* Footer */
        .page-footer {
          position: fixed;
          bottom: 30px;
          left: 60px;
          right: 60px;
          padding-top: 12px;
          border-top: 1px solid #e2e8f0;
          display: flex;
          justify-content: space-between;
          font-size: 10px;
          color: #a0aec0;
        }
        
        @media print {
          body {
            -webkit-print-color-adjust: exact;
          }
          .question-block {
            break-inside: avoid;
            page-break-inside: avoid;
          }
          .cover-page, .summary-page {
            break-after: always;
            page-break-after: always;
          }
        }
        
        @page {
          margin: 0;
          size: A4;
        }
      </style>
    </head>
    <body>
      <!-- Cover Page -->
      <div class="cover-page">
        <div class="cover-logo">📊</div>
        <h1 class="cover-title">Interview Assessment Report</h1>
        <p class="cover-subtitle">Comprehensive Performance Analysis</p>
        
        <div class="cover-info">
          <div class="cover-info-row">
            <div>
              <div class="cover-info-label">Candidate</div>
              <div class="cover-info-value">${safeName}</div>
            </div>
            <div>
              <div class="cover-info-label">Date</div>
              <div class="cover-info-value">${timestamp}</div>
            </div>
          </div>
          <div class="cover-info-row">
            <div>
              <div class="cover-info-label">Questions</div>
              <div class="cover-info-value">${qa.length}</div>
            </div>
            <div>
              <div class="cover-info-label">Evaluation Method</div>
              <div class="cover-info-value">Hybrid AI Analysis</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Summary Page -->
      <div class="summary-page">
        <div class="page-header">
          <h1 class="page-title">Performance Overview</h1>
          <p class="page-subtitle">Overall assessment across all interview questions</p>
        </div>
        
        <div class="score-grid">
          <div class="score-card">
            <div class="score-label">Communication Clarity</div>
            <div class="score-value">${overallMetrics.clarity}<span class="score-max">/10</span></div>
            <p class="score-description">Articulation, pronunciation, and vocabulary</p>
          </div>
          
          <div class="score-card">
            <div class="score-label">Speaking Confidence</div>
            <div class="score-value">${overallMetrics.confidence}<span class="score-max">/10</span></div>
            <p class="score-description">Tone stability, assertiveness, and delivery</p>
          </div>
          
          <div class="score-card">
            <div class="score-label">Response Structure</div>
            <div class="score-value">${overallMetrics.structure}<span class="score-max">/10</span></div>
            <p class="score-description">Logical flow, organization, and coherence</p>
          </div>
        </div>
        
        <div class="summary-note">
          <div class="summary-note-title">📋 Evaluation Methodology</div>
          <p class="summary-note-text">
            This assessment uses a hybrid evaluation system combining audio analysis (40%), 
            text analysis (30%), AI contextual evaluation (20%), and timing metrics (10%). 
            Each metric provides a comprehensive view of the candidate's communication abilities.
          </p>
        </div>
      </div>

      <!-- Questions Detail Pages -->
      <div class="questions-page">
        <div class="page-header">
          <h1 class="page-title">Detailed Question Analysis</h1>
          <p class="page-subtitle">Individual performance breakdown for each question</p>
        </div>
        
        ${qaSections}
      </div>

      <div class="page-footer">
        <span>Generated by Interview Assessment System</span>
        <span>${new Date().getFullYear()} • Confidential</span>
      </div>
    </body>
    </html>
  `;

  return html;
}

module.exports = { generateProfessionalPDF };
