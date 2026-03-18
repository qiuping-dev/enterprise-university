export interface Chapter {
  id: number;
  name: string;
  questionCount: number;
}

export interface Course {
  id: number;
  name: string;
  questionCount: number;
  category: string;
  chapters: Chapter[];
}

export interface Question {
  id: number;
  courseId: number;
  chapterId: number;
  bankId?: number; // 题库ID（用于API调用）
  type: '选择题' | '填空题' | '判断题' | '问答题';
  content: string;
  score: number;
  difficulty: '简单' | '中等' | '困难';
}

export interface SelectedQuestion extends Question {
  customScore?: number;
}

export interface GeneratedExam {
  id: string;
  title: string;
  courseName: string;
  createTime: string;
  questions: SelectedQuestion[];
  totalScore: number;
  examDuration: number; // 考试时长（分钟）
  passingScore: number; // 合格分数
}






