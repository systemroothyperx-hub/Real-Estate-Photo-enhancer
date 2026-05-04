export type AutoenhanceRecordStatus =
  | 'UPLOADED'
  | 'PROCESSING'
  | 'PROCESSED'
  | 'FAILED'
  | 'ERROR'
  | 'EXPIRED'
  | 'UNKNOWN';

export interface AutoenhanceRecord {
  imageId: string;
  status: AutoenhanceRecordStatus;
  error?: string;
  updatedAt: number;
  payload?: unknown;
}

type StateStore = Map<string, AutoenhanceRecord>;

declare global {
  // eslint-disable-next-line no-var
  var __autoenhanceStateStore__: StateStore | undefined;
}

const store: StateStore = globalThis.__autoenhanceStateStore__ || new Map<string, AutoenhanceRecord>();

if (!globalThis.__autoenhanceStateStore__) {
  globalThis.__autoenhanceStateStore__ = store;
}

export function setAutoenhanceRecord(record: AutoenhanceRecord): AutoenhanceRecord {
  store.set(record.imageId, record);
  return record;
}

export function patchAutoenhanceRecord(
  imageId: string,
  patch: Partial<Omit<AutoenhanceRecord, 'imageId'>>
): AutoenhanceRecord {
  const prev = store.get(imageId);
  const next: AutoenhanceRecord = {
    imageId,
    status: patch.status || prev?.status || 'UNKNOWN',
    error: patch.error ?? prev?.error,
    payload: patch.payload ?? prev?.payload,
    updatedAt: patch.updatedAt || Date.now(),
  };

  store.set(imageId, next);
  return next;
}

export function getAutoenhanceRecord(imageId: string): AutoenhanceRecord | undefined {
  return store.get(imageId);
}
