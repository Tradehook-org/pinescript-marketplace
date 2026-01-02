import { getSubscriptionsDueForRenewalReminder, markRenewalReminderSent } from "./db";
import { sendEmailNotification, getRenewalReminderEmail } from "./emailNotification";

const REMINDER_DAYS = [7, 3, 1]; // Send reminders 7, 3, and 1 day before renewal

export async function sendRenewalReminders() {
  console.log("[Renewal Reminders] Starting renewal reminder check...");
  
  let totalSent = 0;
  
  for (const daysBeforeRenewal of REMINDER_DAYS) {
    try {
      const subscriptions = await getSubscriptionsDueForRenewalReminder(daysBeforeRenewal);
      
      console.log(`[Renewal Reminders] Found ${subscriptions.length} subscriptions renewing in ${daysBeforeRenewal} days`);
      
      for (const sub of subscriptions) {
        if (!sub.userEmail) {
          console.log(`[Renewal Reminders] Skipping subscription ${sub.subscriptionId} - no email`);
          continue;
        }
        
        try {
          const emailContent = getRenewalReminderEmail({
            userName: sub.userName || 'Subscriber',
            tier: sub.tier,
            billingCycle: sub.billingCycle,
            renewalDate: sub.currentPeriodEnd || new Date(),
            daysUntilRenewal: daysBeforeRenewal,
          });
          
          const success = await sendEmailNotification({
            to: sub.userEmail,
            subject: emailContent.subject,
            html: emailContent.html,
          });
          
          if (success) {
            await markRenewalReminderSent(sub.subscriptionId, daysBeforeRenewal);
            totalSent++;
            console.log(`[Renewal Reminders] Sent ${daysBeforeRenewal}-day reminder to ${sub.userEmail}`);
          }
        } catch (error) {
          console.error(`[Renewal Reminders] Failed to send reminder for subscription ${sub.subscriptionId}:`, error);
        }
      }
    } catch (error) {
      console.error(`[Renewal Reminders] Error checking ${daysBeforeRenewal}-day reminders:`, error);
    }
  }
  
  console.log(`[Renewal Reminders] Completed. Sent ${totalSent} reminders.`);
  return { sent: totalSent };
}

// Export for use in scheduled jobs or manual triggers
export default sendRenewalReminders;
