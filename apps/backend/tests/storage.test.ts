import { DeleteObjectsCommand, S3Client } from '@aws-sdk/client-s3';
import { beforeEach, describe, expect, it, vi } from 'vitest';

type Row = Record<string, any>;

const db = vi.hoisted(() => ({ workspaces: [] as Record<string, any>[], files: [] as Record<string, any>[] }));
vi.mock('../src/config/prisma', () => {
  const matches = (row: Row, where: Row) =>
    Object.entries(where).every(([key, value]) => (value?.in ? value.in.includes(row[key]) : row[key] === value));
  const table = (rows: () => Row[]) => ({
    findUnique: async ({ where }: Row) => rows().find((row) => matches(row, where)) ?? null,
    findMany: async ({ where }: Row) => rows().filter((row) => matches(row, where)).map((row) => ({ ...row })),
    update: async ({ where, data }: Row) => Object.assign(rows().find((row) => matches(row, where))!, data),
    updateMany: async ({ where, data }: Row) => {
      const found = rows().filter((row) => matches(row, where));
      found.forEach((row) => Object.assign(row, data));
      return { count: found.length };
    },
  });
  return {
    prisma: {
      workspace: table(() => db.workspaces),
      mediaFile: table(() => db.files),
      activityLog: { create: async () => undefined },
    },
  };
});

import { migrateToCustomStorage, releaseInterruptedMigrations, revertToDefaultStorage } from '../src/services/storage-migration.service';
import { deleteStoredFiles } from '../src/services/stored-files.service';
import { clearWorkspaceS3Cache } from '../src/config/s3';

const credentials = {
  s3AccessKeyId: 'key',
  s3SecretAccessKey: 'secret',
  s3Endpoint: 'https://s3.example.com',
  s3BucketName: 'customer-bucket',
  s3Region: 'auto',
  s3PublicUrl: 'https://cdn.example.com',
};
const KEYS = Array.from({ length: 7 }, (_, i) => `ws_1/image-${i}.webp`);

let buckets: Record<string, Map<string, Uint8Array>>;
let failingUploads: Set<string>;

const fakeSend = async (command: any): Promise<any> => {
  const { Bucket, Key, Body, Delete } = command.input;
  const bucket = buckets[Bucket]!;
  switch (command.constructor.name) {
    case 'GetObjectCommand':
      if (!bucket.has(Key)) throw new Error('NoSuchKey');
      return { Body: { transformToByteArray: async () => bucket.get(Key) } };
    case 'HeadObjectCommand':
      if (!bucket.has(Key)) throw new Error('NotFound');
      return {};
    case 'PutObjectCommand':
      if (failingUploads.has(Key)) throw new Error('Upload failed');
      return void bucket.set(Key, Body);
    case 'DeleteObjectCommand':
      return void bucket.delete(Key);
    case 'DeleteObjectsCommand':
      Delete.Objects.forEach((object: { Key: string }) => bucket.delete(object.Key));
      return {};
    default:
      throw new Error(`Unexpected ${command.constructor.name}`);
  }
};

const workspace = () => db.workspaces[0]!;

beforeEach(() => {
  vi.restoreAllMocks();
  vi.spyOn(console, 'error').mockReturnValue(undefined);
  vi.spyOn(S3Client.prototype, 'send').mockImplementation(fakeSend as never);
  clearWorkspaceS3Cache('ws_1');
  failingUploads = new Set();
  buckets = {
    'default-bucket': new Map(KEYS.map((key, i) => [key, new Uint8Array([i])])),
    'customer-bucket': new Map(),
  };
  db.workspaces = [{ id: 'ws_1', customS3Enabled: false, migrationStatus: 'MIGRATING', ...credentials }];
  db.files = KEYS.map((key, i) => ({
    id: `file_${i}`, workspaceId: 'ws_1', name: `image-${i}`, format: 'webp', cdnUrl: `https://api.example.com/api/v1/media/${key}`,
  }));
});

describe('storage migration', () => {
  it('moves every file and then removes the originals', async () => {
    await migrateToCustomStorage('ws_1', credentials);
    expect([...buckets['customer-bucket']!.keys()]).toEqual(KEYS);
    expect(buckets['default-bucket']!.size).toBe(0);
    expect(workspace()).toMatchObject({ customS3Enabled: true, migrationStatus: 'COMPLETED' });
    expect(db.files[0]!.cdnUrl).toBe(`https://cdn.example.com/${KEYS[0]}`);
  });

  it('switches and deletes nothing when one file fails, and succeeds on a second run', async () => {
    failingUploads.add(KEYS[3]!);
    await migrateToCustomStorage('ws_1', credentials);
    expect(buckets['default-bucket']!.size).toBe(KEYS.length);
    expect(workspace()).toMatchObject({ customS3Enabled: false, migrationStatus: 'FAILED' });

    failingUploads.clear();
    await migrateToCustomStorage('ws_1', credentials);
    expect(buckets['customer-bucket']!.size).toBe(KEYS.length);
    expect(workspace()).toMatchObject({ customS3Enabled: true, migrationStatus: 'COMPLETED' });
  });

  it('finishes a run that was cut off while the originals were being deleted', async () => {
    buckets['customer-bucket'] = new Map(buckets['default-bucket']!);
    buckets['default-bucket']!.delete(KEYS[0]!);
    await migrateToCustomStorage('ws_1', credentials);
    expect(buckets['customer-bucket']!.size).toBe(KEYS.length);
    expect(workspace().migrationStatus).toBe('COMPLETED');
  });

  it('moves files back and erases the credentials', async () => {
    await migrateToCustomStorage('ws_1', credentials);
    await revertToDefaultStorage('ws_1', credentials);
    expect(buckets['default-bucket']!.size).toBe(KEYS.length);
    expect(workspace()).toMatchObject({ customS3Enabled: false, s3SecretAccessKey: null, migrationStatus: 'NONE' });
  });

  it('unlocks workspaces whose migration was interrupted by a restart', async () => {
    db.workspaces = [
      { id: 'a', migrationStatus: 'MIGRATING', customS3Enabled: false },
      { id: 'b', migrationStatus: 'REVERTING', customS3Enabled: true },
      { id: 'c', migrationStatus: 'NONE', customS3Enabled: false },
    ];
    expect(await releaseInterruptedMigrations()).toBe(2);
    expect(db.workspaces.map((row) => row.migrationStatus)).toEqual(['FAILED', 'COMPLETED', 'NONE']);
  });
});

describe('deleteStoredFiles', () => {
  it('deletes from the bucket that the workspace uses', async () => {
    workspace().customS3Enabled = true;
    buckets['customer-bucket'] = new Map(buckets['default-bucket']!);
    expect(await deleteStoredFiles(db.files as never)).toHaveLength(KEYS.length);
    expect(buckets['customer-bucket']!.size).toBe(0);
    expect(buckets['default-bucket']!.size).toBe(KEYS.length);
  });

  it('leaves out files that the storage could not delete', async () => {
    vi.spyOn(S3Client.prototype, 'send').mockImplementation((async (command: unknown) => {
      expect(command).toBeInstanceOf(DeleteObjectsCommand);
      return { Errors: [{ Key: KEYS[1] }] };
    }) as never);
    const deleted = await deleteStoredFiles(db.files as never);
    expect(deleted.map((file: Row) => file.id)).not.toContain('file_1');
    expect(deleted).toHaveLength(KEYS.length - 1);
  });
});
