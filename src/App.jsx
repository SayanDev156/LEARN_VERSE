import React, { useEffect, useMemo, useState } from 'react';
import { apiRequest } from './api';
import MindMap from './components/MindMap';
import Roadmap from './components/Roadmap';
import ThemeToggle from './components/ThemeToggle';
import QuizContainer from './components/Quiz/QuizContainer';
import ChatbotContainer from './components/Chatbot/ChatbotContainer';

function App() {
  // Navigation & User State
  const [activeTab, setActiveTab] = useState('analyze'); // 'analyze', 'quiz', 'chatbot', 'progress'
  const [userProfile, setUserProfile] = useState(null);
  const [authEmail, setAuthEmail] = useState('');
  
  // Syllabus & Uploads State
  const [syllabusTitle, setSyllabusTitle] = useState('Default Syllabus');
  const [topics, setTopics] = useState([]);
  const [pasteText, setPasteText] = useState('');
  const [uploadFile, setUploadFile] = useState(null);
  const [uploadTab, setUploadTab] = useState('paste'); // 'paste', 'file'
  
  // Video Analysis State
  const [videoUrl, setVideoUrl] = useState('https://www.youtube.com/watch?v=dQw4w9WgXcQ');
  const [analysis, setAnalysis] = useState({
    coverage: 0,
    matched: [],
    missing: [],
    recommendations: ["Upload a syllabus and paste a YouTube video to begin analysis."],
    progress: [0],
    quiz: [],
    summaries: [],
    notes: [],
    flashcards: [],
    difficulty: 'Intermediate',
    estimatedTime: 'N/A'
  });
  const [analysisHistory, setAnalysisHistory] = useState([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  
  // Quiz State
  const [quizType, setQuizType] = useState('MCQ'); // 'MCQ', 'FITB', 'TF'
  const [activeQuizQuestions, setActiveQuizQuestions] = useState([]);
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedQuizOption, setSelectedQuizOption] = useState(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);
  const [isGeneratingQuiz, setIsGeneratingQuiz] = useState(false);
  
  // Chatbot State
  const [chatMessage, setChatMessage] = useState('');
  const [chatHistory, setChatHistory] = useState([
    { role: 'assistant', content: 'Hi! Ask me any questions about the analyzed lecture, transcript, or syllabus topics.' }
  ]);
  const [isSendingChat, setIsSendingChat] = useState(false);
  
  // Achievements & Certificates State
  const [userCertificates, setUserCertificates] = useState([]);
  const [isClaimingCert, setIsClaimingCert] = useState(false);
  const [activeCertModal, setActiveCertModal] = useState(null);
  const [gamification, setGamification] = useState({
    badges: ["Consistency", "Focus"],
    streak: 6,
    leaderboard: [
      { name: "Ava", score: 91 },
      { name: "Maya", score: 92 }
    ]
  });

  // UI state for messages
  const [feedbackMsg, setFeedbackMsg] = useState({ success: '', error: '' });

  // Init & Authenticated Redirect
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const email = window.localStorage.getItem('authEmail');
      if (!email) {
        // Redirect to login if not signed in
        window.location.href = '/login.html';
        return;
      }
      setAuthEmail(email);
      loadUserProfile(email);
      loadAnalysisHistory(email);
      loadCertificates(email);
    }
  }, []);

  const loadUserProfile = async (email) => {
    let savedXP = 150;
    if (typeof window !== 'undefined' && email) {
      const localXP = window.localStorage.getItem(`learnverse_user_xp_${email}`);
      if (localXP) savedXP = parseInt(localXP, 10);
    }

    try {
      const data = await apiRequest(`/api/profile?email=${encodeURIComponent(email)}`);
      if (data?.user) {
        const finalXP = Math.max(data.user.xp || 0, savedXP);
        setUserProfile({ ...data.user, xp: finalXP });
        if (data.user.tier) {
          window.localStorage.setItem('authTier', data.user.tier);
        }
      }
    } catch (e) {
      setUserProfile({
        name: window.localStorage.getItem('authName') || 'Learner',
        email: email,
        role: window.localStorage.getItem('authRole') || 'Student',
        tier: window.localStorage.getItem('authTier') || 'Basic',
        xp: savedXP,
      });
    }
  };

  const addXP = (amount) => {
    setUserProfile((prev) => {
      const currentXP = prev?.xp ?? 150;
      const newXP = currentXP + amount;
      const updated = { ...prev, xp: newXP };

      if (typeof window !== 'undefined' && authEmail) {
        window.localStorage.setItem(`learnverse_user_xp_${authEmail}`, newXP);
        try {
          const raw = window.localStorage.getItem('learnverse_local_users');
          if (raw) {
            const users = JSON.parse(raw);
            const idx = users.findIndex((u) => u.email === authEmail);
            if (idx !== -1) {
              users[idx].xp = newXP;
              window.localStorage.setItem('learnverse_local_users', JSON.stringify(users));
            }
          }
        } catch (e) {}
      }
      return updated;
    });
  };

  const loadAnalysisHistory = async (email) => {
    try {
      const data = await apiRequest(`/api/history?email=${encodeURIComponent(email)}`);
      if (data?.history) {
        setAnalysisHistory(data.history);
      }
    } catch (e) {}
  };

  const loadCertificates = async (email) => {
    try {
      const data = await apiRequest(`/api/certificates?email=${encodeURIComponent(email)}`);
      if (data?.certificates) {
        setUserCertificates(data.certificates);
      }
    } catch (e) {}
  };

  // Syllabus Upload Handlers
  const handleSyllabusSubmit = async (e) => {
    e.preventDefault();
    setFeedbackMsg({ success: '', error: '' });

    if (uploadTab === 'file' && !uploadFile) {
      setFeedbackMsg({ success: '', error: 'Please select a syllabus document (.txt, .pdf, .docx) to upload.' });
      return;
    }
    if (uploadTab === 'paste' && !pasteText.trim()) {
      setFeedbackMsg({ success: '', error: 'Please paste syllabus text.' });
      return;
    }

    const formData = new FormData();
    formData.append('email', authEmail);
    formData.append('title', syllabusTitle);

    if (uploadTab === 'file' && uploadFile) {
      formData.append('file', uploadFile);
    } else if (uploadTab === 'paste') {
      formData.append('text', pasteText);
    }

    try {
      const data = await apiRequest('/api/syllabus/upload', {
        method: 'POST',
        body: formData,
      });
      setTopics(data.topics);
      setSyllabusTitle(data.title);
      addXP(30);
      setFeedbackMsg({ success: `Syllabus "${data.title}" successfully loaded with ${data.topics.length} topics! (+30 XP)`, error: '' });
    } catch (err) {
      setFeedbackMsg({ success: '', error: err.message || 'Failed to parse syllabus.' });
    }
  };

  // Video Analysis Handler
  const handleAnalyzeVideo = async (urlToAnalyze = videoUrl) => {
    if (!urlToAnalyze) return;
    setIsAnalyzing(true);
    setFeedbackMsg({ success: '', error: '' });
    
    try {
      const data = await apiRequest('/api/analyze_video', {
        method: 'POST',
        body: JSON.stringify({
          url: urlToAnalyze,
          topics: topics,
          email: authEmail
        }),
      });

      setVideoUrl(urlToAnalyze);
      // Save analysis to local storage for standalone quiz page
      localStorage.setItem('latestAnalysisData', JSON.stringify({
        topics: data.matched,
        matched: data.matched,
        missing: data.missing,
        summaries: data.summaries,
        notes: data.notes,
        flashcards: data.flashcards,
        difficulty: data.difficulty,
        videoUrl: urlToAnalyze,
      }));

      setAnalysis({
        coverage: data.coverage,
        matched: data.matched,
        missing: data.missing,
        recommendations: data.recommendations,
        progress: data.progress,
        quiz: data.quiz,
        summaries: data.summaries,
        notes: data.notes,
        flashcards: data.flashcards,
        difficulty: data.difficulty,
        estimatedTime: data.estimated_time
      });

      // Synchronize quiz questions for play
      if (data.quiz && data.quiz.length > 0) {
        setActiveQuizQuestions(data.quiz);
        setQuizFinished(false);
        setQuizIndex(0);
        setQuizScore(0);
        setSelectedQuizOption(null);
      }

      loadAnalysisHistory(authEmail);
      addXP(50);
      setFeedbackMsg({ success: 'Video analysis complete! Matches found and study guides generated. (+50 XP)', error: '' });
    } catch (e) {
      setFeedbackMsg({ success: '', error: 'Failed to complete video analysis.' });
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Download Study Notes as PDF Handler
  const handleDownloadNotesPDF = () => {
    if (!analysis.notes || analysis.notes.length === 0) {
      alert('No study notes available to export.');
      return;
    }

    const notesHtml = analysis.notes.map((n, idx) => {
      const topicTitle = typeof n === 'object' && n !== null ? (n.topic || n.title || `Chapter ${idx + 1}`) : `Study Note #${idx + 1}`;
      const noteBody = typeof n === 'object' && n !== null ? (n.content || n.body || n.note || String(n)) : String(n);
      
      return `
        <div class="pdf-chapter-card">
          <div class="pdf-chapter-header">
            <span class="chapter-number">${idx + 1}</span>
            <h2 class="chapter-title">${topicTitle.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</h2>
          </div>
          <div class="pdf-note-body">${noteBody.replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '<br/>')}</div>
        </div>
      `;
    }).join('<div class="chapter-spacer"></div>');

    const printWindow = window.open('', '_blank');
    if (printWindow) {
      const fullDoc = `
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="utf-8"/>
            <title>${(syllabusTitle || 'Lecture').replace(/</g, '&lt;')} — LearnVerse AI Study Notes</title>
            <style>
              @page {
                size: A4;
                margin: 18mm 15mm;
              }
              * {
                box-sizing: border-box;
              }
              body {
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
                color: #0f172a;
                line-height: 1.6;
                margin: 0;
                padding: 24px;
                background: #ffffff;
              }
              .pdf-banner {
                background: linear-gradient(135deg, #1e3a8a 0%, #2563eb 50%, #7c3aed 100%);
                color: #ffffff;
                padding: 24px 28px;
                border-radius: 12px;
                margin-bottom: 28px;
                display: flex;
                justify-content: space-between;
                align-items: center;
              }
              .pdf-brand {
                font-size: 22px;
                font-weight: 800;
                letter-spacing: -0.02em;
                margin: 0 0 4px;
              }
              .pdf-sub {
                font-size: 13px;
                opacity: 0.9;
                margin: 0;
              }
              .pdf-meta {
                text-align: right;
                font-size: 11px;
                opacity: 0.85;
                line-height: 1.5;
              }
              .pdf-chapter-card {
                background: #f8fafc;
                border: 1px solid #e2e8f0;
                border-radius: 10px;
                padding: 20px;
                margin-bottom: 20px;
                page-break-inside: avoid;
              }
              .pdf-chapter-header {
                display: flex;
                align-items: center;
                gap: 10px;
                margin-bottom: 12px;
                padding-bottom: 8px;
                border-bottom: 2px solid #2563eb;
              }
              .chapter-number {
                background: #2563eb;
                color: white;
                width: 26px;
                height: 26px;
                border-radius: 50%;
                display: inline-flex;
                align-items: center;
                justify-content: center;
                font-size: 12px;
                font-weight: 800;
              }
              .chapter-title {
                font-size: 16px;
                font-weight: 700;
                color: #1e293b;
                margin: 0;
              }
              .pdf-note-body {
                font-size: 12.5px;
                color: #334155;
                font-family: 'Consolas', 'Courier New', monospace;
                white-space: pre-wrap;
                background: #ffffff;
                padding: 14px;
                border-radius: 6px;
                border: 1px solid #cbd5e1;
              }
              .chapter-spacer {
                height: 12px;
              }
              .pdf-footer {
                margin-top: 36px;
                border-top: 1px solid #cbd5e1;
                padding-top: 14px;
                text-align: center;
                font-size: 11px;
                color: #64748b;
              }
            </style>
          </head>
          <body>
            <div class="pdf-banner">
              <div>
                <h1 class="pdf-brand">LearnVerse AI — Study Notes</h1>
                <p class="pdf-sub">Topic Syllabus: ${(syllabusTitle || 'Analyzed Lecture Syllabus').replace(/</g, '&lt;')}</p>
              </div>
              <div class="pdf-meta">
                <div>Date: ${new Date().toLocaleDateString()}</div>
                <div>Coverage: ${analysis.coverage}% Matched</div>
              </div>
            </div>

            <div class="pdf-content">
              ${notesHtml}
            </div>

            <div class="pdf-footer">
              Generated by LearnVerse AI Platform — https://learnverse.app
            </div>

            <script>
              window.onload = function() {
                window.print();
              };
            </script>
          </body>
        </html>
      `;

      printWindow.document.write(fullDoc);
      printWindow.document.close();
    } else {
      const textContent = analysis.notes.map((n, i) => {
        const topicTitle = typeof n === 'object' && n !== null ? (n.topic || n.title || `Chapter ${i + 1}`) : `Study Note #${i + 1}`;
        const noteBody = typeof n === 'object' && n !== null ? (n.content || n.body || n.note || String(n)) : String(n);
        return `=== ${i + 1}. ${topicTitle} ===\n\n${noteBody}\n\n`;
      }).join('\n----------------------------------------\n\n');

      const blob = new Blob([textContent], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${(syllabusTitle || 'LearnVerse').replace(/[^a-zA-Z0-9]/g, '_')}_Study_Notes.txt`;
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  // History reload handler
  const handleReloadHistory = async (url) => {
    setVideoUrl(url);
    await handleAnalyzeVideo(url);
  };

  // History delete handler
  const handleDeleteHistory = async (id, e) => {
    e.stopPropagation();
    try {
      await apiRequest(`/api/history/${id}?email=${encodeURIComponent(authEmail)}`, {
        method: 'DELETE'
      });
      loadAnalysisHistory(authEmail);
    } catch (err) {}
  };

  // Advanced Quiz Generator
  const handleGenerateQuiz = async () => {
    setIsGeneratingQuiz(true);
    try {
      const data = await apiRequest('/api/generate_quiz', {
        method: 'POST',
        body: JSON.stringify({
          video_url: videoUrl,
          type: quizType,
          email: authEmail,
          topics: topics
        })
      });
      if (data?.quiz) {
        setActiveQuizQuestions(data.quiz);
        setQuizFinished(false);
        setQuizIndex(0);
        setQuizScore(0);
        setSelectedQuizOption(null);
      }
    } catch (e) {
      setFeedbackMsg({ success: '', error: 'Failed to generate customized quiz.' });
    } finally {
      setIsGeneratingQuiz(false);
    }
  };

  const handleQuizAnswer = () => {
    if (selectedQuizOption === null) return;
    
    const currentQ = activeQuizQuestions[quizIndex];
    if (selectedQuizOption === currentQ.answer) {
      setQuizScore(prev => prev + 1);
    }

    if (quizIndex + 1 < activeQuizQuestions.length) {
      setQuizIndex(prev => prev + 1);
      setSelectedQuizOption(null);
    } else {
      setQuizFinished(true);
      // Award XP for completing quiz
      const finalScore = quizScore + (selectedQuizOption === currentQ.answer ? 1 : 0);
      const isPerfect = finalScore === activeQuizQuestions.length;
      
      const claimXp = 40 + (isPerfect ? 60 : 0);
      apiRequest('/api/analyze_video', { // trigger XP reward mock via activity
        method: 'POST',
        body: JSON.stringify({ url: videoUrl, topics: topics, email: authEmail })
      }).then(() => {
        loadUserProfile(authEmail); // update local XP indicators
      });
    }
  };

  // Chatbot question handler
  const handleSendChat = async (e) => {
    e.preventDefault();
    if (!chatMessage.trim()) return;

    const userMsg = { role: 'user', content: chatMessage };
    setChatHistory(prev => [...prev, userMsg]);
    const currentMsg = chatMessage;
    setChatMessage('');
    setIsSendingChat(true);

    try {
      const data = await apiRequest('/api/chat', {
        method: 'POST',
        body: JSON.stringify({
          email: authEmail,
          video_url: videoUrl,
          message: currentMsg,
          history: chatHistory.slice(-5) // send trailing history
        })
      });
      setChatHistory(prev => [...prev, { role: 'assistant', content: data.reply }]);
    } catch (err) {
      setChatHistory(prev => [...prev, { role: 'assistant', content: 'Sorry, I failed to process your chat question. Please verify connection and retry.' }]);
    } finally {
      setIsSendingChat(false);
    }
  };

  // Claim Syllabus Certificate
  const handleClaimCertificate = async () => {
    if (!syllabusTitle || topics.length === 0) {
      setFeedbackMsg({ success: '', error: 'Please upload a syllabus before claiming a completion certificate.' });
      return;
    }

    setIsClaimingCert(true);
    try {
      const data = await apiRequest('/api/certificates/claim', {
        method: 'POST',
        body: JSON.stringify({
          email: authEmail,
          course_title: syllabusTitle
        })
      });

      const certObj = {
        course_title: syllabusTitle,
        certificate_id: data.certificate_id || `LV-CERT-${Date.now().toString(36).toUpperCase()}`,
        issued_at: data.issued_at || new Date().toISOString().split('T')[0],
      };

      loadCertificates(authEmail);
      addXP(200);
      setActiveCertModal(certObj);
      setFeedbackMsg({ success: `🎉 Certificate for "${syllabusTitle}" claimed! Code: ${certObj.certificate_id} (+200 XP)`, error: '' });
    } catch (e) {
      setFeedbackMsg({ success: '', error: 'Failed to claim completion certificate.' });
    } finally {
      setIsClaimingCert(false);
    }
  };

  const handlePrintCertificate = (cert) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('Please allow popups to print your certificate.');
      return;
    }

    const docHtml = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8"/>
          <title>LearnVerse Certificate — ${cert.certificate_id}</title>
          <style>
            @page { size: landscape; margin: 0; }
            body { font-family: 'Segoe UI', Arial, sans-serif; margin: 0; padding: 40px; background: #f8fafc; text-align: center; color: #0f172a; }
            .cert-box { border: 10px double #2563eb; padding: 50px 40px; border-radius: 24px; background: #ffffff; box-shadow: 0 10px 30px rgba(0,0,0,0.1); max-width: 900px; margin: 0 auto; }
            h1 { font-size: 32px; color: #1e3a8a; margin: 10px 0 4px; text-transform: uppercase; letter-spacing: 0.05em; }
            .badge-sub { font-size: 14px; font-weight: 800; color: #2563eb; letter-spacing: 0.15em; margin-bottom: 24px; }
            .name { font-size: 38px; font-weight: 800; color: #2563eb; margin: 20px 0; border-bottom: 3px solid #2563eb; display: inline-block; padding: 0 40px 8px; }
            .course { font-size: 26px; font-weight: 700; color: #7c3aed; margin: 15px 0; }
            .footer { display: flex; justify-content: space-between; align-items: center; margin-top: 50px; padding-top: 20px; border-top: 1px solid #cbd5e1; font-size: 13px; color: #64748b; }
            .seal { font-size: 14px; font-weight: 800; color: #059669; border: 2px solid #059669; padding: 8px 16px; border-radius: 999px; }
          </style>
        </head>
        <body>
          <div class="cert-box">
            <div style="font-size: 40px;">🎓</div>
            <h1>LearnVerse AI Learning Studio</h1>
            <div class="badge-sub">OFFICIAL CERTIFICATE OF COMPLETION</div>
            <p style="font-size: 16px; color: #475569;">This is to certify that</p>
            <div class="name">${userProfile?.name || authEmail.split('@')[0] || 'Learner'}</div>
            <p style="font-size: 16px; color: #475569;">has successfully completed all syllabus modules and topic verification criteria for</p>
            <div class="course">${cert.course_title}</div>
            <div class="footer">
              <div style="text-align: left;">
                <div>Certificate ID: <strong>${cert.certificate_id}</strong></div>
                <div>Issued: <strong>${cert.issued_at}</strong></div>
              </div>
              <div class="seal">✓ OFFICIAL VERIFIED SEAL</div>
            </div>
          </div>
          <script>window.onload = function() { window.print(); };</script>
        </body>
      </html>
    `;
    printWindow.document.write(docHtml);
    printWindow.document.close();
  };

  // Calculate User initials for Profile Badge
  const initial = userProfile?.name ? userProfile.name.trim().charAt(0).toUpperCase() : '?';

  return (
    <div className="dashboard-shell-v2">
      {/* 🎓 Sidebar Left Navigation */}
      <aside className="dashboard-sidebar">
        <div className="sidebar-logo">
          <span className="logo-icon">🎓</span>
          <span className="logo-text">LearnVerse</span>
        </div>
        
        <nav className="sidebar-menu">
          <button
            type="button"
            className={`sidebar-item ${activeTab === 'analyze' ? 'active' : ''}`}
            onClick={() => setActiveTab('analyze')}
          >
            <span className="sidebar-icon">📚</span>
            <span className="sidebar-label">Analyze</span>
          </button>
          
          <button
            type="button"
            className={`sidebar-item ${activeTab === 'quiz' ? 'active' : ''}`}
            onClick={() => setActiveTab('quiz')}
          >
            <span className="sidebar-icon">✍️</span>
            <span className="sidebar-label">Quiz</span>
          </button>
          
          <button
            type="button"
            className={`sidebar-item ${activeTab === 'chatbot' ? 'active' : ''}`}
            onClick={() => setActiveTab('chatbot')}
          >
            <span className="sidebar-icon">💬</span>
            <span className="sidebar-label">Chatbot</span>
          </button>
          
          <button
            type="button"
            className={`sidebar-item ${activeTab === 'progress' ? 'active' : ''}`}
            onClick={() => setActiveTab('progress')}
          >
            <span className="sidebar-icon">📈</span>
            <span className="sidebar-label">Progress</span>
          </button>
        </nav>

        {/* Pro Plan Bottom Promo Indicator */}
        <div className="sidebar-plan-card card">
          <span className="star-icon">★</span>
          <strong>{userProfile?.tier || 'Basic'} Plan</strong>
          <p className="plan-sub">XP: {userProfile?.xp ?? 0}</p>
          {userProfile?.tier === 'Basic' && (
            <a href="/premium.html" className="upgrade-btn-link">Upgrade Plan</a>
          )}
        </div>

        {/* Bottom Profile Sphere Badge */}
        <div className="sidebar-profile-sphere" onClick={() => window.location.href = '/profile.html'}>
          <div className="sphere-avatar">{initial}</div>
          <div className="sphere-info">
            <span className="profile-name">{userProfile?.name || 'Loading...'}</span>
            <span className="profile-role">{userProfile?.role || 'Student'}</span>
          </div>
        </div>
      </aside>

      {/* 🖥️ Main Dashboard Content Panel */}
      <div className="dashboard-content-area">
        {/* Navbar inside dashboard header */}
        <header className="dashboard-content-header card">
          <div className="header-breadcrumbs">
            <span className="breadcrumb-root">Dashboard</span>
            <span className="breadcrumb-divider">/</span>
            <span className="breadcrumb-active">{activeTab}</span>
          </div>
          <div className="header-nav-actions">
            <a href="/index.html" className="button-link secondary sm-btn">Landing Home</a>
            <ThemeToggle />
          </div>
        </header>

        {/* Global Feedback Messages */}
        {feedbackMsg.success && <div className="status-success feedback-alert animated-card">{feedbackMsg.success}</div>}
        {feedbackMsg.error && <div className="status-error feedback-alert animated-card">{feedbackMsg.error}</div>}

        {/* Active Tab Views */}
        <main className="dashboard-main-view">
          
          {/* TAB 1: ANALYZE VIEW */}
          {activeTab === 'analyze' && (
            <div className="tab-layout-grid stack">
              <div className="dashboard-top-layout">
                {/* Syllabus Upload Box */}
                <section className="single-input-box card stack animated-card">
                  <div className="syllabus-tabs-header">
                    <h4>📚 Syllabus Upload</h4>
                    <div className="tab-selection">
                      <button type="button" className={uploadTab === 'paste' ? 'active' : ''} onClick={() => setUploadTab('paste')}>Paste Text</button>
                      <button type="button" className={uploadTab === 'file' ? 'active' : ''} onClick={() => setUploadTab('file')}>Upload File</button>
                    </div>
                  </div>
                  
                  <form onSubmit={handleSyllabusSubmit} className="stack">
                    <div className="form-group">
                      <label htmlFor="syllabus-title">Syllabus Title</label>
                      <input 
                        id="syllabus-title" 
                        value={syllabusTitle} 
                        onChange={(e) => setSyllabusTitle(e.target.value)} 
                        placeholder="E.g., Chemistry 101, React Core"
                        required 
                      />
                    </div>

                    {uploadTab === 'paste' ? (
                      <div className="form-group">
                        <label htmlFor="syllabus-paste">Syllabus Topics (One per line)</label>
                        <textarea 
                          id="syllabus-paste"
                          rows="4" 
                          value={pasteText}
                          onChange={(e) => setPasteText(e.target.value)}
                          placeholder="Introduction&#10;State Hooks&#10;API fetch actions"
                        />
                      </div>
                    ) : (
                      <div className="form-group">
                        <label htmlFor="syllabus-file">Upload Document (.txt, .pdf, .docx)</label>
                        <input 
                          id="syllabus-file"
                          type="file" 
                          accept=".txt,.pdf,.docx,.doc" 
                          onChange={(e) => setUploadFile(e.target.files[0])}
                        />
                      </div>
                    )}
                    <button type="submit" className="button-link">Parse Syllabus Topics</button>
                  </form>
                </section>

                {/* Video URL Analyzer Input */}
                <section className="single-input-box card stack animated-card">
                  <h4>📂 YouTube Video Analyzer</h4>
                  <p className="helper-text">Enter lecture link to measure matches against topics.</p>
                  
                  <div className="form-group">
                    <label htmlFor="video-url">YouTube Link</label>
                    <input 
                      id="video-url"
                      value={videoUrl}
                      onChange={(e) => setVideoUrl(e.target.value)}
                      placeholder="https://www.youtube.com/watch?v=..."
                    />
                  </div>
                  <button 
                    type="button" 
                    className="button-link" 
                    disabled={isAnalyzing || topics.length === 0} 
                    onClick={() => handleAnalyzeVideo()}
                  >
                    {isAnalyzing ? 'Analyzing Lecture...' : topics.length === 0 ? 'Upload Syllabus First' : 'Analyze Lecture'}
                  </button>

                  <div className="section-divider" />
                  
                  {/* Analysis History */}
                  <div className="history-list-section">
                    <h5>📂 Analysis History</h5>
                    {analysisHistory.length === 0 ? (
                      <p className="helper-text">No previous lecture analyses found.</p>
                    ) : (
                      <div className="history-scroll-panel">
                        {analysisHistory.map((hist) => (
                          <div 
                            key={hist.id} 
                            className={`history-item-row ${videoUrl === hist.video_url ? 'active' : ''}`}
                            onClick={() => handleReloadHistory(hist.video_url)}
                          >
                            <span className="history-title">📺 {hist.title}</span>
                            <div className="history-meta">
                              <span className="badge">{hist.coverage_percentage}% Matches</span>
                              <button 
                                type="button" 
                                className="history-delete-btn" 
                                onClick={(e) => handleDeleteHistory(hist.id, e)}
                              >
                                🗑️
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </section>
              </div>

              {/* Analysis Results Display */}
              {analysis.matched.length > 0 && (
                <section className="analysis-results-box card animated-card">
                  <div className="results-header-grid">
                    <div>
                      <h3>Results Overview</h3>
                      <p className="helper-text">Lecture Analysis: <strong>{analysis.title}</strong></p>
                    </div>
                    <div className="circular-progress-badge">
                      <strong className="coverage-percent">{analysis.coverage}%</strong>
                      <span className="coverage-label">Coverage</span>
                    </div>
                  </div>

                  <div className="analysis-info-row grid-2">
                    <div className="stat-card card">
                      <strong>Difficulty level</strong>
                      <span>📊 {analysis.difficulty}</span>
                    </div>
                    <div className="stat-card card">
                      <strong>Estimated learning duration</strong>
                      <span>⏱️ {analysis.estimatedTime}</span>
                    </div>
                  </div>

                  <div className="grid-2">
                    <div className="topics-matched-column card">
                      <h4 className="success-text">✓ Matched Concepts</h4>
                      <ul className="clean-list">
                        {analysis.matched.map((t, idx) => (
                          <li key={idx}>🟢 {t}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="topics-missing-column card">
                      <h4 className="warning-text">⚠ Missing Concepts</h4>
                      <ul className="clean-list">
                        {analysis.missing.length === 0 ? (
                          <li>No missing topics! Full coverage complete.</li>
                        ) : (
                          analysis.missing.map((t, idx) => (
                            <li key={idx}>🔴 {t}</li>
                          ))
                        )}
                      </ul>
                    </div>
                  </div>

                  <div className="next-recom-box card">
                    <h4>🎬 Recommended Next Steps</h4>
                    <p className="helper-text">To cover missing or revision syllabus topics, AI recommends these targeted YouTube video tutorials:</p>
                    <ul className="recommended-links-list">
                      {analysis.recommendations && analysis.recommendations.length > 0 ? (
                        analysis.recommendations.map((rec, idx) => {
                          let title = '';
                          let url = '';

                          if (typeof rec === 'object' && rec !== null) {
                            title = rec.title || rec.topic || rec.text || `Targeted Video Tutorial #${idx + 1}`;
                            url = rec.url || `https://www.youtube.com/results?search_query=${encodeURIComponent(title + ' tutorial')}`;
                          } else if (typeof rec === 'string') {
                            title = rec;
                            const match = rec.match(/["']([^"']+)["']/);
                            const searchQuery = match ? match[1] : rec.replace(/^🔗\s*/, '');
                            url = `https://www.youtube.com/results?search_query=${encodeURIComponent(searchQuery + ' tutorial')}`;
                          }

                          return (
                            <li key={idx} className="recommend-li-item">
                              <a
                                href={url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="youtube-recommend-link"
                                title={`Open YouTube video tutorial for ${title}`}
                              >
                                <div className="rec-link-content">
                                  <span className="rec-bullet">▶</span>
                                  <strong className="rec-title">{title}</strong>
                                </div>
                                <span className="youtube-badge">Watch on YouTube ↗</span>
                              </a>
                            </li>
                          );
                        })
                      ) : (
                        <li className="recommend-li-item">
                          <span>All syllabus topics matched! Take an interactive revision quiz to test retention.</span>
                        </li>
                      )}
                    </ul>
                  </div>

                  <div className="study-guides-grid grid-2">
                    <div className="study-notes-card card stack">
                      <div className="study-notes-header">
                        <h4>📚 Study Notes</h4>
                        {analysis.notes && analysis.notes.length > 0 && (
                          <button
                            type="button"
                            className="button-link secondary sm-btn download-notes-pdf-btn"
                            onClick={handleDownloadNotesPDF}
                            title="Download Study Notes formatted as PDF"
                          >
                            📄 Download PDF
                          </button>
                        )}
                      </div>
                      <div className="study-notes-scroll">
                        {analysis.notes && analysis.notes.length > 0 ? (
                          analysis.notes.map((n, idx) => {
                            const topicTitle = typeof n === 'object' && n !== null ? (n.topic || n.title || `Chapter ${idx + 1}`) : `Study Note #${idx + 1}`;
                            const noteBody = typeof n === 'object' && n !== null ? (n.content || n.body || n.note || JSON.stringify(n)) : n;
                            return (
                              <div key={idx} className="note-segment card">
                                <h5>{topicTitle}</h5>
                                <pre className="notes-pre-text">{noteBody}</pre>
                              </div>
                            );
                          })
                        ) : (
                          <p className="helper-text">No notes available yet. Upload a syllabus and click Analyze Lecture to generate AI study notes.</p>
                        )}
                      </div>
                    </div>

                    <div className="flashcards-card card stack">
                      <h4>⚡ Flashcards</h4>
                      <div className="flashcards-scroll">
                        {analysis.flashcards && analysis.flashcards.length > 0 ? (
                          analysis.flashcards.map((f, idx) => {
                            const questionText = typeof f === 'object' && f !== null ? (f.question || f.front || f.q || `Question ${idx + 1}`) : `Flashcard #${idx + 1}`;
                            const answerText = typeof f === 'object' && f !== null ? (f.answer || f.back || f.a || '') : f;
                            return (
                              <div key={f.id || idx} className="flashcard-item card">
                                <span className="card-q"><strong>Q:</strong> {questionText}</span>
                                <span className="card-a"><strong>A:</strong> {answerText}</span>
                              </div>
                            );
                          })
                        ) : (
                          <p className="helper-text">No flashcards available yet. Upload a syllabus and click Analyze Lecture to generate flashcards.</p>
                        )}
                      </div>
                    </div>
                  </div>
                </section>
              )}
            </div>
          )}

          {/* TAB 2: QUIZ VIEW */}
          {activeTab === 'quiz' && (
            <QuizContainer
              onAddXP={addXP}
              analysisData={{
                topics,
                matched: analysis.matched,
                missing: analysis.missing,
                summaries: analysis.summaries,
                notes: analysis.notes,
                flashcards: analysis.flashcards,
                difficulty: analysis.difficulty,
                videoUrl,
              }}
              authEmail={authEmail}
              onReplayVideo={() => {
                setActiveTab('analyze');
              }}
            />
          )}

          {/* TAB 3: CHATBOT VIEW */}
          {activeTab === 'chatbot' && (
            <ChatbotContainer
              analysisData={{
                topics,
                matched: analysis.matched,
                missing: analysis.missing,
                summaries: analysis.summaries,
                notes: analysis.notes,
                flashcards: analysis.flashcards,
                difficulty: analysis.difficulty,
                videoUrl,
              }}
              quizResult={null}
              authEmail={authEmail}
              onReplayVideo={() => {
                setActiveTab('analyze');
              }}
            />
          )}

          {/* TAB 4: PROGRESS VIEW */}
          {activeTab === 'progress' && (
            <div className="progress-tab-shell stack">
              <div className="dashboard-top-layout">
                {/* Gamification Statistics */}
                <section className="card stack animated-card">
                  <h4>📈 Study Progress & Gamification</h4>
                  <div className="gamification-details grid-2">
                    <div className="metric-box card text-center">
                      <span className="metric-label">Learning Streak</span>
                      <strong className="metric-val">🔥 {gamification.streak} Days</strong>
                    </div>
                    <div className="metric-box card text-center">
                      <span className="metric-label">Total Earned XP</span>
                      <strong className="metric-val">⭐ {userProfile?.xp ?? 0} XP</strong>
                    </div>
                  </div>

                  {/* Badge list */}
                  <div className="achievements-section">
                    <h5>🎖️ Unlocked Achievements</h5>
                    <div className="badges-flex-list">
                      {(userProfile?.badges && userProfile.badges.length > 0 ? userProfile.badges : gamification.badges).map((badge) => (
                        <div key={badge} className="achievement-badge card" title="Earned achievement badge">
                          <span className="badge-medal">🏅</span>
                          <span className="badge-name-text">{badge}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </section>

                {/* Certificates Section */}
                <section className="card stack animated-card">
                  <h4>📜 Course Completion Certificates</h4>
                  <p className="helper-text">Claim validation certificates once you match syllabus criteria.</p>

                  <div className="certificate-actions text-center card">
                    <strong>Current Syllabus: {syllabusTitle}</strong>
                    <button 
                      type="button" 
                      className="button-link claim-cert-btn" 
                      disabled={isClaimingCert || topics.length === 0} 
                      onClick={handleClaimCertificate}
                    >
                      {isClaimingCert ? 'Claiming Certificate...' : 'Claim Digital Certificate'}
                    </button>
                  </div>

                  <div className="certificates-claimed-list">
                    <h5>Claimed Certificates</h5>
                    {userCertificates.length === 0 ? (
                      <p className="helper-text text-center">No certificates claimed yet. Study syllabus topics to claim completion validation.</p>
                    ) : (
                      <div className="cert-list-scroll">
                        {userCertificates.map((cert, idx) => (
                          <div key={idx} className="claimed-cert-item card">
                            <span className="cert-ribbon">📜</span>
                            <div className="cert-meta">
                              <strong>{cert.course_title}</strong>
                              <small>ID: {cert.certificate_id} • Issued: {cert.issued_at}</small>
                            </div>
                            <button 
                              type="button" 
                              className="button-link secondary sm-btn"
                              onClick={() => setActiveCertModal(cert)}
                            >
                              View Digital Cert 📜
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </section>
              </div>

              {/* Roadmaps & Mind Maps Section */}
              <div className="visualization-section grid-2">
                <MindMap topics={topics} email={authEmail} />
                <Roadmap missingTopics={analysis.missing} email={authEmail} />
              </div>
            </div>
          )}

        </main>
      </div>

      {/* Official Certificate Preview Modal */}
      {activeCertModal && (
        <div className="certificate-modal-overlay animated-card">
          <div className="certificate-modal-card card stack text-center">
            <button type="button" className="close-cert-modal-btn" onClick={() => setActiveCertModal(null)}>✕</button>
            
            <div className="cert-frame-display">
              <span className="cert-top-crest">🎓</span>
              <p className="cert-eyebrow">OFFICIAL CERTIFICATE OF COMPLETION</p>
              <h2 className="cert-title">LearnVerse AI Learning Studio</h2>
              
              <p className="cert-recipient-label">This certificate is proudly awarded to</p>
              <h1 className="cert-recipient-name">{userProfile?.name || authEmail.split('@')[0] || 'Learner'}</h1>
              
              <p className="cert-reason">for successfully mastering all syllabus topics and completing validation requirements for</p>
              <h3 className="cert-course-title">{activeCertModal.course_title}</h3>
              
              <div className="cert-details-footer grid-2">
                <div className="text-left">
                  <small>Certificate ID</small>
                  <strong>{activeCertModal.certificate_id}</strong>
                </div>
                <div className="text-right">
                  <small>Issued Date</small>
                  <strong>{activeCertModal.issued_at}</strong>
                </div>
              </div>
            </div>

            <div className="cert-modal-actions-row">
              <button type="button" className="button-link" onClick={() => handlePrintCertificate(activeCertModal)}>
                📄 Print / Save PDF Certificate
              </button>
              <button
                type="button"
                className="button-link secondary"
                onClick={() => {
                  navigator.clipboard.writeText(`https://learnverse.app/verify?id=${activeCertModal.certificate_id}`);
                  alert('Certificate verification link copied!');
                }}
              >
                🔗 Copy Verification Link
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
