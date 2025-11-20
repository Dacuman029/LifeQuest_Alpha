
import { Task, User, WeeklyReview, Quest, ChatMessage } from './types';
import { calculateXP, checkHolisticBonusActive, CATEGORY_TO_PILLAR, Pillar, updateHolisticStatus } from './gamification';

export interface CoachInput {
  chatHistory: ChatMessage[];
  mbti?: string;
  recentTasks?: Partial<Task>[];
  recentReviews?: Partial<WeeklyReview>[];
}

export interface CoachOutput {
  role: 'model';
  content: string;
}

const DETERMINISTIC_RESPONSES = [
  "It looks like you've been focusing a lot on work. How about some rest?",
  "Great job on your recent tasks! Keep up the momentum.",
  "I noticed you missed a few goals. Don't worry, tomorrow is a new day.",
  "Have you tried breaking down your larger tasks into smaller steps?",
  "Consistency is key. Try to maintain your streak!",
  "Your holistic balance seems a bit off. Maybe try a spiritual or physical activity?"
];

export async function coachChat(input: CoachInput): Promise<CoachOutput> {
  // In a real deterministic system, we would analyze the input and select a response based on rules.
  // For this MVP, we will just pick a random response or a simple heuristic.

  let response = DETERMINISTIC_RESPONSES[Math.floor(Math.random() * DETERMINISTIC_RESPONSES.length)];

  // Simple heuristic: Check for failure in recent reviews
  if (input.recentReviews && input.recentReviews.length > 0) {
    const lastReview = input.recentReviews[0];
    if (lastReview.mood === 'Bad' || lastReview.mood === 'Awful') {
      response = "I see things have been tough properly. Remember to take breaks and be kind to yourself.";
    }
  }

  return {
    role: 'model',
    content: response
  };
}

export interface TaskRecommendationInput {
  mbti?: string;
  existingTasks?: string[];
  skillLevels?: {
    physical?: number;
    mental?: number;
    life?: number;
  };
}

export interface TaskRecommendation {
  title: string;
  description: string;
  category: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
}

const PREDEFINED_QUESTS: TaskRecommendation[] = [
  { title: "Take a Walk", description: "Go for a 15 minute walk outside.", category: "Health", difficulty: "Easy" },
  { title: "Read a Chapter", description: "Read one chapter of a book.", category: "Education", difficulty: "Medium" },
  { title: "Meditate", description: "Do a 10 minute meditation.", category: "Mental Wellness", difficulty: "Easy" },
  { title: "Budget Review", description: "Review your expenses for the week.", category: "Finance", difficulty: "Hard" },
  { title: "Call a Friend", description: "Catch up with a friend for 10 minutes.", category: "Social", difficulty: "Medium" },
  { title: "Clean Desk", description: "Organize your workspace.", category: "Home", difficulty: "Easy" }
];

export async function getTaskRecommendations(input: TaskRecommendationInput): Promise<TaskRecommendation[]> {
  // Deterministically select quests that are not in existing tasks
  // For MVP, shuffle and pick 3
  const available = PREDEFINED_QUESTS.filter(q => !input.existingTasks?.includes(q.title));
  return available.slice(0, 3);
}
