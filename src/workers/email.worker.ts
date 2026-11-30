import { Worker, Job } from 'bullmq';
import { bullConnection, EmailJobMap, EmailJobName } from '../lib/email-queue';
import {
  sendWelcomeEmail,
  sendVerifyEmail,
  sendPasswordResetEmail,
  sendPasswordChangedEmail,
  sendAdminPasswordResetEmail,
  sendAccountDeletedEmail,
  sendTrialEndingEmail,
  sendNewRecommendationEmail,
  sendNewsletterEmail,
  sendWeeklyDigestEmail,
  sendEmailChangeOtpEmail,
  sendEmailChangeNotifyEmail,
  sendFollowRequestEmail,
  sendFollowAcceptedEmail,
  sendRateReviewReminderEmail,
  sendSubscriptionConfirmedEmail,
  sendSubscriptionPaymentFailedEmail,
  sendSubscriptionRenewalReminderEmail,
  sendSubscriptionCancelledEmail,
  sendReferralInviteEmail,
  sendOrderConfirmedEmail,
  sendContentRemovedEmail,
  sendGroupBlacklistedEmail,
  sendAccountBlacklistedEmail,
  sendContentRestoredEmail,
  sendGroupRestoredEmail,
  sendAccountRestoredEmail,
  sendGroupsHandedOverEmail,
  sendReportFiledEmail,
} from '../emails';
import { notificationPreferencesService } from '../services/notification-preferences.service';
import { logger } from '../lib/logger';
import * as Sentry from '@sentry/node';

// ── Job processor ─────────────────────────────────────────────────────────────

async function processEmailJob(job: Job): Promise<void> {
  const name = job.name as EmailJobName;

  switch (name) {
    case 'welcome': {
      const { to, name: userName } = job.data as EmailJobMap['welcome'];
      await sendWelcomeEmail(to, userName);
      break;
    }
    case 'verify-email': {
      const { to, name: userName, otp, expiryMinutes } = job.data as EmailJobMap['verify-email'];
      await sendVerifyEmail(to, userName, otp, expiryMinutes);
      break;
    }
    case 'password-reset': {
      const { to, name: userName, resetUrl } = job.data as EmailJobMap['password-reset'];
      await sendPasswordResetEmail(to, userName, resetUrl);
      break;
    }
    case 'password-changed': {
      const { to, name: userName } = job.data as EmailJobMap['password-changed'];
      await sendPasswordChangedEmail(to, userName);
      break;
    }
    case 'admin-password-reset': {
      const { to, name: adminName, resetUrl, expiryMinutes } = job.data as EmailJobMap['admin-password-reset'];
      await sendAdminPasswordResetEmail(to, adminName, resetUrl, expiryMinutes);
      break;
    }
    case 'account-deleted': {
      const { to, name: userName } = job.data as EmailJobMap['account-deleted'];
      await sendAccountDeletedEmail(to, userName);
      break;
    }
    case 'trial-ending': {
      const { to, name: userName, daysLeft } = job.data as EmailJobMap['trial-ending'];
      await sendTrialEndingEmail(to, userName, daysLeft);
      break;
    }
    case 'new-recommendation': {
      const { to, name: userName, book } = job.data as EmailJobMap['new-recommendation'];
      await sendNewRecommendationEmail(to, userName, book);
      break;
    }
    case 'newsletter': {
      const { to, payload } = job.data as EmailJobMap['newsletter'];
      // The opt-out check lives here rather than at the enqueue site so that
      // every newsletter passes it, including anything enqueued by future
      // admin or campaign tooling. Marketing mail sent to someone who
      // unsubscribed is a compliance problem, not just an annoyance.
      if (!(await notificationPreferencesService.isMarketingEnabledByEmail(to))) {
        logger.info('Skipping newsletter for unsubscribed recipient', { to });
        break;
      }
      await sendNewsletterEmail(to, payload);
      break;
    }
    case 'weekly-digest': {
      const { to, payload } = job.data as EmailJobMap['weekly-digest'];
      await sendWeeklyDigestEmail(to, payload);
      break;
    }
    case 'email-change-otp': {
      const { to, name: userName, otp, expiryMinutes } = job.data as EmailJobMap['email-change-otp'];
      await sendEmailChangeOtpEmail(to, userName, otp, expiryMinutes);
      break;
    }
    case 'email-change-notify': {
      const { to, name: userName, cancelUrl } = job.data as EmailJobMap['email-change-notify'];
      await sendEmailChangeNotifyEmail(to, userName, cancelUrl);
      break;
    }
    case 'follow-request': {
      const { to, receiverName, senderName } = job.data as EmailJobMap['follow-request'];
      await sendFollowRequestEmail(to, receiverName, senderName);
      break;
    }
    case 'follow-accepted': {
      const { to, senderName, accepterName } = job.data as EmailJobMap['follow-accepted'];
      await sendFollowAcceptedEmail(to, senderName, accepterName);
      break;
    }
    case 'rate-review-reminder': {
      const { to, name: userName, book } = job.data as EmailJobMap['rate-review-reminder'];
      await sendRateReviewReminderEmail(to, userName, book);
      break;
    }
    case 'subscription-confirmed': {
      const { to, name: userName, plan, isFounding, currentPeriodEnd } =
        job.data as EmailJobMap['subscription-confirmed'];
      await sendSubscriptionConfirmedEmail(to, userName, { plan, isFounding, currentPeriodEnd });
      break;
    }
    case 'subscription-payment-failed': {
      const { to, name: userName, amountCents, currency } =
        job.data as EmailJobMap['subscription-payment-failed'];
      await sendSubscriptionPaymentFailedEmail(to, userName, amountCents, currency);
      break;
    }
    case 'subscription-renewal-reminder': {
      const { to, name: userName, ...payload } = job.data as EmailJobMap['subscription-renewal-reminder'];
      await sendSubscriptionRenewalReminderEmail(to, userName, payload);
      break;
    }
    case 'subscription-cancelled': {
      const { to, name: userName, accessEndsAt } = job.data as EmailJobMap['subscription-cancelled'];
      await sendSubscriptionCancelledEmail(to, userName, accessEndsAt);
      break;
    }
    case 'referral-invite': {
      const { to, referrerName, link } = job.data as EmailJobMap['referral-invite'];
      await sendReferralInviteEmail(to, referrerName, link);
      break;
    }
    case 'order-confirmed': {
      const { to, name: buyerName, payload } = job.data as EmailJobMap['order-confirmed'];
      await sendOrderConfirmedEmail(to, buyerName, payload);
      break;
    }
    case 'content-removed': {
      const { to, name: authorName, kind, submittedAt } = job.data as EmailJobMap['content-removed'];
      await sendContentRemovedEmail(to, authorName, kind, submittedAt);
      break;
    }
    case 'group-blacklisted': {
      const { to, name: ownerName, groupName } = job.data as EmailJobMap['group-blacklisted'];
      await sendGroupBlacklistedEmail(to, ownerName, groupName);
      break;
    }
    case 'account-blacklisted': {
      const { to, name: userName } = job.data as EmailJobMap['account-blacklisted'];
      await sendAccountBlacklistedEmail(to, userName);
      break;
    }
    case 'content-restored': {
      const { to, name: authorName, kind, submittedAt, visible } = job.data as EmailJobMap['content-restored'];
      await sendContentRestoredEmail(to, authorName, kind, submittedAt, visible);
      break;
    }
    case 'group-restored': {
      const { to, name: ownerName, groupName } = job.data as EmailJobMap['group-restored'];
      await sendGroupRestoredEmail(to, ownerName, groupName);
      break;
    }
    case 'account-restored': {
      const { to, name: userName } = job.data as EmailJobMap['account-restored'];
      await sendAccountRestoredEmail(to, userName);
      break;
    }
    case 'groups-handed-over': {
      const { to, formerOwnerName, formerOwnerEmail, groups } = job.data as EmailJobMap['groups-handed-over'];
      await sendGroupsHandedOverEmail(to, formerOwnerName, formerOwnerEmail, groups);
      break;
    }
    case 'report-filed': {
      const { payload } = job.data as EmailJobMap['report-filed'];
      await sendReportFiledEmail(payload);
      break;
    }
    default: {
      // Exhaustiveness check — TypeScript will catch unhandled job names at compile time
      const unhandled: never = name;
      logger.warn('Unknown email job type — skipping', { jobName: unhandled });
    }
  }
}

/**
 * Reports an email that has used up its retries to Sentry, so a Resend limit
 * (rate_limit_exceeded, daily_quota_exceeded, monthly_quota_exceeded) or any
 * other dropped email raises an issue instead of only a log line.
 * Earlier attempts are skipped: they will be retried.
 */
export function reportFinalEmailFailure(
  job: Pick<Job, 'id' | 'name' | 'attemptsMade' | 'opts'> | undefined,
  err: Error & { resendErrorName?: string },
): void {
  if (!job || job.attemptsMade < (job.opts.attempts ?? 1)) return;
  const resendError = err.resendErrorName ?? 'unknown';
  Sentry.captureException(err, {
    // One issue per job type and Resend error, not one per recipient.
    fingerprint: ['email-job-failed', job.name, resendError],
    tags: { email_job: job.name, resend_error: resendError },
    extra: { jobId: job.id, attempts: job.attemptsMade },
  });
}

// ── Worker lifecycle ──────────────────────────────────────────────────────────

export function startEmailWorker(): Worker {
  const worker = new Worker('emails', processEmailJob, {
    connection: bullConnection,
    concurrency: 5,
    // Resend's default API limit is 2 requests/second per team; concurrency alone
    // let a burst (a newsletter) exceed it and drop emails after 3 rejected tries.
    limiter: { max: 2, duration: 1000 },
  });

  worker.on('completed', (job) => {
    logger.info('Email job completed', {
      jobId: job.id,
      jobName: job.name,
      to: (job.data as { to: string }).to,
    });
  });

  worker.on('failed', (job, err) => {
    logger.error('Email job failed', {
      jobId: job?.id,
      jobName: job?.name,
      attempt: job?.attemptsMade,
      maxAttempts: job?.opts.attempts,
      error: err.message,
    });
    reportFinalEmailFailure(job, err);
  });

  logger.info('Email worker started', { concurrency: 5 });
  return worker;
}

export async function stopEmailWorker(worker: Worker): Promise<void> {
  // Waits for the currently active job (if any) to finish before closing
  await worker.close();
  logger.info('Email worker stopped');
}
