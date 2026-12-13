export type UserRole = 'student' | 'admin';

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  studentId: string;
  department: string;
  avatarUrl: string;
  role: UserRole;
  verified?: boolean;
  phone?: string;
  bio?: string;
  online?: boolean;
  joinedAt: string;
  notificationPrefs?: {
    matches: boolean;
    messages: boolean;
    recoveryUpdates: boolean;
    systemUpdates: boolean;
  };
}

export type ReportType = 'lost' | 'found';
export type ItemStatus = 'active' | 'matched' | 'recovered' | 'archived';

export interface ItemReport {
  id: string;
  type: ReportType;
  title: string;
  category: string;
  description: string;
  brand: string;
  color: string;
  images: string[];
  location: string;
  locationDetails: string;
  storageLocation?: string;
  date: string; // YYYY-MM-DD
  approximateTime: string;
  anonymous: boolean;
  preferredContact: 'in_app_chat' | 'email' | 'campus_desk';
  reporterId: string;
  reporterName: string;
  reporterAvatar: string;
  reporterDepartment: string;
  status: ItemStatus;
  createdAt: string;
  views: number;
}

export interface MatchAttribute {
  label: string;
  matched: boolean;
  detail: string;
}

export interface SmartMatch {
  id: string;
  lostItem: ItemReport;
  foundItem: ItemReport;
  score: number; // 0-100
  locationSimilarity: number; // 0-100
  dateSimilarity: number; // 0-100
  attributes: MatchAttribute[];
  dismissed?: boolean;
}

export type RecoveryStatus =
  | 'pending'
  | 'under_review'
  | 'info_requested'
  | 'approved'
  | 'rejected'
  | 'handover_pending'
  | 'completed';

export interface RecoveryRequest {
  id: string;
  itemId: string;
  itemTitle: string;
  itemImage: string;
  itemType: ReportType;
  itemLocation: string;
  requesterId: string;
  requesterName: string;
  requesterAvatar: string;
  requesterStudentId: string;
  requesterDepartment: string;
  ownerId: string; // reporter of the item
  ownerName: string;
  proofDescription: string;
  identifyingCharacteristics?: string;
  proofImageUrl?: string;
  proofStatus: 'submitted' | 'verified' | 'needs_info';
  status: RecoveryStatus;
  handoverConfirmedByOwner?: boolean;
  createdAt: string;
  updatedAt: string;
  adminVerified?: boolean;
  notes?: string;
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  senderId: string;
  text: string;
  imageUrl?: string;
  createdAt: string;
  read: boolean;
}

export interface Conversation {
  id: string;
  participantIds: string[];
  participants: Record<
    string,
    {
      name: string;
      avatar: string;
      department: string;
      online: boolean;
    }
  >;
  itemId?: string;
  itemTitle?: string;
  lastMessage: string;
  lastMessageAt: string;
  unreadCount: Record<string, number>;
}

export type NotificationType =
  | 'match'
  | 'recovery_request'
  | 'request_approved'
  | 'request_rejected'
  | 'message'
  | 'item_recovered'
  | 'system';

export interface AppNotification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  link?: string;
  read: boolean;
  createdAt: string;
}

export interface CategoryItem {
  id: string;
  name: string;
  icon: string;
  count?: number;
}

export interface CampusLocation {
  id: string;
  name: string;
  zone: string;
  mapX?: number;
  mapY?: number;
}

export interface Announcement {
  id: string;
  title: string;
  message: string;
  priority: 'normal' | 'important';
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  userId: string;
  action: string;
  entityType: string;
  details: string;
  createdAt: string;
}

export interface ComplaintReport {
  id: string;
  itemId: string;
  itemTitle: string;
  reporterId: string;
  reporterName: string;
  reason: string;
  details: string;
  status: 'open' | 'resolved' | 'dismissed';
  createdAt: string;
}
