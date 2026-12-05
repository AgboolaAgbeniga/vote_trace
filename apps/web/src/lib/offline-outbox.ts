"use client";

import type {
  LocationVerificationStatus,
  ManualTallyInput,
  SubmissionMethod,
} from "@votetrace/shared";

export interface OfflineOutboxItem {
  localId: string;
  createdAt: string;
  status: "SAVED_ON_DEVICE" | "UPLOADING" | "RETRY_REQUIRED";
  lastError?: string;
  electionId: string;
  electionTitle: string;
  pollingUnitId: string;
  pollingUnitCode: string;
  usedSavedPollingUnit: boolean;
  method: SubmissionMethod;
  manualTally: ManualTallyInput | null;
  locationStatus: LocationVerificationStatus;
  distanceToPuMeters: number | null;
  consentVersion: string | null;
  acknowledgeWarnings: boolean;
  files: Array<{
    fileName: string;
    mimeType: string;
    sha256Hex: string;
    qualityWarnings: string[];
    blob: Blob;
  }>;
}

const DB_NAME = "votetrace_outbox_v1";
const STORE_NAME = "pending_submissions";

function openOutboxDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = window.indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "localId" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveToOfflineOutbox(
  item: OfflineOutboxItem
): Promise<void> {
  if (typeof window === "undefined" || !("indexedDB" in window)) return;
  const db = await openOutboxDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).put(item);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function listOfflineOutbox(): Promise<OfflineOutboxItem[]> {
  if (typeof window === "undefined" || !("indexedDB" in window)) return [];
  const db = await openOutboxDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readonly");
    const req = tx.objectStore(STORE_NAME).getAll();
    req.onsuccess = () => resolve((req.result as OfflineOutboxItem[]) ?? []);
    req.onerror = () => reject(req.error);
  });
}

export async function removeFromOfflineOutbox(localId: string): Promise<void> {
  if (typeof window === "undefined" || !("indexedDB" in window)) return;
  const db = await openOutboxDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).delete(localId);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}
