const AUTH_STORAGE_KEY = 'learnverse_local_users';

const getBackendBaseUrl = () => {
  if (typeof window === 'undefined') {
    return '';
  }

  const configured = window.__BACKEND_URL__;
  if (configured) {
    return configured;
  }

  const currentPort = window.location.port;

  if (currentPort === '3000' || currentPort === '8000' || currentPort === '4173') {
    return '';
  }

  return 'http://127.0.0.1:8000';
};

const readStoredUsers = () => {
  if (typeof window === 'undefined') {
    return [];
  }

  try {
    const rawValue = window.localStorage.getItem(AUTH_STORAGE_KEY);
    if (!rawValue) {
      return [];
    }

    const parsed = JSON.parse(rawValue);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const writeStoredUsers = (users) => {
  if (typeof window === 'undefined') {
    return;
  }

  window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(users));
};

const normalizeEmail = (email) => email?.trim().toLowerCase() || '';

const buildUserView = (user) => {
  let storedXP = user.xp || 150;
  if (typeof window !== 'undefined' && user.email) {
    const customXP = window.localStorage.getItem(`learnverse_user_xp_${user.email}`);
    if (customXP) storedXP = parseInt(customXP, 10);
  }
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    tier: user.tier || 'Basic',
    xp: storedXP,
  };
};

const parsePayload = (body) => {
  if (!body) {
    return null;
  }

  if (typeof body === 'string') {
    try {
      return JSON.parse(body);
    } catch {
      return null;
    }
  }

  return body;
};

export async function apiRequest(path, options = {}) {
  const baseUrl = getBackendBaseUrl();
  const url = `${baseUrl}${path}`;

  const isFormData = options.body instanceof FormData;
  const headers = isFormData
    ? { ...(options.headers || {}) }
    : { 'Content-Type': 'application/json', ...(options.headers || {}) };

  try {
    const response = await fetch(url, {
      ...options,
      headers,
    });

    const contentType = response.headers.get('content-type') || '';
    const data = contentType.includes('application/json') ? await response.json() : await response.text();

    if (!response.ok) {
      const errorMessage = typeof data === 'object' && data !== null ? data.detail || data.message || 'Request failed' : data;
      const apiErr = new Error(errorMessage);
      apiErr.isServerError = true;
      throw apiErr;
    }

    return data;
  } catch (error) {
    if (error.isServerError) {
      throw error;
    }
    const payload = parsePayload(options.body);

    if (path === '/api/auth/signup' && options.method === 'POST') {
      const email = normalizeEmail(payload?.email);
      if (!payload?.name?.trim() || !email || !payload?.password?.trim()) {
        throw new Error('Name, email, and password are required');
      }

      const users = readStoredUsers();
      if (users.some((entry) => entry.email === email)) {
        throw new Error('Email already registered');
      }

      const newUser = {
        id: Date.now(),
        name: payload.name.trim(),
        email,
        password: payload.password,
        role: payload.role || 'Student',
        tier: 'Basic',
        xp: 120,
      };

      users.push(newUser);
      writeStoredUsers(users);
      return { message: 'Account created successfully', user: buildUserView(newUser) };
    }

    if (path === '/api/auth/login' && options.method === 'POST') {
      const email = normalizeEmail(payload?.email);
      const password = payload?.password || '';
      const users = readStoredUsers();
      const storedUser = users.find((entry) => entry.email === email && entry.password === password);

      if (!storedUser) {
        throw new Error('Invalid email or password');
      }

      return { message: 'Login successful', user: buildUserView(storedUser) };
    }

    if (path === '/api/auth/google' && options.method === 'POST') {
      const email = normalizeEmail(payload?.email);
      const name = payload?.name || email.split('@')[0] || 'Learner';
      const users = readStoredUsers();
      let storedUser = users.find((entry) => entry.email === email);

      if (!storedUser) {
        storedUser = {
          id: Date.now(),
          name,
          email,
          password: 'google_oauth_user',
          role: 'Student',
          tier: 'Basic',
          xp: 150,
        };
        users.push(storedUser);
        writeStoredUsers(users);
      }

      return { message: 'Google authentication successful', user: buildUserView(storedUser) };
    }

    if (path.startsWith('/api/profile') && (options.method === 'GET' || !options.method)) {
      const email = normalizeEmail(new URL(path, 'http://local').searchParams.get('email'));
      const users = readStoredUsers();
      const storedUser = users.find((entry) => entry.email === email);

      return {
        user: storedUser
          ? buildUserView(storedUser)
          : {
              name: typeof window !== 'undefined' ? window.localStorage.getItem('authName') || 'Learner' : 'Learner',
              email: email || 'learner@school.edu',
              role: typeof window !== 'undefined' ? window.localStorage.getItem('authRole') || 'Student' : 'Student',
              tier: typeof window !== 'undefined' ? window.localStorage.getItem('authTier') || 'Basic' : 'Basic',
              xp: 150,
              badges: ['Consistency', 'Focused learner'],
            },
      };
    }

    if (path === '/api/syllabus/upload' && options.method === 'POST') {
      let title = 'My Syllabus';
      let topics = [];

      if (options.body instanceof FormData) {
        title = options.body.get('title') || 'My Syllabus';
        const rawText = options.body.get('text') || '';
        if (typeof rawText === 'string' && rawText.trim()) {
          topics = rawText
            .split('\n')
            .map((line) => line.replace(/^(?:(?:\d+\.?)+|[\*\-\•\-\–\—\+]+)\s*/, '').trim())
            .filter((line) => line.length > 0 && line.length < 80);
        }
      }

      if (!topics.length) {
        topics = [
          'Introduction & Basics',
          'Core Architecture',
          'Data Flow & State Management',
          'API Integration & Fetching',
          'Testing & Deployment Strategies',
        ];
      }

      return { title, topics };
    }

    if (path === '/api/analyze_video' && options.method === 'POST') {
      const topics = payload?.topics || [
        'Introduction & Basics',
        'Core Architecture',
        'Data Flow & State Management',
        'API Integration & Fetching',
        'Testing & Deployment Strategies',
      ];
      const matched = topics.slice(0, Math.max(1, Math.ceil(topics.length * 0.6)));
      const missing = topics.filter((t) => !matched.includes(t));
      const dynamicRecommendations = missing.length > 0
        ? missing.map((m) => ({
            topic: m,
            title: `Master ${m}: Complete Lecture Tutorial & Breakdown`,
            url: `https://www.youtube.com/results?search_query=${encodeURIComponent(m + ' tutorial')}`
          }))
        : matched.slice(0, 3).map((m) => ({
            topic: m,
            title: `Advanced Revision & Exercises: ${m}`,
            url: `https://www.youtube.com/results?search_query=${encodeURIComponent(m + ' advanced tutorial')}`
          }));

      const dynamicNotes = matched.map((topic, i) => ({
        id: i + 1,
        topic: `Chapter ${i + 1}: ${topic}`,
        content: `• Key Focus: Master core principles of ${topic}.\n• Best Practices: Implement modular patterns, verify edge cases, and maintain clean state flow.\n• Practical Implementation:\n  // ${topic} Workflow Example\n  function verify${topic.replace(/[^a-zA-Z0-9]/g, '')}() {\n    console.log("Mastered concept: ${topic}");\n    return true;\n  }`
      }));

      const dynamicFlashcards = matched.map((topic, i) => ({
        id: i + 1,
        question: `What is the core definition and role of ${topic}?`,
        answer: `${topic} provides a structured pattern to decouple application logic, making modular development and scaling predictable.`,
        front: `What is the core definition and role of ${topic}?`,
        back: `${topic} provides a structured pattern to decouple application logic, making modular development and scaling predictable.`
      }));

      return {
        coverage: Math.round((matched.length / (topics.length || 1)) * 100) || 75,
        matched: matched.length ? matched : ['Introduction & Basics'],
        missing: missing,
        recommendations: dynamicRecommendations,
        progress: [40, 60, 75, Math.round((matched.length / (topics.length || 1)) * 100)],
        quiz: matched.slice(0, 4).map((topic, idx) => ({
          question: `Regarding ${topic}, which of the following represents industry best practices?`,
          options: [
            `Utilize clean, modular architecture for ${topic}`,
            `Bypass all validation for ${topic}`,
            `Ignore error handling completely`,
            `Disable automated tests`
          ],
          answer: 0,
          explanation: `Clean modular architecture ensures ${topic} remains maintainable and testable.`
        })),
        summaries: matched.map((t) => ({
          topic: t,
          summary: `Captured core lecture insights and practical workflow patterns for ${t}.`
        })),
        notes: dynamicNotes,
        flashcards: dynamicFlashcards,
        difficulty: topics.length > 6 ? 'Advanced' : topics.length > 3 ? 'Intermediate' : 'Beginner',
        estimated_time: `${Math.max(15, topics.length * 8)} mins`,
      };
    }

    if (path === '/api/chat' && options.method === 'POST') {
      const message = (payload?.message || '').toLowerCase();
      const context = payload?.context || {};
      const topics = context.topics || ['Core Concepts'];
      const quizResult = context.quizResult;

      let reply = '';
      if (message.includes('weak') || message.includes('quiz') || message.includes('score')) {
        if (quizResult && quizResult.weakTopics && quizResult.weakTopics.length > 0) {
          const scorePct = quizResult.percentage || 0;
          const weakList = quizResult.weakTopics.join(', ');
          const strongList = (quizResult.strongTopics || []).join(', ') || 'N/A';
          reply = `📊 **Quiz Accuracy & Weak Area Insights:**\n\n- **Recent Quiz Score:** ${scorePct}%\n- **Weak Topics:** ${weakList}\n- **Strong Topics:** ${strongList}\n\n💡 **AI Tutor Advice:** Review Study Notes for **${quizResult.weakTopics[0]}** then run a **Weak Topic Focus Quiz**!`;
        } else {
          reply = `📊 **Quiz Context:**\n\nYou haven't taken a quiz yet for this session or earned 100%! Test your knowledge in the **Quiz Section** generated from **${topics.join(', ')}**.`;
        }
      } else if (message.includes('timestamp') || message.includes('video') || message.includes('where')) {
        const top1 = topics[0] || 'Fundamentals';
        const top2 = topics[1] || 'Advanced Module';
        reply = `🎥 **Lecture Video Key Timestamps:**\n\n- **02:15** — Introduction to ${top1}\n- **05:40** — Core Architecture & State Flow\n- **09:20** — Hands-on Code Breakdown\n- **14:05** — ${top2} Deep Dive\n\nClick any timestamp in your Answer Review tab to jump directly to that point in the lecture video!`;
      } else if (message.includes('summar') || message.includes('exam') || message.includes('key point')) {
        const summaryText = topics.map((t, idx) => `**${idx + 1}. ${t}:** Essential chapter milestone emphasizing decoupled, modular patterns and immutable state updates.`).join('\n\n');
        reply = `🎓 **Lecture Executive Summary:**\n\n${summaryText}\n\n💡 **Exam Prep:** Practice flashcards and timed quizzes to verify topic retention!`;
      } else if (message.includes('practice') || message.includes('question') || message.includes('test me')) {
        const top1 = topics[0] || 'Core Concepts';
        const top2 = topics[1] || top1 || 'Syllabus Module';
        reply = `⚡ **3 Quick Practice Questions on "${top1}":**\n\n1. **Q1:** What is the primary benefit of ${top1} in software architecture?\n   - *A)* Modular architecture, decoupling, and high maintainability\n   - *B)* Disabling error validation and logging\n   - *C)* Muting video playback\n\n2. **Q2:** True or False: State updates for ${top2} should be handled immutably to prevent side effects.\n   - *Answer:* True\n\n3. **Q3:** Fill in the blank: Implementing ${top1} effectively improves long-term concept __________ (retention).\n   - *Answer:* retention\n\nWant to launch a full interactive quiz? Go to the **Quiz Section** in the navbar!`;
      } else {
        const top1 = topics[0] || 'Core Concepts';
        reply = `📘 **AI Assistant Lecture Analysis for "${top1}":**\n\n- **Core Definition:** ${top1} establishes structured workflows for decoupled application logic.\n- **Best Practices:** Utilize clean helper functions, verify edge cases, and keep state immutable.\n- **Reference:** Re-read Study Note Chapter 1 or check video around **03:45**.\n\nHow else can I assist your study session?`;
      }

      return {
        reply,
        timestamp: new Date().toISOString(),
      };
    }

    if (path === '/api/generate_roadmap' && options.method === 'POST') {
      return {
        roadmap: [
          {
            phase: 'Phase 1',
            title: 'Review Core Fundamentals',
            duration: '2 days',
            steps: [
              'Read documentation and review lecture timestamp notes.',
              'Practice basic code and concept exercises.',
              'Complete quick progress check quizzes.',
            ],
          },
          {
            phase: 'Phase 2',
            title: 'Master Missing Topics',
            duration: '3 days',
            steps: [
              'Study targeted guides for missing concepts.',
              'Build small hands-on examples to test understanding.',
              'Verify mastery in the interactive quiz player.',
            ],
          },
        ],
      };
    }

    if (path === '/api/generate_quiz' && options.method === 'POST') {
      return {
        quiz: [
          {
            question: 'Which strategy best reinforces unverified syllabus topics?',
            options: ['Targeted review & active recall', 'Skipping missing sections', 'Rereading titles only', 'Avoiding practice'],
            answer: 0,
            explanation: 'Active recall and targeted practice directly address learning gaps.',
          },
          {
            question: 'What is the role of milestone badges in learning platforms?',
            options: ['Encouraging consistency & motivation', 'Blocking navigation', 'Deleting user notes', 'Limiting course access'],
            answer: 0,
            explanation: 'Milestone rewards keep learners engaged.',
          },
        ],
      };
    }

    if (path === '/api/chat' && options.method === 'POST') {
      return {
        reply: `Great question about "${payload?.message || 'the lecture'}". Review your syllabus topics and test your knowledge using the quiz tab for optimal retention.`,
      };
    }

    if (path.startsWith('/api/history') && options.method === 'DELETE') {
      return { message: 'History deleted' };
    }

    if (path.startsWith('/api/history')) {
      return { history: [] };
    }

    if (path.startsWith('/api/certificates') && path.includes('/claim')) {
      const email = normalizeEmail(payload?.email || '');
      const courseTitle = payload?.course_title || 'Analyzed Syllabus';
      const certId = `LV-CERT-${Date.now().toString(36).toUpperCase()}`;
      const issuedAt = new Date().toISOString().split('T')[0];

      const newCert = {
        course_title: courseTitle,
        certificate_id: certId,
        issued_at: issuedAt,
      };

      try {
        if (typeof window !== 'undefined') {
          const key = `learnverse_user_certs_${email}`;
          const existing = JSON.parse(window.localStorage.getItem(key) || '[]');
          const updated = [newCert, ...existing.filter((c) => c.course_title !== courseTitle)];
          window.localStorage.setItem(key, JSON.stringify(updated));
        }
      } catch (e) {}

      return {
        message: 'Certificate issued!',
        certificate_id: certId,
        course_title: courseTitle,
        issued_at: issuedAt,
      };
    }

    if (path.startsWith('/api/certificates')) {
      let certs = [];
      try {
        if (typeof window !== 'undefined') {
          const email = normalizeEmail(new URL(path, 'http://local').searchParams.get('email') || '');
          const key = `learnverse_user_certs_${email}`;
          certs = JSON.parse(window.localStorage.getItem(key) || '[]');
        }
      } catch (e) {}
      return { certificates: certs };
    }

    if (path === '/api/premium/subscribe' && options.method === 'POST') {
      return { transaction_id: payload?.transaction_id || `LV-PAY-${Date.now()}` };
    }

    if (path === '/api/progress') {
      return { progress: [65, 72, 81, 88] };
    }

    if (path === '/api/gamification') {
      return { badges: ['Consistency', 'Focused learner'], streak: 6, leaderboard: [{ name: 'Ava', score: 91 }] };
    }

    if (path === '/api/teacher_dashboard') {
      return { class_completion_rate: 84, most_improved_topic: 'API integration' };
    }

    if (path === '/api/summaries') {
      return { summaries: [{ topic: 'React fundamentals', summary: 'Use component composition and props effectively.' }] };
    }

    if (path === '/api/notes') {
      return { notes: [] };
    }

    if (path === '/api/profile' && options.method === 'PUT') {
      const email = normalizeEmail(payload?.email);
      const users = readStoredUsers();
      const storedUser = users.find((entry) => entry.email === email);

      if (storedUser) {
        if (payload?.name?.trim()) {
          storedUser.name = payload.name.trim();
        }
        if (payload?.role?.trim()) {
          storedUser.role = payload.role.trim();
        }
        if (payload?.password?.trim()) {
          storedUser.password = payload.password;
        }
        writeStoredUsers(users);
        return { message: 'Profile updated successfully', user: buildUserView(storedUser) };
      }

      return {
        message: 'Profile updated successfully',
        user: {
          name: payload?.name || 'Learner',
          email: email || 'learner@school.edu',
          role: payload?.role || 'Student',
        },
      };
    }

    throw error;
  }
}
