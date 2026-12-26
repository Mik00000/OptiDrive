import fs from 'fs';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { prisma } = vi.hoisted(() => ({
  prisma: {
    workspace: { findFirst: vi.fn(), findUnique: vi.fn(), update: vi.fn() },
    workspaceUser: { findMany: vi.fn() },
    activityLog: { create: vi.fn() },
  },
}));
vi.mock('../src/config/prisma', () => ({ prisma }));

import { stripe } from '../src/config/stripe';
import { handleStripeWebhook } from '../src/controllers/stripe-webhook.controller';

const send = async (type: string, object: object, secret = process.env.STRIPE_WEBHOOK_SECRET!) => {
  const payload = JSON.stringify({ id: 'evt_1', object: 'event', type, data: { object } });
  const signature = stripe.webhooks.generateTestHeaderString({ payload, secret });
  const res = { statusCode: 200, status(code: number) { this.statusCode = code; return this; }, json: vi.fn() };
  await handleStripeWebhook({ headers: { 'stripe-signature': signature }, body: Buffer.from(payload) } as never, res as never);
  return res.statusCode;
};

const checkout = { id: 'cs_1', metadata: { workspaceId: 'ws_1' }, subscription: 'sub_1', customer: 'cus_1' };

beforeEach(() => {
  vi.resetAllMocks();
  vi.spyOn(fs, 'appendFileSync').mockReturnValue(undefined);
  vi.spyOn(console, 'log').mockReturnValue(undefined);
  vi.spyOn(console, 'error').mockReturnValue(undefined);
  vi.spyOn(stripe.subscriptions, 'retrieve').mockResolvedValue({ items: { data: [{ current_period_end: 1_900_000_000 }] } } as never);
  prisma.workspaceUser.findMany.mockResolvedValue([]);
});

describe('Stripe webhook', () => {
  it('rejects an event with a wrong signature', async () => {
    expect(await send('checkout.session.completed', checkout, 'whsec_other')).toBe(400);
    expect(prisma.workspace.update).not.toHaveBeenCalled();
  });

  it('upgrades the workspace after a completed checkout', async () => {
    expect(await send('checkout.session.completed', checkout)).toBe(200);
    expect(prisma.workspace.update).toHaveBeenCalledWith({
      where: { id: 'ws_1' },
      data: expect.objectContaining({ plan: 'PRO', stripeSubscriptionId: 'sub_1', subscriptionStatus: 'active' }),
    });
  });

  it('asks Stripe to retry when the upgrade could not be saved', async () => {
    prisma.workspace.update.mockRejectedValue(new Error('Database is unavailable'));
    expect(await send('checkout.session.completed', checkout)).toBe(500);
  });

  it('keeps the plan and starts the grace period when a payment is overdue', async () => {
    prisma.workspace.findFirst.mockResolvedValue({ id: 'ws_1', plan: 'PRO', gracePeriodStartedAt: null });
    await send('customer.subscription.updated', { id: 'sub_1', customer: 'cus_1', status: 'past_due' });
    expect(prisma.workspace.update).toHaveBeenCalledWith({
      where: { id: 'ws_1' },
      data: { subscriptionStatus: 'past_due', gracePeriodStartedAt: expect.any(Date) },
    });
  });

  it('does not extend a grace period that has already started', async () => {
    const gracePeriodStartedAt = new Date('2026-01-01');
    prisma.workspace.findFirst.mockResolvedValue({ id: 'ws_1', plan: 'PRO', gracePeriodStartedAt });
    await send('customer.subscription.updated', { id: 'sub_1', customer: 'cus_1', status: 'past_due' });
    expect(prisma.workspace.update.mock.calls[0]![0].data.gracePeriodStartedAt).toBe(gracePeriodStartedAt);
  });

  it('keeps an Enterprise workspace on its plan when the subscription renews', async () => {
    prisma.workspace.findFirst.mockResolvedValue({ id: 'ws_1', plan: 'ENTERPRISE' });
    await send('customer.subscription.updated', { id: 'sub_1', customer: 'cus_1', status: 'active' });
    expect(prisma.workspace.update.mock.calls[0]![0].data.plan).toBe('ENTERPRISE');
  });

  it('ignores the cancellation of a subscription that was replaced by an upgrade', async () => {
    const workspace = { id: 'ws_1', plan: 'ENTERPRISE', stripeCustomerId: 'cus_1', stripeSubscriptionId: 'sub_new' };
    prisma.workspace.findFirst.mockImplementation(async ({ where }: { where: Record<string, unknown> }) =>
      Object.entries(where).every(([key, value]) => workspace[key as keyof typeof workspace] === value) ? workspace : null);
    expect(await send('customer.subscription.deleted', { id: 'sub_old', customer: 'cus_1' })).toBe(200);
    expect(prisma.workspace.update).not.toHaveBeenCalled();
  });
});
