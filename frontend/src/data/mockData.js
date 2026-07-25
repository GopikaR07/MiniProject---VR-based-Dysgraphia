// ============================================================
// Mock Data Store — Demo purposes only, no backend auth needed
// ============================================================

export const MOCK_USERS = [
  {
    id: 'u1',
    name: 'Priya Sharma',
    email: 'parent@demo.com',
    password: 'demo123',
    role: 'parent',
    avatar: 'https://ui-avatars.com/api/?name=Priya+Sharma&background=6366f1&color=fff&size=128',
  },
  {
    id: 'u2',
    name: 'Dr. Ananya Rao',
    email: 'therapist@demo.com',
    password: 'demo123',
    role: 'therapist',
    avatar: 'https://ui-avatars.com/api/?name=Ananya+Rao&background=ec4899&color=fff&size=128',
  },
  {
    id: 'u3',
    name: 'Admin User',
    email: 'admin@demo.com',
    password: 'demo123',
    role: 'admin',
    avatar: 'https://ui-avatars.com/api/?name=Admin+User&background=10b981&color=fff&size=128',
  },
];

// Mock children profiles (linked to parent u1)
export const MOCK_CHILDREN_META = {
  // keyed by backend child id (string) — filled in at runtime when API returns children
  // These are the extended profile fields that the backend doesn't store
};

export const DEFAULT_CHILD_META = (name, id) => ({
  id,
  age: 8,
  gender: 'Male',
  dominantHand: 'Right',
  therapyGoals: 'Improve letter formation, reduce pen lifts, increase smoothness',
  photo: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=818cf8&color=fff&size=128&rounded=true`,
  lastSession: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
  streak: 3,
  weeklyGoal: 5,
  weeklyCompleted: 3,
  monthlyGoal: 20,
  monthlyCompleted: 11,
  achievements: ['first_session', 'level_up'],
});

// Mock therapist patients
export const MOCK_THERAPIST_PATIENTS = [
  {
    id: 'p1',
    name: 'Arjun Mehta',
    age: 7,
    gender: 'Male',
    dominantHand: 'Right',
    therapyGoals: 'Letter formation, pen pressure control',
    photo: 'https://ui-avatars.com/api/?name=Arjun+Mehta&background=6366f1&color=fff&size=128&rounded=true',
    currentLevel: 2,
    avgAccuracy: 71,
    sessionsCompleted: 12,
    lastSession: '24 Jul 2026',
    notes: 'Progressing well on circle traces. Needs work on straight lines.',
    homework: ['Circle tracing x5', 'Letter A practice'],
  },
  {
    id: 'p2',
    name: 'Meera Iyer',
    age: 9,
    gender: 'Female',
    dominantHand: 'Left',
    therapyGoals: 'Reduce excessive pen lifts, improve overall accuracy',
    photo: 'https://ui-avatars.com/api/?name=Meera+Iyer&background=ec4899&color=fff&size=128&rounded=true',
    currentLevel: 3,
    avgAccuracy: 84,
    sessionsCompleted: 28,
    lastSession: '23 Jul 2026',
    notes: 'Excellent improvement in smoothness. Ready to increase difficulty.',
    homework: ['Letter B practice', 'Number 8 tracing'],
  },
  {
    id: 'p3',
    name: 'Rohan Patel',
    age: 6,
    gender: 'Male',
    dominantHand: 'Right',
    therapyGoals: 'Basic shape recognition, grip control',
    photo: 'https://ui-avatars.com/api/?name=Rohan+Patel&background=f59e0b&color=fff&size=128&rounded=true',
    currentLevel: 1,
    avgAccuracy: 58,
    sessionsCompleted: 5,
    lastSession: '22 Jul 2026',
    notes: 'New patient. Still adjusting to therapy routine.',
    homework: ['Circle tracing x3', 'Triangle tracing x3'],
  },
  {
    id: 'p4',
    name: 'Kavya Nair',
    age: 10,
    gender: 'Female',
    dominantHand: 'Right',
    therapyGoals: 'Word-level handwriting, speed and fluency',
    photo: 'https://ui-avatars.com/api/?name=Kavya+Nair&background=10b981&color=fff&size=128&rounded=true',
    currentLevel: 4,
    avgAccuracy: 91,
    sessionsCompleted: 45,
    lastSession: '25 Jul 2026',
    notes: 'Exceptional progress. Consider transitioning to word-level exercises.',
    homework: ['Word tracing', 'Pattern exercises'],
  },
];

export const ACHIEVEMENT_META = {
  first_session: { label: 'First Steps!', icon: '🎯', color: '#6366f1' },
  five_sessions: { label: '5 Sessions!', icon: '⭐', color: '#f59e0b' },
  ten_sessions: { label: '10 Sessions!', icon: '🏆', color: '#ec4899' },
  level_up: { label: 'Level Up!', icon: '🚀', color: '#10b981' },
  perfect_score: { label: 'Perfect Score!', icon: '💯', color: '#818cf8' },
  streak_7: { label: '7-Day Streak!', icon: '🔥', color: '#f59e0b' },
};

// AI Therapy recommendation logic (pure function)
export function getTherapyPlan(exercises, currentDifficulty) {
  if (!exercises || exercises.length === 0) return [];

  const REASONS = {
    1: 'Great starting point for building foundational motor skills.',
    2: 'Matches your current skill level — keep improving!',
    3: 'A slight challenge to push your progress forward.',
    4: 'Advanced exercise to sharpen precision and control.',
    5: 'Expert-level challenge for maximum improvement.',
  };

  const EST_DURATION = {
    1: '5 min',
    2: '7 min',
    3: '10 min',
    4: '12 min',
    5: '15 min',
  };

  // Pick exercises: current level, current ±1, variety of categories
  const filtered = exercises
    .filter((ex) => Math.abs(ex.difficulty - currentDifficulty) <= 1)
    .slice(0, 5);

  return filtered.map((ex) => ({
    ...ex,
    reason: REASONS[ex.difficulty] || 'Recommended based on your recent performance.',
    estimatedDuration: EST_DURATION[ex.difficulty] || '8 min',
  }));
}

export const MOTIVATIONAL_MESSAGES = {
  3: [
    "Incredible work! You're a handwriting superstar! 🌟",
    "Outstanding! Your fine motor skills are really shining! ✨",
    "Amazing job! Keep up this brilliant effort! 🎉",
  ],
  2: [
    "Great effort! You're making fantastic progress! 👍",
    "Well done! Every practice session makes you better! 💪",
    "Good job! You're on the right track! 🙌",
  ],
  1: [
    "Keep going! Every attempt builds your skills! 💡",
    "Practice makes perfect — you've got this! 🌱",
    "Don't give up! Your brain is learning even now! 🧠",
  ],
};

export function getMotivationalMessage(stars) {
  const msgs = MOTIVATIONAL_MESSAGES[stars] || MOTIVATIONAL_MESSAGES[1];
  return msgs[Math.floor(Math.random() * msgs.length)];
}
