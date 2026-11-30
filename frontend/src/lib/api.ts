// Normalize API_URL: If NEXT_PUBLIC_API_URL points to localhost or is missing, use relative '/api'
const getApiUrl = (): string => {
  const envUrl = process.env.NEXT_PUBLIC_API_URL;
  if (envUrl && !envUrl.includes('localhost') && !envUrl.includes('127.0.0.1')) {
    return envUrl;
  }
  return '/api';
};

const API_URL = getApiUrl();

export interface User {
  id: number;
  full_name: string;
  email: string;
  role: 'CHILD' | 'PARENT' | 'ADMIN';
  child?: {
    id: number;
    age: number;
    avatar: string;
    photo_path: string | null;
    photo_consent: boolean;
    xp: number;
    level: number;
    streak: number;
  } | null;
  parent?: {
    id: number;
    phone_number: string | null;
    children_count: number;
  } | null;
}

export interface LearningPath {
  id: number;
  category: 'QURAN' | 'SALAH' | 'RAMADAN' | 'ISLAMIC_STORIES' | 'MUSLIM_CHARACTER';
  title: string;
  description: string;
  icon: string;
  color_theme?: string;
  is_published: boolean;
  lessons_count?: number;
  completed_lessons_count?: number;
  progress_percentage?: number;
  lessons?: Lesson[];
}

export interface Lesson {
  id: number;
  learning_path_id: number;
  title: string;
  arabic_text: string;
  transliteration: string;
  explanation: string;
  challenge_prompt: string;
  xp_reward: number;
  order_index: number;
  learning_path?: LearningPath;
  quiz?: {
    id: number;
    title: string;
    passing_score: number;
    bonus_xp: number;
  };
  progress?: {
    is_completed: boolean;
    completion_percentage: number;
    best_quiz_score: number | null;
    quiz_failed_pending: boolean;
  } | null;
}

export interface Question {
  id: number;
  quiz_id: number;
  question_text: string;
  options: string[];
}

export interface Quiz {
  id: number;
  lesson_id: number;
  title: string;
  passing_score: number;
  bonus_xp: number;
  questions?: Question[];
}

export interface Badge {
  id: number;
  name: string;
  description: string;
  icon: string;
  required_value: number;
  condition_type: string;
  is_unlocked?: boolean;
  current_value?: number;
  progress_percentage?: number;
  pivot?: {
    unlocked_at: string;
  };
}

class ApiClient {
  private getToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('nk_token');
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const token = this.getToken();
    const headers: Record<string, string> = {
      'Accept': 'application/json',
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string> || {}),
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers,
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data.message || `Request failed with status ${response.status}`);
    }

    return data as T;
  }

  // Auth
  async login(email: string, password: string):Promise<{ message: string; token: string; user: User }> {
    const res = await this.request<{ message: string; token: string; user: User }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    if (typeof window !== 'undefined' && res.token) {
      localStorage.setItem('nk_token', res.token);
      localStorage.setItem('nk_user', JSON.stringify(res.user));
    }
    return res;
  }

  async register(params: {
    full_name: string;
    email: string;
    password: string;
    role: 'CHILD' | 'PARENT' | 'ADMIN';
    age?: number;
    phone_number?: string;
  }): Promise<{ message: string; token: string; user: User }> {
    const res = await this.request<{ message: string; token: string; user: User }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(params),
    });
    if (typeof window !== 'undefined' && res.token) {
      localStorage.setItem('nk_token', res.token);
      localStorage.setItem('nk_user', JSON.stringify(res.user));
    }
    return res;
  }

  async logout(): Promise<void> {
    try {
      await this.request('/auth/logout', { method: 'POST' });
    } catch {
      // ignore
    } finally {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('nk_token');
        localStorage.removeItem('nk_user');
      }
    }
  }

  async getMe(): Promise<{ user: User }> {
    return this.request<{ user: User }>('/auth/me');
  }

  // Paths & Lessons
  async getPaths(): Promise<{ paths: LearningPath[] }> {
    return this.request<{ paths: LearningPath[] }>('/paths');
  }

  async getPath(id: number | string): Promise<{ path: LearningPath }> {
    return this.request<{ path: LearningPath }>(`/paths/${id}`);
  }

  async getLesson(id: number | string): Promise<{ lesson: Lesson }> {
    return this.request<{ lesson: Lesson }>(`/lessons/${id}`);
  }

  async completeLesson(id: number | string): Promise<{
    message: string;
    first_time: boolean;
    xp_awarded: number;
    gamification?: any;
    progress: any;
  }> {
    return this.request(`/lessons/${id}/complete`, { method: 'POST' });
  }

  // Quizzes
  async getQuiz(id: number | string): Promise<{ quiz: Quiz }> {
    return this.request<{ quiz: Quiz }>(`/quizzes/${id}`);
  }

  async submitQuiz(id: number | string, answers: { question_id: number; answer: string }[]): Promise<{
    score: number;
    correct_count: number;
    total_questions: number;
    passed: boolean;
    passing_score: number;
    xp_earned: number;
    gamification?: any;
    question_results: {
      question_id: number;
      question_text: string;
      user_answer: string;
      correct_answer: string;
      is_correct: boolean;
      explanation: string;
    }[];
  }> {
    return this.request(`/quizzes/${id}/submit`, {
      method: 'POST',
      body: JSON.stringify({ answers }),
    });
  }

  // Child Portal
  async getChildDashboard(): Promise<{
    child: {
      id: number;
      full_name: string;
      age: number;
      avatar: string;
      photo_path: string | null;
      photo_consent: boolean;
      xp: number;
      level: number;
      streak: number;
    };
    smart_next_lesson: any;
    recent_progress: any[];
    unlocked_badges: Badge[];
  }> {
    return this.request('/child/dashboard');
  }

  async getChildBadges(): Promise<{ badges: Badge[] }> {
    return this.request('/child/badges');
  }

  async getRecommendation(): Promise<{ recommendation: any }> {
    return this.request('/child/recommendation');
  }

  async submitRecitation(lesson_id: number, score: number, transcript?: string): Promise<{
    message: string;
    attempt: any;
    xp_earned: number;
    gamification?: any;
  }> {
    return this.request('/child/recitations', {
      method: 'POST',
      body: JSON.stringify({ lesson_id, score, transcript }),
    });
  }

  // Parent Portal
  async getParentOverview(): Promise<{
    parent: { id: number; full_name: string; email: string; phone_number: string | null };
    children: any[];
  }> {
    return this.request('/parent/overview');
  }

  async getChildDetail(id: number | string): Promise<{
    child: any;
    path_progress: any[];
    recent_progress: any[];
    unlocked_badges: Badge[];
    smart_next_lesson: any;
  }> {
    return this.request(`/parent/children/${id}`);
  }

  async addChild(data: { full_name: string; email: string; password: string; age: number; avatar?: string }): Promise<any> {
    return this.request('/parent/children', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async uploadChildPhoto(childId: number | string, file: File, consent: boolean): Promise<any> {
    const token = this.getToken();
    const formData = new FormData();
    formData.append('photo', file);
    formData.append('photo_consent', consent ? '1' : '0');

    const response = await fetch(`${API_URL}/parent/children/${childId}/photo`, {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
      },
      body: formData,
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.message || 'Photo upload failed');
    return data;
  }

  async deleteChildPhoto(childId: number | string): Promise<any> {
    return this.request(`/parent/children/${childId}/photo`, { method: 'DELETE' });
  }

  // Admin Portal
  async getAdminStats(): Promise<{ stats: any }> {
    return this.request('/admin/stats');
  }

  async getAdminUsers(): Promise<{ users: any[] }> {
    return this.request('/admin/users');
  }

  async deleteAdminUser(id: number | string): Promise<any> {
    return this.request(`/admin/users/${id}`, { method: 'DELETE' });
  }
}

export const api = new ApiClient();
