export interface Author {
  profile: {
    username: string;
    firstName: string | null;
    lastName: string | null;
    avatar: string | null;
    verified: boolean;
  } | null;
}

export interface QuotePost {
  id: string;
  title: string | null;
  content: string;
  imageUrl: string | null;
  publishedAt: string | null;
  createdAt: string;
  author: Author;
}

export interface Post {
  id: string;
  title: string | null;
  content: string;
  imageUrl: string | null;
  published?: boolean;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
  author: Author;
  quoteOf: QuotePost | null;
  likesCount: number;
  repostsCount: number;
  commentsCount: number;
  isLiked: boolean;
  isReposted: boolean;
  isBookmarked: boolean;
  hashtags: string[];
}

export interface FeedItem extends Post {
  type: 'post' | 'repost';
  repostedBy: ProfileSummary | null;
  repostedAt: string | null;
}

export interface Comment {
  id: string;
  content: string;
  imageUrl: string | null;
  parentId: string | null;
  createdAt: string;
  updatedAt: string;
  author: Author;
  likesCount: number;
  isLiked: boolean;
  replies?: Comment[];
}

export interface ProfileSummary {
  username: string;
  firstName: string | null;
  lastName: string | null;
  avatar: string | null;
  verified: boolean;
}

export interface PublicProfile {
  username: string;
  firstName: string | null;
  lastName: string | null;
  avatar: string | null;
  bio: string | null;
  website: string | null;
  location: string | null;
  bannerImage: string | null;
  verified: boolean;
  emailPublic: boolean;
  email: string | null;
  createdAt: string;
  followersCount: number;
  followingCount: number;
  isFollowing: boolean;
  isBlocked: boolean;
  pinnedPost: Post | null;
}

export interface PrivateProfile {
  id: string;
  userId: string;
  username: string;
  firstName: string | null;
  lastName: string | null;
  avatar: string | null;
  bio: string | null;
  website: string | null;
  location: string | null;
  bannerImage: string | null;
  verified: boolean;
  emailPublic: boolean;
  createdAt: string;
  updatedAt: string;
  followersCount: number;
  followingCount: number;
}

export interface PrivateUser {
  id: string;
  email: string | null;
  isActive: boolean;
  emailVerified: string | null;
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
  profile: PrivateProfile | null;
}

export type NotificationType =
  | 'FOLLOW'
  | 'LIKE_POST'
  | 'LIKE_COMMENT'
  | 'COMMENT'
  | 'REPOST'
  | 'QUOTE'
  | 'MENTION';

export interface KirkyNotification {
  id: string;
  type: NotificationType;
  read: boolean;
  createdAt: string;
  actor: { profile: ProfileSummary | null };
  post: { id: string; content: string; title: string | null } | null;
  comment: { id: string; content: string } | null;
}

export interface Hashtag {
  tag: string;
  postsCount: number;
}

export interface KirkyEvent {
  id: string;
  title: string;
  description: string | null;
  imageUrl: string | null;
  featured: boolean;
  hashtag: { tag: string } | null;
  startsAt: string;
  endsAt: string | null;
  createdAt: string;
}

export type UploadableFile = Blob | File;

export interface PaginationParams {
  limit?: number;
  offset?: number;
}

export interface PaginatedPosts {
  posts: Post[];
  total: number;
}
