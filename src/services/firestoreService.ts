import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  increment,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import { INITIAL_CATEGORIES, INITIAL_LOCATIONS } from '../data/seedData';
import { auth, db } from '../lib/firebase';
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

function assertDb() {
  if (!db) throw new Error('Cloud Firestore is not configured.');
  return db;
}

// ---------------------------------------------------------------------------
// Error Formatter
// ---------------------------------------------------------------------------

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function formatFirestoreError(context: string, err: any): Error {
  const code = err?.code || null;
  const message = err?.message || String(err);
  console.error(`[Firestore Error: ${context}]`, { code, message, err });

  if (code === 'permission-denied') {
    return new Error(
      `Permission denied by Firestore Security Rules (${context}). Make sure you are signed in and firestore.rules are deployed.`
    );
  }
  if (code === 'unavailable') {
    return new Error('Firestore is temporarily unavailable. Please retry.');
  }
  return new Error(code ? `${message} (${code})` : message);
}

// ---------------------------------------------------------------------------
// Users Collection
// ---------------------------------------------------------------------------

export function subscribeToUsers(
  onData: (users: UserProfile[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const firestore = assertDb();
  return onSnapshot(
    collection(firestore, 'users'),
    (snap) => {
      const list = snap.docs.map((d) => ({
        ...(d.data() as UserProfile),
        id: d.id,
      }));
      onData(list);
    },
    (err) => onError?.(formatFirestoreError('subscribe_users', err))
  );
}

// ---------------------------------------------------------------------------
// Lost & Found Items Collections (`lost_items`, `found_items`)
// ---------------------------------------------------------------------------

export function subscribeToItems(
  onData: (items: ItemReport[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const firestore = assertDb();
  let lostList: ItemReport[] = [];
  let foundList: ItemReport[] = [];

  const emit = () => {
    const merged = [...lostList, ...foundList].sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt)
    );
    onData(merged);
  };

  const unsubLost = onSnapshot(
    query(collection(firestore, 'lost_items'), orderBy('createdAt', 'desc')),
    (snap) => {
      lostList = snap.docs.map((d) => ({
        ...(d.data() as ItemReport),
        id: d.id,
        type: 'lost',
      }));
      emit();
    },
    (err) => onError?.(formatFirestoreError('subscribe_lost_items', err))
  );

  const unsubFound = onSnapshot(
    query(collection(firestore, 'found_items'), orderBy('createdAt', 'desc')),
    (snap) => {
      foundList = snap.docs.map((d) => ({
        ...(d.data() as ItemReport),
        id: d.id,
        type: 'found',
      }));
      emit();
    },
    (err) => onError?.(formatFirestoreError('subscribe_found_items', err))
  );

  return () => {
    unsubLost();
    unsubFound();
  };
}

export async function insertFirestoreItem(
  input: Omit<ItemReport, 'id' | 'createdAt' | 'views' | 'status'>
): Promise<ItemReport> {
  const firestore = assertDb();
  const currentUser = auth?.currentUser;
  if (!currentUser) {
    throw new Error('Please log in before publishing a report.');
  }

  const colName = input.type === 'lost' ? 'lost_items' : 'found_items';
  const nowIso = new Date().toISOString();

  const docPayload: Omit<ItemReport, 'id'> & { updatedAt: string } = {
    ...input,
    reporterId: currentUser.uid,
    reporterName: input.anonymous
      ? 'Anonymous Student'
      : input.reporterName || currentUser.displayName || 'Campus Student',
    reporterAvatar: input.anonymous ? '' : input.reporterAvatar || '',
    reporterDepartment: input.anonymous
      ? 'Verified Student'
      : input.reporterDepartment || 'General',
    status: 'active',
    views: 1,
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  try {
    const docRef = await addDoc(collection(firestore, colName), docPayload);
    return {
      ...docPayload,
      id: docRef.id,
    };
  } catch (err) {
    throw formatFirestoreError(`insert_${colName}`, err);
  }
}

export async function updateFirestoreItem(
  itemId: string,
  type: ReportType,
  updates: Partial<ItemReport>
) {
  const firestore = assertDb();
  const colName = type === 'lost' ? 'lost_items' : 'found_items';
  try {
    await updateDoc(doc(firestore, colName, itemId), {
      ...updates,
      updatedAt: new Date().toISOString(),
    });
  } catch (err) {
    throw formatFirestoreError(`update_${colName}`, err);
  }
}

export async function deleteFirestoreItem(itemId: string, type: ReportType) {
  const firestore = assertDb();
  const colName = type === 'lost' ? 'lost_items' : 'found_items';
  try {
    await deleteDoc(doc(firestore, colName, itemId));
  } catch (err) {
    throw formatFirestoreError(`delete_${colName}`, err);
  }
}

export async function incrementFirestoreItemViews(
  itemId: string,
  type: ReportType
) {
  const firestore = assertDb();
  const colName = type === 'lost' ? 'lost_items' : 'found_items';
  await updateDoc(doc(firestore, colName, itemId), {
    views: increment(1),
  }).catch(() => {});
}

// ---------------------------------------------------------------------------
// Matches Collection (`matches`)
// ---------------------------------------------------------------------------

export function subscribeToDismissedMatches(
  onData: (ids: string[]) => void
): Unsubscribe {
  const firestore = assertDb();
  return onSnapshot(
    query(collection(firestore, 'matches'), where('dismissed', '==', true)),
    (snap) => {
      onData(snap.docs.map((d) => d.id));
    }
  );
}

export async function syncFirestoreMatches(matches: SmartMatch[]) {
  const firestore = assertDb();
  if (matches.length === 0) return;
  const batch = writeBatch(firestore);
  for (const m of matches.slice(0, 20)) {
    const ref = doc(firestore, 'matches', m.id);
    batch.set(
      ref,
      {
        lostItemId: m.lostItem.id,
        foundItemId: m.foundItem.id,
        lostReporterId: m.lostItem.reporterId,
        foundReporterId: m.foundItem.reporterId,
        score: m.score,
        locationSimilarity: m.locationSimilarity,
        dateSimilarity: m.dateSimilarity,
        attributes: m.attributes,
        updatedAt: new Date().toISOString(),
      },
      { merge: true }
    );
  }
  await batch.commit().catch(() => {});
}

export async function dismissFirestoreMatch(matchId: string) {
  const firestore = assertDb();
  await setDoc(
    doc(firestore, 'matches', matchId),
    { dismissed: true, status: 'rejected', updatedAt: new Date().toISOString() },
    { merge: true }
  );
}

// ---------------------------------------------------------------------------
// Recovery Requests Collection (`recovery_requests`)
// ---------------------------------------------------------------------------

export function subscribeToRecoveryRequests(
  userId: string,
  isAdmin: boolean,
  onData: (reqs: RecoveryRequest[]) => void
): Unsubscribe {
  const firestore = assertDb();
  if (isAdmin) {
    return onSnapshot(
      query(collection(firestore, 'recovery_requests'), orderBy('createdAt', 'desc')),
      (snap) => {
        onData(
          snap.docs.map((d) => ({ ...(d.data() as RecoveryRequest), id: d.id }))
        );
      }
    );
  }

  let asRequester: RecoveryRequest[] = [];
  let asOwner: RecoveryRequest[] = [];
  const emit = () => {
    const map = new Map<string, RecoveryRequest>();
    for (const r of [...asRequester, ...asOwner]) map.set(r.id, r);
    onData(
      Array.from(map.values()).sort((a, b) =>
        b.createdAt.localeCompare(a.createdAt)
      )
    );
  };

  const u1 = onSnapshot(
    query(
      collection(firestore, 'recovery_requests'),
      where('requesterId', '==', userId)
    ),
    (snap) => {
      asRequester = snap.docs.map((d) => ({
        ...(d.data() as RecoveryRequest),
        id: d.id,
      }));
      emit();
    }
  );
  const u2 = onSnapshot(
    query(
      collection(firestore, 'recovery_requests'),
      where('ownerId', '==', userId)
    ),
    (snap) => {
      asOwner = snap.docs.map((d) => ({
        ...(d.data() as RecoveryRequest),
        id: d.id,
      }));
      emit();
    }
  );
  return () => {
    u1();
    u2();
  };
}

export async function insertFirestoreRecoveryRequest(
  payload: Omit<RecoveryRequest, 'id' | 'createdAt' | 'updatedAt'>
): Promise<RecoveryRequest> {
  const firestore = assertDb();
  const nowIso = new Date().toISOString();
  const full = {
    ...payload,
    createdAt: nowIso,
    updatedAt: nowIso,
  };
  const docRef = await addDoc(collection(firestore, 'recovery_requests'), full);
  return { ...full, id: docRef.id };
}

export async function updateFirestoreRecoveryRequest(
  requestId: string,
  status: RecoveryStatus,
  notes?: string,
  handoverConfirmedByOwner?: boolean
) {
  const firestore = assertDb();
  const proofStatus =
    status === 'approved' ||
    status === 'handover_pending' ||
    status === 'completed'
      ? 'verified'
      : status === 'info_requested'
        ? 'needs_info'
        : undefined;

  const updates: Record<string, unknown> = {
    status,
    updatedAt: new Date().toISOString(),
  };
  if (notes !== undefined) updates.notes = notes;
  if (proofStatus) updates.proofStatus = proofStatus;
  if (handoverConfirmedByOwner !== undefined) {
    updates.handoverConfirmedByOwner = handoverConfirmedByOwner;
  }

  await updateDoc(doc(firestore, 'recovery_requests', requestId), updates);
}

// ---------------------------------------------------------------------------
// Conversations & Messages (`conversations`, `messages`)
// ---------------------------------------------------------------------------

export function subscribeToConversations(
  userId: string,
  onData: (convs: Conversation[]) => void
): Unsubscribe {
  const firestore = assertDb();
  return onSnapshot(
    query(
      collection(firestore, 'conversations'),
      where('participantIds', 'array-contains', userId)
    ),
    (snap) => {
      const list = snap.docs
        .map((d) => ({ ...(d.data() as Conversation), id: d.id }))
        .sort((a, b) => b.lastMessageAt.localeCompare(a.lastMessageAt));
      onData(list);
    }
  );
}

export function subscribeToMessages(
  conversationIds: string[],
  onData: (msgs: ChatMessage[]) => void
): Unsubscribe {
  const firestore = assertDb();
  if (conversationIds.length === 0) {
    onData([]);
    return () => {};
  }

  const unsubs: Unsubscribe[] = [];
  const msgMap = new Map<string, ChatMessage[]>();

  const emit = () => {
    const all = Array.from(msgMap.values())
      .flat()
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    onData(all);
  };

  for (const convId of conversationIds) {
    const u = onSnapshot(
      query(
        collection(firestore, 'messages'),
        where('conversationId', '==', convId)
      ),
      (snap) => {
        msgMap.set(
          convId,
          snap.docs.map((d) => ({ ...(d.data() as ChatMessage), id: d.id }))
        );
        emit();
      }
    );
    unsubs.push(u);
  }

  return () => {
    for (const u of unsubs) u();
  };
}

export async function upsertFirestoreConversation(conv: Conversation) {
  const firestore = assertDb();
  await setDoc(doc(firestore, 'conversations', conv.id), conv, { merge: true });
}

export async function insertFirestoreMessage(
  msg: Omit<ChatMessage, 'id' | 'createdAt'>,
  otherParticipantIds: string[]
) {
  const firestore = assertDb();
  const nowIso = new Date().toISOString();
  const docRef = await addDoc(collection(firestore, 'messages'), {
    ...msg,
    createdAt: nowIso,
  });

  const convRef = doc(firestore, 'conversations', msg.conversationId);
  const unreadUpdates: Record<string, unknown> = {
    lastMessage: msg.text || 'Photo attachment',
    lastMessageAt: nowIso,
  };
  for (const pid of otherParticipantIds) {
    unreadUpdates[`unreadCount.${pid}`] = increment(1);
  }
  await updateDoc(convRef, unreadUpdates).catch(() => {});

  return { ...msg, id: docRef.id, createdAt: nowIso };
}

export async function markFirestoreConversationRead(
  conversationId: string,
  userId: string
) {
  const firestore = assertDb();
  await updateDoc(doc(firestore, 'conversations', conversationId), {
    [`unreadCount.${userId}`]: 0,
  }).catch(() => {});

  const q = query(
    collection(firestore, 'messages'),
    where('conversationId', '==', conversationId),
    where('read', '==', false)
  );
  const snap = await getDocs(q);
  const batch = writeBatch(firestore);
  snap.docs.forEach((d) => {
    if ((d.data() as ChatMessage).senderId !== userId) {
      batch.update(d.ref, { read: true });
    }
  });
  await batch.commit().catch(() => {});
}

// ---------------------------------------------------------------------------
// Notifications (`notifications`)
// ---------------------------------------------------------------------------

export function subscribeToNotifications(
  userId: string,
  onData: (notifs: AppNotification[]) => void
): Unsubscribe {
  const firestore = assertDb();
  return onSnapshot(
    query(collection(firestore, 'notifications'), where('userId', '==', userId)),
    (snap) => {
      const list = snap.docs
        .map((d) => ({ ...(d.data() as AppNotification), id: d.id }))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      onData(list);
    }
  );
}

export async function insertFirestoreNotification(
  notif: Omit<AppNotification, 'id' | 'read' | 'createdAt'>
) {
  const firestore = assertDb();
  await addDoc(collection(firestore, 'notifications'), {
    ...notif,
    read: false,
    createdAt: new Date().toISOString(),
  });
}

export async function markFirestoreNotificationRead(id: string) {
  const firestore = assertDb();
  await updateDoc(doc(firestore, 'notifications', id), { read: true });
}

export async function markAllFirestoreNotificationsRead(userId: string) {
  const firestore = assertDb();
  const snap = await getDocs(
    query(
      collection(firestore, 'notifications'),
      where('userId', '==', userId),
      where('read', '==', false)
    )
  );
  const batch = writeBatch(firestore);
  snap.docs.forEach((d) => batch.update(d.ref, { read: true }));
  await batch.commit();
}

export async function deleteFirestoreNotification(id: string) {
  const firestore = assertDb();
  await deleteDoc(doc(firestore, 'notifications', id));
}

// ---------------------------------------------------------------------------
// Saved Items (`saved_items`)
// ---------------------------------------------------------------------------

export function subscribeToSavedItems(
  userId: string,
  onData: (itemIds: string[]) => void
): Unsubscribe {
  const firestore = assertDb();
  return onSnapshot(
    query(collection(firestore, 'saved_items'), where('userId', '==', userId)),
    (snap) => {
      onData(snap.docs.map((d) => String(d.data().itemId)));
    }
  );
}

export async function toggleFirestoreSavedItem(
  userId: string,
  itemId: string,
  itemType: ReportType,
  currentlySaved: boolean
) {
  const firestore = assertDb();
  const docRef = doc(firestore, 'saved_items', `${userId}__${itemId}`);
  if (currentlySaved) {
    await deleteDoc(docRef);
  } else {
    await setDoc(docRef, {
      userId,
      itemId,
      itemType,
      createdAt: new Date().toISOString(),
    });
  }
}

// ---------------------------------------------------------------------------
// Categories, Campus Locations, Reports, Announcements, Activity Logs
// ---------------------------------------------------------------------------

export function subscribeToCategories(
  onData: (cats: CategoryItem[]) => void
): Unsubscribe {
  const firestore = assertDb();
  return onSnapshot(collection(firestore, 'categories'), async (snap) => {
    if (snap.empty) {
      // Seed defaults once if collection is empty and user is signed in
      if (auth?.currentUser) {
        const batch = writeBatch(firestore);
        for (const c of INITIAL_CATEGORIES) {
          batch.set(doc(firestore, 'categories', c.id), c);
        }
        await batch.commit().catch(() => {});
      }
      onData(INITIAL_CATEGORIES);
      return;
    }
    onData(
      snap.docs
        .map((d) => ({ ...(d.data() as CategoryItem), id: d.id }))
        .sort((a, b) => a.name.localeCompare(b.name))
    );
  });
}

export async function insertFirestoreCategory(name: string, icon = 'Tag') {
  const firestore = assertDb();
  const docRef = await addDoc(collection(firestore, 'categories'), {
    name,
    icon,
    createdAt: new Date().toISOString(),
  });
  return { id: docRef.id, name, icon };
}

export async function deleteFirestoreCategory(id: string) {
  const firestore = assertDb();
  await deleteDoc(doc(firestore, 'categories', id));
}

export function subscribeToLocations(
  onData: (locs: CampusLocation[]) => void
): Unsubscribe {
  const firestore = assertDb();
  return onSnapshot(collection(firestore, 'campus_locations'), async (snap) => {
    if (snap.empty) {
      if (auth?.currentUser) {
        const batch = writeBatch(firestore);
        for (const l of INITIAL_LOCATIONS) {
          batch.set(doc(firestore, 'campus_locations', l.id), l);
        }
        await batch.commit().catch(() => {});
      }
      onData(INITIAL_LOCATIONS);
      return;
    }
    onData(
      snap.docs
        .map((d) => ({ ...(d.data() as CampusLocation), id: d.id }))
        .sort((a, b) => a.name.localeCompare(b.name))
    );
  });
}

export async function insertFirestoreLocation(name: string, zone: string) {
  const firestore = assertDb();
  const payload = {
    name,
    zone,
    mapX: 50,
    mapY: 50,
    createdAt: new Date().toISOString(),
  };
  const docRef = await addDoc(collection(firestore, 'campus_locations'), payload);
  return { id: docRef.id, ...payload };
}

export async function deleteFirestoreLocation(id: string) {
  const firestore = assertDb();
  await deleteDoc(doc(firestore, 'campus_locations', id));
}

export function subscribeToReports(
  userId: string,
  isAdmin: boolean,
  onData: (reports: ComplaintReport[]) => void
): Unsubscribe {
  const firestore = assertDb();
  const q = isAdmin
    ? query(collection(firestore, 'reports'), orderBy('createdAt', 'desc'))
    : query(collection(firestore, 'reports'), where('reporterId', '==', userId));

  return onSnapshot(q, (snap) => {
    onData(
      snap.docs.map((d) => ({ ...(d.data() as ComplaintReport), id: d.id }))
    );
  });
}

export async function insertFirestoreReport(
  payload: Omit<ComplaintReport, 'id' | 'createdAt' | 'status'>
) {
  const firestore = assertDb();
  await addDoc(collection(firestore, 'reports'), {
    ...payload,
    status: 'open',
    createdAt: new Date().toISOString(),
  });
}

export async function updateFirestoreReportStatus(
  id: string,
  status: 'open' | 'resolved' | 'dismissed'
) {
  const firestore = assertDb();
  await updateDoc(doc(firestore, 'reports', id), { status });
}

export function subscribeToAnnouncements(
  onData: (list: Announcement[]) => void
): Unsubscribe {
  const firestore = assertDb();
  return onSnapshot(
    query(collection(firestore, 'announcements'), orderBy('createdAt', 'desc')),
    (snap) => {
      onData(snap.docs.map((d) => ({ ...(d.data() as Announcement), id: d.id })));
    }
  );
}

export async function insertFirestoreAnnouncement(
  payload: Omit<Announcement, 'id' | 'createdAt'> & { authorId: string }
) {
  const firestore = assertDb();
  await addDoc(collection(firestore, 'announcements'), {
    ...payload,
    createdAt: new Date().toISOString(),
  });
}

export async function insertFirestoreActivityLog(
  payload: Omit<ActivityLog, 'id' | 'createdAt'>
) {
  const firestore = assertDb();
  await addDoc(collection(firestore, 'activity_logs'), {
    ...payload,
    createdAt: serverTimestamp(),
    createdAtIso: new Date().toISOString(),
  }).catch(() => {});
}

// Keep unused-import-free convenience helper for status updates
export async function updateFirestoreItemStatus(
  itemId: string,
  type: ReportType,
  status: ItemStatus
) {
  await updateFirestoreItem(itemId, type, { status });
}
