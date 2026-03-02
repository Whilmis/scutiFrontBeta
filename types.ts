
export interface NavItem {
  path: string;
  label: string;
  icon: string;
}

export interface User {
  name: string;
  role: string;
  avatar: string;
  balance: number;
  coinsBalance?: number; // Added for payment flow
}

export enum PaymentMethod {
  TRANSFER = 'TRANSFER',
  CASH = 'CASH',
  COINS = 'COINS',
  STRIPE = 'STRIPE'
}

export enum OrderStatus {
  PENDING = 'PENDING',
  COMPLETED = 'COMPLETED',
  REJECTED = 'REJECTED',
  CANCELLED = 'CANCELLED'
}

export interface Order {
  id: string;
  userId: string;
  courseId: string;
  amount: number;
  currency: string;
  method: PaymentMethod;
  status: OrderStatus;
  proofUrl?: string;
  createdAt: string;
  course?: {
    title: string;
    coverImage: string;
  };
  user?: {
    fullName: string;
    email: string;
    avatarUrl: string;
  };
}

export type LessonType = 'VIDEO' | 'LIVE' | 'WORKSHOP' | 'TEXT';

export interface Material {
  name: string;
  url: string;
  type: 'PDF' | 'ZIP' | string;
}

export interface Lesson {
  id: string;
  title: string;
  order: number;
  type: LessonType;
  summary: string | null;
  videoUrl: string | null;      // Para reproducir si es tipo VIDEO
  materials: Material[] | any;  // Array JSON con descargas (PDFs, Guías, etc)
  keyPoints: string[];
  startDate: string | null;
  meetingUrl: string | null;    // Link a Zoom/Meet
  address: string | null;
}

export interface Section {
  id: string;
  title: string;
  order: number;
  lessons: Lesson[]; // Las lecciones vienen embebidas aquí, ordenadas.
}

export interface Course {
  id: string;
  title: string;
  description: string | null;
  coverImage: string | null;
  price: number;

  // Backwards compatibility for UI placeholders
  mentor?: string;
  mentorAvatar?: string;
  cost?: number;
  image?: string;
  rating?: number;
  reviewsCount?: number;
  isSwapOpen?: boolean;

  // Stats
  averageRating: number;
  reviewCount: number;

  // Arrays y Relaciones clave
  learningOutcomes: string[];
  sections: Section[]; // El Curriculum COMPLETO (Secciones -> Lecciones)

  // Logistics & Modes
  address?: string | null;
  meetingUrl?: string | null;
  deliveryMode?: 'ONLINE' | 'IN_PERSON' | 'HYBRID';
  type?: 'SELF_PACED' | 'LIVE' | 'IN_PERSON' | 'HYBRID';


  creator: {
    id: string;
    fullName: string;
    avatarUrl: string | null;
  };
}

export type PostType = 'TEXT' | 'IMAGE' | 'VIDEO';

export interface Post {
  id: string;
  content: string | null;
  mediaUrl?: string;
  type: PostType;

  // New Fields for Rich Content
  linkUrl?: string;
  swapLink?: string;
  courseId?: string;
  categoryId?: string;
  skillId?: string;

  author: {
    id: string;
    fullName: string;
    avatarUrl: string | null;
    headline: string | null;
  };

  _count: {
    likes: number;
    comments: number;
    shares?: number;
  };

  likes: { userId: string }[]; // Contextual: if not empty, user liked it
  createdAt: string;
}

export interface EnrolledCourse {
  id: string;
  title: string;
  description: string;
  coverImage?: string | null;
  price: string | number;
  currency: string;
  level: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'ALL_LEVELS';

  // Relations
  creator: {
    id: string;
    fullName: string;
    avatarUrl?: string | null;
  };
  skill?: {
    id: string;
    name: string;
  };
  _count?: {
    sections: number;
  };
  // Specific to Enrollment
  progress: number;
  enrolledAt: string; // ISO Date string
}

// --- Social Features ---

export interface ConversationUser {
  id: string;
  fullName: string;
  avatarUrl: string;
  email?: string;
  name?: string;
}

export interface Conversation {
  id: string;
  users: ConversationUser[];
  courseId?: string;
  course?: { id: string; title: string };
  messages: Message[];
  updatedAt: string;
}

export interface Message {
  id: string;
  content: string | null;
  imageUrl: string | null;
  conversationId: string;
  senderId: string;
  sender?: ConversationUser;
  isRead: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ActivityLog {
  id: string;
  userId: string;
  type: 'ENROLLED_COURSE' | 'PUBLISHED_COURSE' | 'FOLLOWED_USER' | 'CREATED_POST' | 'COMPLETED_LESSON';
  metadata: any;
  createdAt: string;
}

// Updated User Interface with Social Fields
export interface UserProfile extends User {
  id: string; // Ensure ID is present
  fullName?: string;
  headline?: string;
  bio?: string;
  websiteUrl?: string;
  followersCount?: number;
  followingCount?: number;
  followers?: any[]; // Backend might return array
  following?: any[]; // Backend might return array
  isFollowing?: boolean; // Contextual for the viewer
  skills?: any[];
  userSkills?: any[]; // Potential backend variance
}

// Updated Post Interface - Use Omit to strictly override 'author'
export interface FeedPost extends Omit<Post, 'author'> {
  mediaUrl?: string; // Image or Video URL
  type: 'TEXT' | 'IMAGE' | 'VIDEO';
  metrics?: {
    likes: number;
    comments: number;
    views: number;
  };
  isLiked?: boolean; // Contextual
  author: {
    id: string;
    fullName: string;
    avatarUrl: string;
    headline?: string;
  };
}

export interface NetworkResponse {
  followers: {
    id: string;
    fullName: string;
    avatarUrl: string;
    isFollowing: boolean;
  }[];
  following: {
    id: string;
    fullName: string;
    avatarUrl: string;
    isFollowing: boolean;
  }[];
  counts: {
    followers: number;
    following: number;
  };
}

// --- Swap (P2P Course Exchange) ---
export type SwapStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'CANCELLED';

export interface CoursePreview {
  id: string;
  title: string;
  coverImage: string | null;
}

export interface UserPreview {
  id: string;
  fullName: string;
  avatarUrl: string | null;
}

export interface SwapRequest {
  id: string;
  senderId: string;
  receiverId: string;

  sender: UserPreview;
  receiver: UserPreview;

  offeredCourseId: string;
  requestedCourseId: string;

  offeredCourse: CoursePreview;
  requestedCourse: CoursePreview;
  message: string | null;
  status: SwapStatus;
  createdAt: string;
  updatedAt: string;
}

// --- Calendar View Models ---
export type CalendarRole = 'TEACHING' | 'TAKING';

export interface CalendarEvent {
  id: string;              // Lesson ID
  title: string;           // Title of the Lesson
  startDate: string;       // ISO Date String
  duration: number | null; // Minutes

  meetingUrl: string | null;  // Zoom or Meet
  address: string | null;     // Physical location
  lessonType: LessonType;

  role: CalendarRole;      // Teacher or Student

  // Parent metadata for Event Card
  course: {
    id: string;
    title: string;
    coverImage: string | null;
  };
  sectionTitle: string;
}
