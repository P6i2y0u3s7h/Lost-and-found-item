import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  INITIAL_CATEGORIES,
  INITIAL_COMPLAINTS,
  INITIAL_CONVERSATIONS,
  INITIAL_ITEMS,
  INITIAL_LOCATIONS,
  INITIAL_MESSAGES,
  INITIAL_NOTIFICATIONS,
  INITIAL_REQUESTS,
  INITIAL_USERS,
} from '../data/seedData';
import { auth, isFirebaseConfigured } from '../lib/firebase';
import { generateId } from '../lib/utils';
import {
  deleteFirestoreCategory,
  deleteFirestoreItem,
  deleteFirestoreLocation,
  deleteFirestoreNotification,
  dismissFirestoreMatch,
  incrementFirestoreItemViews,
  insertFirestoreActivityLog,
  insertFirestoreAnnouncement,
  insertFirestoreCategory,
  insertFirestoreItem,
  insertFirestoreLocation,
  insertFirestoreMessage,
  insertFirestoreNotification,
  insertFirestoreRecoveryRequest,
  insertFirestoreReport,
  markAllFirestoreNotificationsRead,
  markFirestoreConversationRead,
  markFirestoreNotificationRead,
  subscribeToAnnouncements,
  subscribeToCategories,
  subscribeToConversations,
  subscribeToDismissedMatches,
  subscribeToItems,
  subscribeToLocations,
  subscribeToMessages,
  subscribeToNotifications,
  subscribeToRecoveryRequests,
  subscribeToReports,
  subscribeToSavedItems,
  subscribeToUsers,
  syncFirestoreMatches,
  toggleFirestoreSavedItem,
  updateFirestoreItem,
  updateFirestoreItemStatus,
  updateFirestoreRecoveryRequest,
  updateFirestoreReportStatus,
  upsertFirestoreConversation,
} from '../services/firestoreService';
import { computeSmartMatches } from '../services/matchingEngine';
import {
  removeFromBucket,
  uploadToBucket,
  uploadToBucketWithPath,
} from '../services/storageService';
import type {
  ActivityLog,
  Announcement,
  AppNotification,
  CampusLocation,
  CategoryItem,
  ChatMessage,
  ComplaintReport,
  Conversation,
  ItemReport,
  ItemStatus,
  RecoveryRequest,
  RecoveryStatus,
  ReportType,
  SmartMatch,
  UserProfile,
} from '../types';
import { useAuth } from './AuthContext';

const STORAGE_KEYS = {
  items: 'findit_items_v1',
  requests: 'findit_requests_v1',
  conversations: 'findit_conversations_v1',
  messages: 'findit_messages_v1',
  notifications: 'findit_notifications_v1',
  saved: 'findit_saved_v1',
  categories: 'findit_categories_v1',
  locations: 'findit_locations_v1',
  complaints: 'findit_complaints_v1',
  dismissedMatches: 'findit_dismissed_matches_v1',
  users: 'findit_users_v1',
};

function loadState<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  localStorage.setItem(key, JSON.stringify(fallback));
  return fallback;
}

export interface NewItemInput {
  type: ReportType;
  title: string;
  category: string;
  description: string;
  brand: string;
  color: string;
  images: string[];
  imageFiles?: File[];
  location: string;
  locationDetails: string;
  storageLocation?: string;
  date: string;
  approximateTime: string;
  anonymous: boolean;
  preferredContact: 'in_app_chat' | 'email' | 'campus_desk';
}

interface AppDataContextValue {
  items: ItemReport[];
  requests: RecoveryRequest[];
  conversations: Conversation[];
  messages: ChatMessage[];
  notifications: AppNotification[];
  savedItemIds: string[];
  categories: CategoryItem[];
  locations: CampusLocation[];
  complaints: ComplaintReport[];
  allUsers: UserProfile[];
  smartMatches: SmartMatch[];
  announcements: Announcement[];
  activityLogs: ActivityLog[];
  unreadMessagesCount: number;
  unreadNotificationsCount: number;
  dataLoading: boolean;
  dataError: string | null;
  createItemReport: (
    input: NewItemInput,
    onUploadProgress?: (percent: number) => void
  ) => Promise<ItemReport>;
  updateItemReport: (
    itemId: string,
    type: ReportType,
    updates: Partial<NewItemInput> & { status?: ItemStatus }
  ) => Promise<void>;
  updateItemStatus: (itemId: string, status: ItemStatus) => Promise<void>;
  deleteItemReport: (itemId: string) => Promise<void>;
  incrementItemViews: (itemId: string) => void;
  toggleSaveItem: (itemId: string) => Promise<void>;
  dismissMatch: (matchId: string) => Promise<void>;
  createRecoveryRequest: (
    item: ItemReport,
    proofDescription: string,
    proofFile?: File | null,
    identifyingCharacteristics?: string
  ) => Promise<RecoveryRequest>;
  updateRecoveryRequestStatus: (
    requestId: string,
    status: RecoveryStatus,
    notes?: string,
    handoverConfirmedByOwner?: boolean
  ) => Promise<void>;
  startOrGetConversation: (
    otherUserId: string,
    otherUserInfo: { name: string; avatar: string; department: string },
    item?: { id: string; title: string }
  ) => Conversation;
  sendMessage: (
    conversationId: string,
    text: string,
    imageUrl?: string,
    imageFile?: File | null
  ) => Promise<void>;
  markConversationRead: (conversationId: string) => Promise<void>;
  markNotificationRead: (notificationId: string) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
  deleteNotification: (notificationId: string) => Promise<void>;
  createAnnouncement: (
    title: string,
    message: string,
    priority?: 'normal' | 'important'
  ) => Promise<void>;
  addCategory: (name: string, icon?: string) => Promise<void>;
  removeCategory: (id: string) => Promise<void>;
  addLocation: (name: string, zone: string) => Promise<void>;
  removeLocation: (id: string) => Promise<void>;
  submitComplaint: (item: ItemReport, reason: string, details: string) => Promise<void>;
  updateComplaintStatus: (
    complaintId: string,
    status: 'open' | 'resolved' | 'dismissed'
  ) => Promise<void>;
}

const AppDataContext = createContext<AppDataContextValue | undefined>(undefined);

export function AppDataProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();

  const [dataLoading, setDataLoading] = useState(isFirebaseConfigured);
  const [dataError, setDataError] = useState<string | null>(null);

  const [items, setItems] = useState<ItemReport[]>(() =>
    isFirebaseConfigured ? [] : loadState(STORAGE_KEYS.items, INITIAL_ITEMS)
  );
  const [requests, setRequests] = useState<RecoveryRequest[]>(() =>
    isFirebaseConfigured ? [] : loadState(STORAGE_KEYS.requests, INITIAL_REQUESTS)
  );
  const [conversations, setConversations] = useState<Conversation[]>(() =>
    isFirebaseConfigured
      ? []
      : loadState(STORAGE_KEYS.conversations, INITIAL_CONVERSATIONS)
  );
  const [messages, setMessages] = useState<ChatMessage[]>(() =>
    isFirebaseConfigured ? [] : loadState(STORAGE_KEYS.messages, INITIAL_MESSAGES)
  );
  const [notifications, setNotifications] = useState<AppNotification[]>(() =>
    isFirebaseConfigured
      ? []
      : loadState(STORAGE_KEYS.notifications, INITIAL_NOTIFICATIONS)
  );
  const [savedItemIds, setSavedItemIds] = useState<string[]>(() =>
    isFirebaseConfigured ? [] : loadState(STORAGE_KEYS.saved, ['item_2', 'item_6'])
  );
  const [categories, setCategories] = useState<CategoryItem[]>(() =>
    isFirebaseConfigured
      ? INITIAL_CATEGORIES
      : loadState(STORAGE_KEYS.categories, INITIAL_CATEGORIES)
  );
  const [locations, setLocations] = useState<CampusLocation[]>(() =>
    isFirebaseConfigured
      ? INITIAL_LOCATIONS
      : loadState(STORAGE_KEYS.locations, INITIAL_LOCATIONS)
  );
  const [complaints, setComplaints] = useState<ComplaintReport[]>(() =>
    isFirebaseConfigured ? [] : loadState(STORAGE_KEYS.complaints, INITIAL_COMPLAINTS)
  );
  const [dismissedMatches, setDismissedMatches] = useState<string[]>(() =>
    isFirebaseConfigured ? [] : loadState(STORAGE_KEYS.dismissedMatches, [])
  );
  const [allUsers, setAllUsers] = useState<UserProfile[]>(() =>
    isFirebaseConfigured ? [] : loadState(STORAGE_KEYS.users, INITIAL_USERS)
  );
  const [announcements, setAnnouncements] = useState<Announcement[]>([
    {
      id: 'ann_1',
      title: 'End-of-Semester Lost & Found Desk Hours',
      message:
        'The Student Union Campus Desk is open 8:00 AM – 8:00 PM daily for item verification and handovers.',
      priority: 'important',
      createdAt: '2026-12-10T09:00:00Z',
    },
  ]);
  const [activityLogs] = useState<ActivityLog[]>([]);

  // Persist local demo state
  useEffect(() => {
    if (!isFirebaseConfigured) localStorage.setItem(STORAGE_KEYS.items, JSON.stringify(items));
  }, [items]);
  useEffect(() => {
    if (!isFirebaseConfigured) localStorage.setItem(STORAGE_KEYS.requests, JSON.stringify(requests));
  }, [requests]);
  useEffect(() => {
    if (!isFirebaseConfigured) localStorage.setItem(STORAGE_KEYS.conversations, JSON.stringify(conversations));
  }, [conversations]);
  useEffect(() => {
    if (!isFirebaseConfigured) localStorage.setItem(STORAGE_KEYS.messages, JSON.stringify(messages));
  }, [messages]);
  useEffect(() => {
    if (!isFirebaseConfigured) localStorage.setItem(STORAGE_KEYS.notifications, JSON.stringify(notifications));
  }, [notifications]);
  useEffect(() => {
    if (!isFirebaseConfigured) localStorage.setItem(STORAGE_KEYS.saved, JSON.stringify(savedItemIds));
  }, [savedItemIds]);
  useEffect(() => {
    if (!isFirebaseConfigured) localStorage.setItem(STORAGE_KEYS.categories, JSON.stringify(categories));
  }, [categories]);
  useEffect(() => {
    if (!isFirebaseConfigured) localStorage.setItem(STORAGE_KEYS.locations, JSON.stringify(locations));
  }, [locations]);
  useEffect(() => {
    if (!isFirebaseConfigured) localStorage.setItem(STORAGE_KEYS.complaints, JSON.stringify(complaints));
  }, [complaints]);
  useEffect(() => {
    if (!isFirebaseConfigured) localStorage.setItem(STORAGE_KEYS.dismissedMatches, JSON.stringify(dismissedMatches));
  }, [dismissedMatches]);

  // Public Firestore real-time subscriptions (items, categories, locations, announcements)
  useEffect(() => {
    if (!isFirebaseConfigured) return;

    const unsubItems = subscribeToItems(
      (loaded) => {
        setItems(loaded);
        setDataError(null);
        setDataLoading(false);
      },
      (err) => {
        setDataError(err.message);
        setDataLoading(false);
      }
    );
    const unsubCats = subscribeToCategories(setCategories);
    const unsubLocs = subscribeToLocations(setLocations);
    const unsubAnns = subscribeToAnnouncements(setAnnouncements);

    return () => {
      unsubItems();
      unsubCats();
      unsubLocs();
      unsubAnns();
    };
  }, []);

  // Authenticated Firestore real-time subscriptions
  useEffect(() => {
    if (!isFirebaseConfigured || !user) return;
    const isAdmin = user.role === 'admin';

    const unsubUsers = subscribeToUsers(setAllUsers);
    const unsubReqs = subscribeToRecoveryRequests(user.id, isAdmin, setRequests);
    const unsubConvs = subscribeToConversations(user.id, setConversations);
    const unsubNotifs = subscribeToNotifications(user.id, setNotifications);
    const unsubSaved = subscribeToSavedItems(user.id, setSavedItemIds);
    const unsubMatches = subscribeToDismissedMatches(setDismissedMatches);
    const unsubReports = subscribeToReports(user.id, isAdmin, setComplaints);

    return () => {
      unsubUsers();
      unsubReqs();
      unsubConvs();
      unsubNotifs();
      unsubSaved();
      unsubMatches();
      unsubReports();
    };
  }, [user]);

  // Subscribe to messages for active conversations
  const convIdsKey = useMemo(
    () => conversations.map((c) => c.id).sort().join(','),
    [conversations]
  );

  useEffect(() => {
    if (!isFirebaseConfigured || !user) return;
    const convIds = convIdsKey ? convIdsKey.split(',') : [];
    const unsubMsgs = subscribeToMessages(convIds, setMessages);
    return () => unsubMsgs();
  }, [user, convIdsKey]);

  const mergedUsers = useMemo(() => {
    if (isFirebaseConfigured || !user) return allUsers;
    const exists = allUsers.some((u) => u.id === user.id);
    return exists
      ? allUsers.map((u) => (u.id === user.id ? user : u))
      : [...allUsers, user];
  }, [allUsers, user]);

  const smartMatches = useMemo(
    () => computeSmartMatches(items, dismissedMatches, 45),
    [items, dismissedMatches]
  );

  // Background sync of computed matches to Firestore `matches` collection
  useEffect(() => {
    if (isFirebaseConfigured && user && smartMatches.length > 0) {
      syncFirestoreMatches(smartMatches).catch(() => {});
    }
  }, [smartMatches, user]);

  const userNotifications = useMemo(() => {
    if (!user) return [];
    return notifications
      .filter((n) => n.userId === user.id || n.userId === 'all')
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [notifications, user]);

  const unreadNotificationsCount = useMemo(
    () => userNotifications.filter((n) => !n.read).length,
    [userNotifications]
  );

  const unreadMessagesCount = useMemo(() => {
    if (!user) return 0;
    return conversations.reduce((sum, c) => {
      if (!c.participantIds.includes(user.id)) return sum;
      return sum + (c.unreadCount[user.id] || 0);
    }, 0);
  }, [conversations, user]);

  const pushNotification = async (
    notif: Omit<AppNotification, 'id' | 'read' | 'createdAt'>
  ) => {
    if (isFirebaseConfigured) {
      await insertFirestoreNotification(notif);
      return;
    }
    const newNotif: AppNotification = {
      ...notif,
      id: generateId('notif'),
      read: false,
      createdAt: new Date().toISOString(),
    };
    setNotifications((prev) => [newNotif, ...prev]);
  };

  const createItemReport = async (
    input: NewItemInput,
    onUploadProgress?: (percent: number) => void
  ): Promise<ItemReport> => {
    let reporterId = user?.id || '';
    if (isFirebaseConfigured) {
      const currentUser = auth?.currentUser;
      if (!currentUser) {
        throw new Error('Please log in before publishing a report.');
      }
      reporterId = currentUser.uid;
    } else if (!reporterId) {
      reporterId = 'user_student_1';
    }

    let finalImages = input.images;
    const uploadedPaths: string[] = [];

    if (input.imageFiles && input.imageFiles.length > 0) {
      const total = input.imageFiles.length;
      const uploadedUrls: string[] = [];
      try {
        for (let i = 0; i < total; i++) {
          const file = input.imageFiles[i];
          const res = await uploadToBucketWithPath(
            'item-images',
            file,
            reporterId,
            (pct) => {
              const overall = Math.round(((i + pct / 100) / total) * 100);
              onUploadProgress?.(overall);
            }
          );
          uploadedUrls.push(res.url);
          if (res.path) uploadedPaths.push(res.path);
        }
        finalImages = uploadedUrls;
      } catch (uploadErr) {
        await removeFromBucket('item-images', uploadedPaths);
        throw uploadErr;
      }
    }

    if (finalImages.length === 0) {
      finalImages = [
        'https://images.unsplash.com/photo-1586880244406-556ebe35f282?auto=format&fit=crop&w=900&q=80',
      ];
    }

    let createdItem: ItemReport;

    if (isFirebaseConfigured) {
      try {
        createdItem = await insertFirestoreItem({
          type: input.type,
          title: input.title,
          category: input.category,
          description: input.description,
          brand: input.brand,
          color: input.color,
          images: finalImages,
          location: input.location,
          locationDetails: input.locationDetails,
          storageLocation: input.storageLocation,
          date: input.date,
          approximateTime: input.approximateTime,
          anonymous: input.anonymous,
          preferredContact: input.preferredContact,
          reporterId,
          reporterName: input.anonymous
            ? 'Anonymous Student'
            : user?.fullName || 'Campus Student',
          reporterAvatar: input.anonymous ? '' : user?.avatarUrl || '',
          reporterDepartment: input.anonymous
            ? 'Verified Student'
            : user?.department || 'General',
        });
        insertFirestoreActivityLog({
          userId: reporterId,
          action: `reported_${input.type}_item`,
          entityType: `${input.type}_item`,
          details: `Reported ${input.type} item: ${input.title}`,
        });
      } catch (dbErr) {
        await removeFromBucket('item-images', uploadedPaths);
        throw dbErr;
      }
    } else {
      createdItem = {
        ...input,
        id: generateId('item'),
        images: finalImages,
        reporterId,
        reporterName: input.anonymous
          ? 'Anonymous Student'
          : user?.fullName || 'Campus Student',
        reporterAvatar: input.anonymous ? '' : user?.avatarUrl || '',
        reporterDepartment: input.anonymous
          ? 'Verified Student'
          : user?.department || 'General',
        status: 'active',
        createdAt: new Date().toISOString(),
        views: 1,
      };
      setItems((prev) => [createdItem, ...prev]);
    }

    const nextItems = [createdItem, ...items];
    const newMatches = computeSmartMatches(nextItems, dismissedMatches, 65).filter(
      (m) => m.lostItem.id === createdItem.id || m.foundItem.id === createdItem.id
    );

    if (newMatches.length > 0) {
      const top = newMatches[0];
      const otherItem = createdItem.type === 'lost' ? top.foundItem : top.lostItem;
      await pushNotification({
        userId: reporterId,
        type: 'match',
        title: `${top.score}% Smart Match Found`,
        message: `Your ${createdItem.type} report "${createdItem.title}" matches "${otherItem.title}".`,
        link: '/dashboard/matches',
      });
      if (otherItem.reporterId && otherItem.reporterId !== reporterId) {
        await pushNotification({
          userId: otherItem.reporterId,
          type: 'match',
          title: `${top.score}% Smart Match Found`,
          message: `A new ${createdItem.type} report "${createdItem.title}" matches your "${otherItem.title}".`,
          link: '/dashboard/matches',
        });
      }
    }

    return createdItem;
  };

  const updateItemReport = async (
    itemId: string,
    type: ReportType,
    updates: Partial<NewItemInput> & { status?: ItemStatus }
  ) => {
    if (isFirebaseConfigured) {
      await updateFirestoreItem(itemId, type, updates);
      return;
    }
    setItems((prev) =>
      prev.map((item) => (item.id === itemId ? { ...item, ...updates } : item))
    );
  };

  const updateItemStatus = async (itemId: string, status: ItemStatus) => {
    const target = items.find((i) => i.id === itemId);
    if (isFirebaseConfigured && target) {
      await updateFirestoreItemStatus(itemId, target.type, status);
      return;
    }
    setItems((prev) =>
      prev.map((item) => (item.id === itemId ? { ...item, status } : item))
    );
  };

  const deleteItemReport = async (itemId: string) => {
    const target = items.find((i) => i.id === itemId);
    if (isFirebaseConfigured && target) {
      await deleteFirestoreItem(itemId, target.type);
      return;
    }
    setItems((prev) => prev.filter((item) => item.id !== itemId));
  };

  const incrementItemViews = (itemId: string) => {
    const target = items.find((i) => i.id === itemId);
    if (isFirebaseConfigured && target) {
      incrementFirestoreItemViews(itemId, target.type);
      return;
    }
    setItems((prev) =>
      prev.map((item) =>
        item.id === itemId ? { ...item, views: item.views + 1 } : item
      )
    );
  };

  const toggleSaveItem = async (itemId: string) => {
    const isAlreadySaved = savedItemIds.includes(itemId);
    const target = items.find((i) => i.id === itemId);

    setSavedItemIds((prev) =>
      isAlreadySaved ? prev.filter((id) => id !== itemId) : [...prev, itemId]
    );

    if (isFirebaseConfigured && user && target) {
      await toggleFirestoreSavedItem(user.id, itemId, target.type, isAlreadySaved);
    }
  };

  const dismissMatch = async (matchId: string) => {
    setDismissedMatches((prev) => [...prev, matchId]);
    if (isFirebaseConfigured) {
      await dismissFirestoreMatch(matchId);
    }
  };

  const createRecoveryRequest = async (
    item: ItemReport,
    proofDescription: string,
    proofFile?: File | null,
    identifyingCharacteristics = ''
  ): Promise<RecoveryRequest> => {
    const requesterId = auth?.currentUser?.uid || user?.id || 'user_student_1';
    let proofImageUrl: string | undefined;

    if (proofFile) {
      proofImageUrl = await uploadToBucket('ownership-proofs', proofFile, requesterId);
    }

    if (isFirebaseConfigured) {
      const created = await insertFirestoreRecoveryRequest({
        itemId: item.id,
        itemTitle: item.title,
        itemImage: item.images[0] || '',
        itemType: item.type,
        itemLocation: item.location,
        requesterId,
        requesterName: user?.fullName || 'Campus Student',
        requesterAvatar: user?.avatarUrl || '',
        requesterStudentId: user?.studentId || '',
        requesterDepartment: user?.department || 'General',
        ownerId: item.reporterId,
        ownerName: item.reporterName,
        proofDescription,
        identifyingCharacteristics,
        proofImageUrl,
        proofStatus: 'submitted',
        status: 'pending',
        handoverConfirmedByOwner: false,
      });

      await pushNotification({
        userId: item.reporterId,
        type: 'recovery_request',
        title: 'New Recovery Request',
        message: `${created.requesterName} submitted ownership proof for "${item.title}".`,
        link: '/dashboard/requests',
      });
      return created;
    }

    const req: RecoveryRequest = {
      id: generateId('req'),
      itemId: item.id,
      itemTitle: item.title,
      itemImage: item.images[0] || '',
      itemType: item.type,
      itemLocation: item.location,
      requesterId,
      requesterName: user?.fullName || 'Campus Student',
      requesterAvatar: user?.avatarUrl || '',
      requesterStudentId: user?.studentId || 'STU-0000',
      requesterDepartment: user?.department || 'General',
      ownerId: item.reporterId,
      ownerName: item.reporterName,
      proofDescription,
      identifyingCharacteristics,
      proofImageUrl,
      proofStatus: 'submitted',
      status: 'pending',
      handoverConfirmedByOwner: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setRequests((prev) => [req, ...prev]);

    await pushNotification({
      userId: item.reporterId,
      type: 'recovery_request',
      title: 'New Recovery Request',
      message: `${req.requesterName} submitted ownership proof for "${item.title}".`,
      link: '/dashboard/requests',
    });

    return req;
  };

  const updateRecoveryRequestStatus = async (
    requestId: string,
    status: RecoveryStatus,
    notes?: string,
    handoverConfirmedByOwner?: boolean
  ) => {
    const target = requests.find((r) => r.id === requestId);
    if (!target) return;

    if (isFirebaseConfigured) {
      await updateFirestoreRecoveryRequest(
        requestId,
        status,
        notes,
        handoverConfirmedByOwner
      );
    } else {
      setRequests((prev) =>
        prev.map((r) =>
          r.id === requestId
            ? {
                ...r,
                status,
                notes: notes ?? r.notes,
                handoverConfirmedByOwner:
                  handoverConfirmedByOwner ?? r.handoverConfirmedByOwner,
                proofStatus:
                  status === 'approved' ||
                  status === 'handover_pending' ||
                  status === 'completed'
                    ? 'verified'
                    : status === 'info_requested'
                      ? 'needs_info'
                      : r.proofStatus,
                updatedAt: new Date().toISOString(),
              }
            : r
        )
      );
    }

    if (status === 'completed') {
      await updateItemStatus(target.itemId, 'recovered');
      await pushNotification({
        userId: target.requesterId,
        type: 'item_recovered',
        title: 'Item Marked as Recovered',
        message: `"${target.itemTitle}" has been handed over and marked as recovered.`,
        link: '/dashboard/requests',
      });
    } else if (status === 'approved') {
      await updateItemStatus(target.itemId, 'matched');
      await pushNotification({
        userId: target.requesterId,
        type: 'request_approved',
        title: 'Recovery Request Approved',
        message: `Your claim for "${target.itemTitle}" was approved! Arrange handover via chat.`,
        link: '/dashboard/requests',
      });
    } else if (status === 'rejected') {
      await pushNotification({
        userId: target.requesterId,
        type: 'request_rejected',
        title: 'Recovery Request Rejected',
        message: `Your claim for "${target.itemTitle}" was not approved.`,
        link: '/dashboard/requests',
      });
    } else if (status === 'info_requested') {
      await pushNotification({
        userId: target.requesterId,
        type: 'recovery_request',
        title: 'More Info Requested',
        message: `The reporter asked for additional proof for "${target.itemTitle}".`,
        link: '/dashboard/requests',
      });
    }
  };

  const startOrGetConversation = (
    otherUserId: string,
    otherUserInfo: { name: string; avatar: string; department: string },
    item?: { id: string; title: string }
  ): Conversation => {
    const currentId = auth?.currentUser?.uid || user?.id || 'user_student_1';
    const pairKey = [currentId, otherUserId].sort().join('__');
    const convId = item ? `${pairKey}__${item.id}` : pairKey;

    const existing = conversations.find((c) =>
      isFirebaseConfigured
        ? c.id === convId
        : c.participantIds.includes(currentId) &&
          c.participantIds.includes(otherUserId) &&
          (!item || c.itemId === item.id)
    );
    if (existing) return existing;

    const newConv: Conversation = {
      id: isFirebaseConfigured ? convId : generateId('conv'),
      participantIds: [currentId, otherUserId],
      participants: {
        [currentId]: {
          name: user?.fullName || 'Campus Student',
          avatar: user?.avatarUrl || '',
          department: user?.department || 'General',
          online: true,
        },
        [otherUserId]: {
          name: otherUserInfo.name,
          avatar: otherUserInfo.avatar,
          department: otherUserInfo.department,
          online: true,
        },
      },
      itemId: item?.id,
      itemTitle: item?.title,
      lastMessage: item ? `Started conversation about ${item.title}` : 'New conversation',
      lastMessageAt: new Date().toISOString(),
      unreadCount: {
        [currentId]: 0,
        [otherUserId]: 0,
      },
    };

    if (isFirebaseConfigured) {
      upsertFirestoreConversation(newConv).catch(() => {});
    } else {
      setConversations((prev) => [newConv, ...prev]);
    }
    return newConv;
  };

  const sendMessage = async (
    conversationId: string,
    text: string,
    imageUrl?: string,
    imageFile?: File | null
  ) => {
    const senderId = auth?.currentUser?.uid || user?.id || 'user_student_1';
    const conv = conversations.find((c) => c.id === conversationId);
    const otherIds =
      conv?.participantIds.filter((id) => id !== senderId) || [];

    let finalImageUrl = imageUrl;
    if (imageFile) {
      finalImageUrl = await uploadToBucket('item-images', imageFile, senderId);
    }

    if (isFirebaseConfigured) {
      await insertFirestoreMessage(
        {
          conversationId,
          senderId,
          text,
          imageUrl: finalImageUrl,
          read: false,
        },
        otherIds
      );
      for (const pid of otherIds) {
        await pushNotification({
          userId: pid,
          type: 'message',
          title: `New message from ${user?.fullName || 'Student'}`,
          message: text || 'Sent an image attachment',
          link: '/dashboard/messages',
        });
      }
      return;
    }

    const now = new Date().toISOString();
    const newMsg: ChatMessage = {
      id: generateId('msg'),
      conversationId,
      senderId,
      text,
      imageUrl: finalImageUrl,
      createdAt: now,
      read: false,
    };
    setMessages((prev) => [...prev, newMsg]);

    setConversations((prev) =>
      prev.map((c) => {
        if (c.id !== conversationId) return c;
        const nextUnread = { ...c.unreadCount };
        for (const pid of c.participantIds) {
          if (pid !== senderId) {
            nextUnread[pid] = (nextUnread[pid] || 0) + 1;
            pushNotification({
              userId: pid,
              type: 'message',
              title: `New message from ${user?.fullName || 'Student'}`,
              message: text || 'Sent an image attachment',
              link: '/dashboard/messages',
            });
          }
        }
        return {
          ...c,
          lastMessage: text || 'Photo attachment',
          lastMessageAt: now,
          unreadCount: nextUnread,
        };
      })
    );
  };

  const markConversationRead = async (conversationId: string) => {
    const currentId = auth?.currentUser?.uid || user?.id || 'user_student_1';
    if (isFirebaseConfigured && user) {
      await markFirestoreConversationRead(conversationId, currentId);
      return;
    }
    setConversations((prev) =>
      prev.map((c) =>
        c.id === conversationId
          ? { ...c, unreadCount: { ...c.unreadCount, [currentId]: 0 } }
          : c
      )
    );
    setMessages((prev) =>
      prev.map((m) =>
        m.conversationId === conversationId && m.senderId !== currentId
          ? { ...m, read: true }
          : m
      )
    );
  };

  const markNotificationRead = async (notificationId: string) => {
    if (isFirebaseConfigured) {
      await markFirestoreNotificationRead(notificationId);
      return;
    }
    setNotifications((prev) =>
      prev.map((n) => (n.id === notificationId ? { ...n, read: true } : n))
    );
  };

  const markAllNotificationsRead = async () => {
    if (!user) return;
    if (isFirebaseConfigured) {
      await markAllFirestoreNotificationsRead(user.id);
      return;
    }
    setNotifications((prev) =>
      prev.map((n) =>
        n.userId === user.id || n.userId === 'all' ? { ...n, read: true } : n
      )
    );
  };

  const deleteNotification = async (notificationId: string) => {
    if (isFirebaseConfigured) {
      await deleteFirestoreNotification(notificationId);
      return;
    }
    setNotifications((prev) => prev.filter((n) => n.id !== notificationId));
  };

  const createAnnouncement = async (
    title: string,
    message: string,
    priority: 'normal' | 'important' = 'normal'
  ) => {
    if (!title.trim() || !message.trim()) return;
    if (isFirebaseConfigured && user) {
      await insertFirestoreAnnouncement({
        authorId: user.id,
        title: title.trim(),
        message: message.trim(),
        priority,
      });
      return;
    }
    const localAnn: Announcement = {
      id: generateId('ann'),
      title: title.trim(),
      message: message.trim(),
      priority,
      createdAt: new Date().toISOString(),
    };
    setAnnouncements((prev) => [localAnn, ...prev]);
  };

  const addCategory = async (name: string, icon = 'Tag') => {
    if (!name.trim()) return;
    if (isFirebaseConfigured) {
      await insertFirestoreCategory(name.trim(), icon);
      return;
    }
    setCategories((prev) => [
      ...prev,
      { id: generateId('cat'), name: name.trim(), icon },
    ]);
  };

  const removeCategory = async (id: string) => {
    if (isFirebaseConfigured) {
      await deleteFirestoreCategory(id);
      return;
    }
    setCategories((prev) => prev.filter((c) => c.id !== id));
  };

  const addLocation = async (name: string, zone: string) => {
    if (!name.trim()) return;
    if (isFirebaseConfigured) {
      await insertFirestoreLocation(name.trim(), zone.trim() || 'Campus');
      return;
    }
    setLocations((prev) => [
      ...prev,
      { id: generateId('loc'), name: name.trim(), zone: zone.trim() || 'Campus' },
    ]);
  };

  const removeLocation = async (id: string) => {
    if (isFirebaseConfigured) {
      await deleteFirestoreLocation(id);
      return;
    }
    setLocations((prev) => prev.filter((l) => l.id !== id));
  };

  const submitComplaint = async (
    item: ItemReport,
    reason: string,
    details: string
  ) => {
    const reporterId = auth?.currentUser?.uid || user?.id || 'user_student_1';
    if (isFirebaseConfigured) {
      await insertFirestoreReport({
        itemId: item.id,
        itemTitle: item.title,
        reporterId,
        reporterName: user?.fullName || 'Campus Student',
        reason,
        details,
      });
      return;
    }

    const complaint: ComplaintReport = {
      id: generateId('comp'),
      itemId: item.id,
      itemTitle: item.title,
      reporterId,
      reporterName: user?.fullName || 'Campus Student',
      reason,
      details,
      status: 'open',
      createdAt: new Date().toISOString(),
    };
    setComplaints((prev) => [complaint, ...prev]);
  };

  const updateComplaintStatus = async (
    complaintId: string,
    status: 'open' | 'resolved' | 'dismissed'
  ) => {
    if (isFirebaseConfigured) {
      await updateFirestoreReportStatus(complaintId, status);
      return;
    }
    setComplaints((prev) =>
      prev.map((c) => (c.id === complaintId ? { ...c, status } : c))
    );
  };

  return (
    <AppDataContext.Provider
      value={{
        items,
        requests,
        conversations,
        messages,
        notifications: userNotifications,
        savedItemIds,
        categories,
        locations,
        complaints,
        allUsers: mergedUsers,
        smartMatches,
        announcements,
        activityLogs,
        unreadMessagesCount,
        unreadNotificationsCount,
        dataLoading,
        dataError,
        createItemReport,
        updateItemReport,
        updateItemStatus,
        deleteItemReport,
        incrementItemViews,
        toggleSaveItem,
        dismissMatch,
        createRecoveryRequest,
        updateRecoveryRequestStatus,
        startOrGetConversation,
        sendMessage,
        markConversationRead,
        markNotificationRead,
        markAllNotificationsRead,
        deleteNotification,
        createAnnouncement,
        addCategory,
        removeCategory,
        addLocation,
        removeLocation,
        submitComplaint,
        updateComplaintStatus,
      }}
    >
      {children}
    </AppDataContext.Provider>
  );
}

export function useAppData() {
  const ctx = useContext(AppDataContext);
  if (!ctx) {
    throw new Error('useAppData must be used within an AppDataProvider');
  }
  return ctx;
}
