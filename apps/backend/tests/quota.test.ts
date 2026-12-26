import { PLANS } from '@optidrive/shared';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { findUnique } = vi.hoisted(() => ({ findUnique: vi.fn() }));
vi.mock('../src/config/prisma', () => ({ prisma: { workspace: { findUnique } } }));

import { checkQuota } from '../src/middlewares/quota.middleware';

const DAY = 24 * 60 * 60 * 1000;
const workspace = {
  plan: 'PRO',
  subscriptionStatus: 'active',
  gracePeriodStartedAt: null as Date | null,
  // Above the Free limit and below the Pro one.
  monthlyOptimizations: PLANS.FREE.monthlyOptimizations,
  storageUsed: 0n,
  bandwidthUsed: 0n,
  enterpriseStorageBytes: null as bigint | null,
  enterpriseBandwidthBytes: null,
  enterpriseOptimizations: null,
};

const check = async (overrides: Partial<typeof workspace> = {}) => {
  findUnique.mockResolvedValue({ ...workspace, ...overrides });
  const next = vi.fn();
  const res = { statusCode: 0, status(code: number) { this.statusCode = code; return this; }, json: vi.fn() };
  await checkQuota({ workspaceId: 'ws_1' } as never, res as never, next);
  return next.mock.calls.length === 1 ? 'allowed' : res.statusCode;
};

beforeEach(() => vi.clearAllMocks());

describe('checkQuota', () => {
  it('applies the limits of the plan', async () => {
    expect(await check()).toBe('allowed');
    expect(await check({ plan: 'FREE' })).toBe(402);
    expect(await check({ monthlyOptimizations: PLANS.PRO.monthlyOptimizations })).toBe(402);
  });

  it('keeps paid limits for three days after a failed payment', async () => {
    const overdue = (days: number) => ({ subscriptionStatus: 'past_due', gracePeriodStartedAt: new Date(Date.now() - days * DAY) });
    expect(await check(overdue(2.9))).toBe('allowed');
    expect(await check(overdue(3.1))).toBe(402);
  });

  it('uses the storage agreed for an Enterprise workspace', async () => {
    expect(await check({ plan: 'ENTERPRISE', enterpriseStorageBytes: 100n, storageUsed: 99n })).toBe('allowed');
    expect(await check({ plan: 'ENTERPRISE', enterpriseStorageBytes: 100n, storageUsed: 100n })).toBe(402);
  });
});
