/**
 * Quiz Question Generator Engine
 * Strictly generates dynamic questions from analyzed lecture data (topics, transcript, summaries, notes, flashcards).
 */

export function generateQuizFromAnalysis(analysisData, settings = {}) {
  const {
    topics = [],
    matched = [],
    missing = [],
    summaries = [],
    notes = [],
    flashcards = [],
    difficulty = 'Intermediate',
    videoUrl = '',
  } = analysisData || {};

  const allTopics = topics.length > 0 ? topics : (matched.concat(missing).length > 0 ? matched.concat(missing) : ['Core Fundamentals']);
  const {
    mode = 'mixed',
    count = 10,
    selectedDifficulty = 'mixed',
    selectedTopic = 'all',
    questionTypeFilter = 'mixed',
    weakTopicsList = [],
  } = settings;

  // Filter topics based on mode
  let targetTopics = [...allTopics];
  if (mode === 'topic_wise' && selectedTopic !== 'all') {
    targetTopics = [selectedTopic];
  } else if (mode === 'weak_topic' && weakTopicsList.length > 0) {
    targetTopics = allTopics.filter((t) => weakTopicsList.includes(t));
    if (targetTopics.length === 0) targetTopics = [...allTopics];
  }

  const rawQuestions = [];
  let questionIdCounter = 1;

  // 1. Generate Multiple Choice Questions (MCQs) from topics & summaries
  targetTopics.forEach((topic, idx) => {
    const summaryObj = summaries.find((s) => s.topic === topic) || summaries[idx % (summaries.length || 1)] || {};
    const noteText = notes[idx % (notes.length || 1)] || `Focus on mastering key concepts of ${topic}.`;

    // MCQ 1: Conceptual definition
    rawQuestions.push({
      id: `q_${questionIdCounter++}`,
      type: 'mcq',
      question: `What is the primary objective of understanding "${topic}" in this lecture?`,
      options: [
        `Analyzing ${topic} to establish core principles and practical workflows.`,
        `Skipping ${topic} entirely during lecture review.`,
        `Replacing ${topic} with unrelated generic placeholders.`,
        `Disabling progress metrics for ${topic}.`,
      ],
      correctAnswer: 0,
      explanation: summaryObj.summary || noteText || `Understanding ${topic} helps build structured comprehension of lecture material.`,
      difficulty: idx % 3 === 0 ? 'Hard' : idx % 2 === 0 ? 'Medium' : 'Easy',
      topic: topic,
      estimatedTime: '30s',
      timestamp: `${Math.floor((idx + 1) * 3 + 2)}:15`,
    });

    // MCQ 2: Application / Scenario
    rawQuestions.push({
      id: `q_${questionIdCounter++}`,
      type: 'mcq',
      question: `In a real-world project application involving ${topic}, which strategy is recommended?`,
      options: [
        `Ignoring edge cases and bypassing verification steps.`,
        `Applying systematic testing and verifying ${topic} against syllabus parameters.`,
        `Relying purely on trial and error without structured notes.`,
        `Deleting ${topic} configuration settings.`,
      ],
      correctAnswer: 1,
      explanation: `Systematic verification ensures optimal execution and alignment with syllabus requirements.`,
      difficulty: idx % 2 === 0 ? 'Medium' : 'Hard',
      topic: topic,
      estimatedTime: '45s',
      timestamp: `${Math.floor((idx + 1) * 4 + 1)}:40`,
    });
  });

  // 2. Generate Multi-Correct Questions
  targetTopics.forEach((topic, idx) => {
    rawQuestions.push({
      id: `q_${questionIdCounter++}`,
      type: 'multi_correct',
      question: `Which of the following statements regarding "${topic}" are TRUE? (Select all that apply)`,
      options: [
        `It forms an integral component of the analyzed lecture syllabus.`,
        `Mastering ${topic} reinforces long-term concept retention.`,
        `It has no connection to the lecture video content.`,
        `It is tracked in your personal learning progress analytics.`,
      ],
      correctAnswer: [0, 1, 3], // Multiple indices
      explanation: `${topic} is an integral, tracked syllabus topic that builds retention when reviewed systematically.`,
      difficulty: 'Hard',
      topic: topic,
      estimatedTime: '60s',
      timestamp: `${Math.floor((idx + 1) * 2 + 5)}:10`,
    });
  });

  // 3. Generate True / False Questions
  targetTopics.forEach((topic, idx) => {
    rawQuestions.push({
      id: `q_${questionIdCounter++}`,
      type: 'true_false',
      question: `True or False: The lecture emphasizes that "${topic}" is a critical learning concept.`,
      options: ['True', 'False'],
      correctAnswer: 'True',
      explanation: `True. The lecture analysis identified "${topic}" as a key milestone in the chapter structure.`,
      difficulty: 'Easy',
      topic: topic,
      estimatedTime: '15s',
      timestamp: `${Math.floor((idx + 1) * 3 + 1)}:05`,
    });
  });

  // 4. Generate Fill in the Blank Questions
  targetTopics.forEach((topic, idx) => {
    const flashcard = flashcards[idx % (flashcards.length || 1)] || {};
    const keyTerm = flashcard.front || topic;
    rawQuestions.push({
      id: `q_${questionIdCounter++}`,
      type: 'fill_blank',
      question: `Fill in the blank: The main concept covered under chapter ${idx + 1} is __________.`,
      correctAnswer: keyTerm,
      options: [keyTerm, 'Random Data', 'Arbitrary Code', 'Legacy Syntax'],
      explanation: `The correct term is "${keyTerm}" as identified in lecture flashcards and summaries.`,
      difficulty: 'Medium',
      topic: topic,
      estimatedTime: '30s',
      timestamp: `${Math.floor((idx + 1) * 5)}:25`,
    });
  });

  // 5. Generate Match the Following Questions
  if (targetTopics.length >= 3) {
    const pairs = targetTopics.slice(0, 4).map((t, index) => ({
      left: `Concept ${index + 1}: ${t}`,
      right: `Syllabus Module ${index + 1}`,
    }));
    rawQuestions.push({
      id: `q_${questionIdCounter++}`,
      type: 'match_following',
      question: 'Match each extracted topic with its corresponding syllabus module:',
      pairs: pairs,
      correctAnswer: pairs.reduce((acc, p, i) => ({ ...acc, [i]: i }), {}),
      explanation: 'Each concept directly aligns with its designated syllabus module extracted from lecture analysis.',
      difficulty: 'Hard',
      topic: targetTopics[0],
      estimatedTime: '90s',
      timestamp: '08:15',
    });
  }

  // 6. Generate Sequence Ordering Questions
  if (targetTopics.length >= 3) {
    const steps = [
      `Review lecture transcript for ${targetTopics[0]}`,
      `Identify key terms in ${targetTopics[1] || targetTopics[0]}`,
      `Practice interactive exercises on ${targetTopics[2] || targetTopics[0]}`,
      `Verify concept mastery in analytics dashboard`,
    ];
    rawQuestions.push({
      id: `q_${questionIdCounter++}`,
      type: 'sequence_order',
      question: 'Arrange the following learning steps in the correct logical sequence:',
      items: steps,
      correctAnswer: [0, 1, 2, 3],
      explanation: 'Logical learning progresses from transcript review to term identification, practice, and final verification.',
      difficulty: 'Medium',
      topic: targetTopics[0],
      estimatedTime: '60s',
      timestamp: '12:30',
    });
  }

  // Filter by Difficulty
  let filtered = rawQuestions;
  if (selectedDifficulty !== 'mixed') {
    filtered = filtered.filter((q) => q.difficulty.toLowerCase() === selectedDifficulty.toLowerCase());
    if (filtered.length === 0) filtered = rawQuestions;
  }

  // Filter by Question Type
  if (questionTypeFilter === 'mcq_only') {
    filtered = filtered.filter((q) => q.type === 'mcq' || q.type === 'true_false');
    if (filtered.length === 0) filtered = rawQuestions;
  } else if (questionTypeFilter === 'theory') {
    filtered = filtered.filter((q) => q.type === 'fill_blank' || q.type === 'multi_correct' || q.type === 'match_following');
    if (filtered.length === 0) filtered = rawQuestions;
  }

  // Shuffle and Slice by requested count
  const shuffled = [...filtered].sort(() => Math.random() - 0.5);
  const targetCount = count === 'all' ? shuffled.length : parseInt(count, 10) || 10;
  
  return shuffled.slice(0, Math.min(shuffled.length, targetCount));
}
