import { DeleteObjectsCommand } from '@aws-sdk/client-s3';
import { getS3ConfigForWorkspace } from '../config/s3';

interface StoredFile {
  id: string;
  workspaceId: string;
  cdnUrl: string;
}

// S3 accepts at most this many keys in one request.
const DELETE_LIMIT = 1000;

const getFileKey = (cdnUrl: string): string => cdnUrl.split('/').slice(-2).join('/');

/**
 * Deletes files from the bucket of the workspace that owns them. Returns only the files that are
 * gone, so the caller keeps the records of the rest and can try again later.
 */
export const deleteStoredFiles = async <T extends StoredFile>(files: T[]): Promise<T[]> => {
  const byWorkspace = new Map<string, T[]>();
  for (const file of files) {
    byWorkspace.set(file.workspaceId, [...(byWorkspace.get(file.workspaceId) ?? []), file]);
  }

  const deleted: T[] = [];
  for (const [workspaceId, workspaceFiles] of byWorkspace) {
    for (let i = 0; i < workspaceFiles.length; i += DELETE_LIMIT) {
      const chunk = workspaceFiles.slice(i, i + DELETE_LIMIT);
      try {
        const { client, bucketName } = await getS3ConfigForWorkspace(workspaceId);
        const result = await client.send(new DeleteObjectsCommand({
          Bucket: bucketName,
          Delete: { Objects: chunk.map((file) => ({ Key: getFileKey(file.cdnUrl) })), Quiet: true },
        }));
        const failedKeys = new Set((result.Errors ?? []).map((error) => error.Key));
        deleted.push(...chunk.filter((file) => !failedKeys.has(getFileKey(file.cdnUrl))));
      } catch (error) {
        console.error(`[Storage] Failed to delete files of workspace ${workspaceId}:`, error);
      }
    }
  }
  return deleted;
};
