import {
  deleteObject,
  getDownloadURL,
  ref,
  uploadBytesResumable,
} from 'firebase/storage';
import { auth, isFirebaseConfigured, storage } from '../lib/firebase';
import { fileToDataUrl, generateId } from '../lib/utils';

export type StorageBucket = 'item-images' | 'profile-images' | 'ownership-proofs';

const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export function validateImageFile(file: File): string | null {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    return `"${file.name}" is not a supported image type (use JPG, PNG, WebP, or GIF).`;
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return `"${file.name}" exceeds the 5 MB file size limit.`;
  }
  return null;
}

function createUniqueFileName(file: File): string {
  const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const uuid =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID()
      : generateId('img');
  return `${Date.now()}-${uuid}.${ext}`;
}

export interface UploadResult {
  url: string;
  path: string;
}

/**
 * Verifies the active Firebase Auth user, validates the file,
 * and uploads it into `<bucket>/<auth.currentUser.uid>/<unique-filename>`
 * with real upload progress via `uploadBytesResumable`.
 */
export async function uploadToBucketWithPath(
  bucket: StorageBucket,
  file: File,
  _fallbackUserId?: string,
  onProgress?: (percent: number) => void
): Promise<UploadResult> {
  const validationError = validateImageFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  onProgress?.(5);

  if (!isFirebaseConfigured || !storage || !auth) {
    const dataUrl = await fileToDataUrl(
      file,
      bucket === 'profile-images' ? 400 : 960
    );
    onProgress?.(100);
    return { url: dataUrl, path: '' };
  }

  const currentUser = auth.currentUser;
  if (!currentUser) {
    throw new Error('Please log in before uploading images.');
  }

  const filePath = `${bucket}/${currentUser.uid}/${createUniqueFileName(file)}`;
  const storageRef = ref(storage, filePath);

  return new Promise<UploadResult>((resolve, reject) => {
    const uploadTask = uploadBytesResumable(storageRef, file, {
      contentType: file.type,
      cacheControl: 'public,max-age=3600',
    });

    uploadTask.on(
      'state_changed',
      (snapshot) => {
        const pct = Math.round(
          (snapshot.bytesTransferred / Math.max(1, snapshot.totalBytes)) * 100
        );
        onProgress?.(pct);
      },
      (err) => {
        if (err.code === 'storage/unauthorized') {
          reject(
            new Error(
              `Storage upload blocked by Firebase Storage Rules on "${bucket}". Deploy storage.rules to allow authenticated uploads to ${bucket}/{userId}/.`
            )
          );
          return;
        }
        reject(new Error(`Storage upload failed: ${err.message}`));
      },
      async () => {
        try {
          if (bucket === 'ownership-proofs') {
            // Private path stored in Firestore; authorized users retrieve via getDownloadURL
            resolve({ url: filePath, path: filePath });
          } else {
            const downloadUrl = await getDownloadURL(uploadTask.snapshot.ref);
            resolve({ url: downloadUrl, path: filePath });
          }
        } catch (urlErr) {
          reject(
            urlErr instanceof Error
              ? urlErr
              : new Error('Failed to retrieve uploaded image URL.')
          );
        }
      }
    );
  });
}

export async function uploadToBucket(
  bucket: StorageBucket,
  file: File,
  fallbackUserId?: string,
  onProgress?: (percent: number) => void
): Promise<string> {
  const result = await uploadToBucketWithPath(
    bucket,
    file,
    fallbackUserId,
    onProgress
  );
  return result.url;
}

/**
 * Cleans up uploaded Firebase Storage files if a subsequent Firestore write fails.
 */
export async function removeFromBucket(
  _bucket: StorageBucket,
  paths: string[]
): Promise<void> {
  if (!isFirebaseConfigured || !storage || paths.length === 0) return;
  const cleanPaths = paths.filter(Boolean);
  await Promise.all(
    cleanPaths.map((p) => deleteObject(ref(storage!, p)).catch(() => {}))
  );
}

/**
 * Retrieves a download URL for private ownership proof documents
 * (enforced by Firebase Storage Security Rules).
 */
export async function getSignedProofUrl(pathOrUrl: string): Promise<string> {
  if (!pathOrUrl) return '';
  if (pathOrUrl.startsWith('data:') || pathOrUrl.startsWith('http')) {
    return pathOrUrl;
  }
  if (!isFirebaseConfigured || !storage) return pathOrUrl;

  try {
    return await getDownloadURL(ref(storage, pathOrUrl));
  } catch {
    return '';
  }
}
