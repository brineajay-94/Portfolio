export type UserRole = 'admin' | 'client' | 'team_member' | 'guest';

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  role: UserRole;
  photoUrl: string;
  createdAt: string;
  bio?: string;
  skills?: string[];
}

export interface Project {
  projectId: string;
  title: string;
  clientId: string;
  clientName: string;
  status: 'pending' | 'in_progress' | 'review' | 'completed';
  deadline: string;
  progress: number;
  description: string;
  techStack: string[];
}

export interface TaskComment {
  id: string;
  authorName: string;
  authorAvatar: string;
  text: string;
  date: string;
}

export interface Task {
  taskId: string;
  projectId: string;
  projectTitle: string;
  title: string;
  description: string;
  assignedTo: string; // user name or id
  assignedAvatar?: string;
  status: 'pending' | 'in_progress' | 'review' | 'completed';
  priority: 'low' | 'medium' | 'high';
  deadline: string;
  comments: TaskComment[];
}

export interface Booking {
  bookingId: string;
  userId: string;
  userName: string;
  email: string;
  date: string;
  timeSlot: string;
  meetingType: 'consultation' | 'freelance' | 'support' | 'training';
  status: 'scheduled' | 'completed' | 'cancelled';
  zoomLink?: string;
  description?: string;
}

export interface Payment {
  paymentId: string;
  userId: string;
  userName: string;
  projectTitle: string;
  amount: number;
  currency: string;
  status: 'completed' | 'pending' | 'failed';
  gateway: 'stripe' | 'khalti' | 'esewa' | 'paypal';
  date: string;
  invoiceNumber: string;
}

export interface Course {
  courseId: string;
  title: string;
  description: string;
  thumbnail: string;
  lessonsCount: number;
  duration: string;
  category: 'Flutter' | 'Firebase' | 'Web Development' | 'AI Development' | 'UI/UX Design';
  progress?: number;
  lessons: {
    id: string;
    title: string;
    duration: string;
    isCompleted?: boolean;
    videoUrl?: string;
  }[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: string;
}

export interface SharedFile {
  id: string;
  name: string;
  size: string;
  uploadedBy: string;
  uploadedRole: UserRole;
  date: string;
  url?: string;
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: string;
  skills: string[];
  status: 'active' | 'offline';
}
