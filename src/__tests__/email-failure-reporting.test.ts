import { describe, it, expect, vi, beforeEach } from 'vitest';
import { reportFinalEmailFailure } from '../workers/email.worker';
import { sendEmail } from '../lib/resend';

const { captureException, send } = vi.hoisted(() => ({ captureException: vi.fn(), send: vi.fn() }));
vi.mock('@sentry/node', () => ({ captureException, logger: { debug() {}, info() {}, warn() {}, error() {} } }));
vi.mock('../lib/email-queue', () => ({ bullConnection: {} }));
vi.mock('../emails', () => ({}));
vi.mock('../services/notification-preferences.service', () => ({ notificationPreferencesService: {} }));

vi.mock('resend', () => ({ Resend: class { emails = { send }; } }));


const job = (attemptsMade: number) => ({ id: '1', name: 'newsletter', attemptsMade, opts: { attempts: 3 } });

describe('email failure reporting', () => {
  beforeEach(() => {
    captureException.mockReset();
    send.mockReset();
  });

  it('does not report an attempt that will be retried', () => {
    reportFinalEmailFailure(job(2) as never, new Error('boom'));
    expect(captureException).not.toHaveBeenCalled();
  });

  it('reports the final failure grouped by job type and Resend error', async () => {
    send.mockResolvedValue({ data: null, error: { name: 'daily_quota_exceeded', message: 'quota' } });
    const err = await sendEmail({ to: 'a@b.c', from: 'x', subject: 's', html: '', text: '' }).catch((e) => e);

    reportFinalEmailFailure(job(3) as never, err);

    expect(captureException).toHaveBeenCalledWith(err, expect.objectContaining({
      fingerprint: ['email-job-failed', 'newsletter', 'daily_quota_exceeded'],
      tags: { email_job: 'newsletter', resend_error: 'daily_quota_exceeded' },
    }));
  });
});
