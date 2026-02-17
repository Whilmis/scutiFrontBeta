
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

export interface Course {
  id: string;
  title: string;
  mentor: string;
  mentorAvatar: string;
  rating: number;
  reviewsCount: number;
  cost: number;
  image: string;
  progress?: number;
}

export interface Post {
  id: string;
  author: string;
  authorRole: string;
  authorAvatar: string;
  time: string;
  content: string;
  image?: string;
  likes: string;
  comments: number;
  isSwapRequest?: boolean;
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

export interface Conversation {
  id: string;
  userOneId: string;
  userTwoId: string;
  courseId?: string;
  lastMessageAt: string;
  userOne?: { fullName: string; avatarUrl: string };
  userTwo?: { fullName: string; avatarUrl: string };
  messages?: Message[];
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  createdAt: string;
  readAt?: string;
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
