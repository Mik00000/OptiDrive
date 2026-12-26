import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  DeleteObjectCommand,
} from '@aws-sdk/client-s3';
import { prisma } from '../config/prisma';
import { s3Client as defaultS3Client, BUCKET_NAME, clearWorkspaceS3Cache } from '../config/s3';

export interface WorkspaceS3Credentials {
  s3AccessKeyId: string | null;
  s3SecretAccessKey: string | null;
  s3Endpoint: string | null;
  s3BucketName: string | null;
  s3Region: string | null;
  s3PublicUrl: string | null;
}

interface StoredFile {
  id: string;
  name: string;
  format: string;
  cdnUrl: string;
}

interface Bucket {
  client: S3Client;
  name: string;
}

// Files are buffered in memory while copying, so this bounds peak usage.
const BATCH_SIZE = 5;

const CONTENT_TYPES: Record<string, string> = {
  webp: 'image/webp',
  avif: 'image/avif',
  jpeg: 'image/jpeg',
  jpg: 'image/jpeg',
  png: 'image/png',
  gif: 'image/gif',
  svg: 'image/svg+xml',
};

const getFileKey = (cdnUrl: string): string => cdnUrl.split('/').slice(-2).join('/');

const getProxyUrl = (fileKey: string): string =>
  `${process.env.API_URL || 'http://localhost:3001'}/api/v1/media/${fileKey}`;

const createCustomBucket = (config: WorkspaceS3Credentials): Bucket => {
  if (!config.s3AccessKeyId || !config.s3SecretAccessKey || !config.s3BucketName) {
    throw new Error('S3 credentials are not fully configured');
  }
  return {
    client: new S3Client({
      region: config.s3Region || 'auto',
      credentials: {
        accessKeyId: config.s3AccessKeyId,
        secretAccessKey: config.s3SecretAccessKey,
      },
      ...(config.s3Endpoint ? { endpoint: config.s3Endpoint } : {}),
    }),
    name: config.s3BucketName,
  };
};

const inBatches = async <T>(items: T[], run: (item: T) => Promise<void>, onBatch?: (done: number) => Promise<void>) => {
  for (let i = 0; i < items.length; i += BATCH_SIZE) {
    const batch = items.slice(i, i + BATCH_SIZE);
    await Promise.all(batch.map(run));
    await onBatch?.(i + batch.length);
  }
};

const copyFile = async (file: StoredFile, source: Bucket, target: Bucket) => {
  const Key = getFileKey(file.cdnUrl);
  try {
    const object = await source.client.send(new GetObjectCommand({ Bucket: source.name, Key }));
    if (!object.Body) throw new Error('Source object has no body');
    await target.client.send(new PutObjectCommand({
      Bucket: target.name,
      Key,
      Body: await object.Body.transformToByteArray(),
      ContentType: CONTENT_TYPES[file.format.toLowerCase()] || 'application/octet-stream',
      CacheControl: 'public, max-age=31536000',
    }));
  } catch (error) {
    // An interrupted earlier run may have moved this file already.
    const alreadyMoved = await target.client
      .send(new HeadObjectCommand({ Bucket: target.name, Key }))
      .then(() => true, () => false);
    if (!alreadyMoved) throw error;
  }
};

/** Copies every file and leaves the source untouched. Returns the number of files that failed. */
const copyAll = async (workspaceId: string, files: StoredFile[], source: Bucket, target: Bucket): Promise<number> => {
  let failed = 0;
  await inBatches(
    files,
    async (file) => {
      try {
        await copyFile(file, source, target);
      } catch (error) {
        failed += 1;
        console.error(`[Storage] Failed to copy file ${file.id}:`, error);
      }
    },
    async (done) => {
      await prisma.workspace.update({
        where: { id: workspaceId },
        data: { migrationProgress: `${done}/${files.length} (${Math.round((done / files.length) * 100)}%)` },
      });
    },
  );
  return failed;
};

const updateUrls = (files: StoredFile[], buildUrl: (fileKey: string) => string) =>
  inBatches(files, async (file) => {
    await prisma.mediaFile.update({
      where: { id: file.id },
      data: { cdnUrl: buildUrl(getFileKey(file.cdnUrl)) },
    });
  });

const deleteOriginals = (files: StoredFile[], source: Bucket) =>
  inBatches(files, async (file) => {
    try {
      await source.client.send(new DeleteObjectCommand({ Bucket: source.name, Key: getFileKey(file.cdnUrl) }));
    } catch (error) {
      // The copy is already being served, so a leftover original only costs storage.
      console.error(`[Storage] Failed to delete the original of file ${file.id}:`, error);
    }
  });

// Trashed files are included: they can still be restored after the switch.
const findFiles = (workspaceId: string): Promise<StoredFile[]> =>
  prisma.mediaFile.findMany({
    where: { workspaceId },
    select: { id: true, name: true, format: true, cdnUrl: true },
  });

const logFailure = async (workspaceId: string, description: string) => {
  await prisma.activityLog.create({ data: { type: 'SETTING_CHANGED', description, workspaceId } });
};

const markFailed = async (workspaceId: string, error: unknown) => {
  console.error(`[Storage] Fatal error for workspace ${workspaceId}:`, error);
  await prisma.workspace.update({ where: { id: workspaceId }, data: { migrationStatus: 'FAILED' } });
};

/**
 * Moves a workspace to its own bucket: copy everything, switch, then delete the originals.
 * Nothing is switched or deleted unless every copy succeeded, so a failed run can be retried.
 */
export const migrateToCustomStorage = async (workspaceId: string, config: WorkspaceS3Credentials): Promise<void> => {
  try {
    const files = await findFiles(workspaceId);
    const source: Bucket = { client: defaultS3Client, name: BUCKET_NAME };

    const failed = await copyAll(workspaceId, files, source, createCustomBucket(config));
    if (failed > 0) {
      await prisma.workspace.update({ where: { id: workspaceId }, data: { migrationStatus: 'FAILED' } });
      await logFailure(workspaceId, `Storage migration stopped: ${failed} of ${files.length} files could not be copied. No files were removed.`);
      return;
    }

    await prisma.workspace.update({ where: { id: workspaceId }, data: { customS3Enabled: true } });
    clearWorkspaceS3Cache(workspaceId);
    await updateUrls(files, (key) => (config.s3PublicUrl ? `${config.s3PublicUrl}/${key}` : getProxyUrl(key)));
    await deleteOriginals(files, source);

    await prisma.workspace.update({ where: { id: workspaceId }, data: { migrationStatus: 'COMPLETED' } });
  } catch (error) {
    await markFailed(workspaceId, error);
  }
};

/** Moves a workspace back to the default bucket. Credentials are erased only after every file is safe. */
export const revertToDefaultStorage = async (workspaceId: string, config: WorkspaceS3Credentials): Promise<void> => {
  try {
    const files = await findFiles(workspaceId);

    if (files.length > 0) {
      const source = createCustomBucket(config);
      const failed = await copyAll(workspaceId, files, source, { client: defaultS3Client, name: BUCKET_NAME });
      if (failed > 0) {
        // The workspace keeps working from its own bucket, exactly as before the attempt.
        await prisma.workspace.update({
          where: { id: workspaceId },
          data: { migrationStatus: 'COMPLETED', migrationProgress: null },
        });
        await logFailure(workspaceId, `Switching back to default storage stopped: ${failed} of ${files.length} files could not be copied. Custom storage is still active.`);
        return;
      }

      await prisma.workspace.update({ where: { id: workspaceId }, data: { customS3Enabled: false } });
      clearWorkspaceS3Cache(workspaceId);
      await updateUrls(files, getProxyUrl);
      await deleteOriginals(files, source);
    }

    await prisma.workspace.update({
      where: { id: workspaceId },
      data: {
        customS3Enabled: false,
        s3AccessKeyId: null,
        s3SecretAccessKey: null,
        s3Endpoint: null,
        s3BucketName: null,
        s3Region: null,
        s3PublicUrl: null,
        migrationStatus: 'NONE',
        migrationProgress: null,
      },
    });
    clearWorkspaceS3Cache(workspaceId);
  } catch (error) {
    await markFailed(workspaceId, error);
  }
};

/**
 * Migrations run inside this process, so one that is still marked as running at startup was cut off.
 * Files are deleted only after they are copied, which makes it safe to let the user start again.
 */
export const releaseInterruptedMigrations = async (): Promise<number> => {
  // Files are still served from the customer's bucket, exactly as before the attempt.
  const stillCustom = await prisma.workspace.updateMany({
    where: { migrationStatus: 'REVERTING', customS3Enabled: true },
    data: { migrationStatus: 'COMPLETED', migrationProgress: null },
  });
  const interrupted = await prisma.workspace.updateMany({
    where: { migrationStatus: { in: ['MIGRATING', 'REVERTING'] } },
    data: { migrationStatus: 'FAILED' },
  });
  return stillCustom.count + interrupted.count;
};
