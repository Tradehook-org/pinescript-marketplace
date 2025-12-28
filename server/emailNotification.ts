import { ENV } from "./_core/env";

export type EmailNotificationPayload = {
  to: string;
  subject: string;
  html: string;
};

const TIER_NAMES: Record<string, string> = {
  tier1: 'Pattern-Based',
  tier2: 'Technical Indicator',
  tier3: 'Advanced Scalping',
  tier4: 'Specialty Suite',
};

const TIER_PRICES: Record<string, { monthly: number; yearly: number }> = {
  tier1: { monthly: 29.99, yearly: 299 },
  tier2: { monthly: 59.99, yearly: 599 },
  tier3: { monthly: 99.99, yearly: 999 },
  tier4: { monthly: 149.99, yearly: 1499 },
};

// Email templates
export function getSubscriptionCreatedEmail(params: {
  userName: string;
  tier: string;
  billingCycle: string;
  tradingViewUsername?: string | null;
}): { subject: string; html: string } {
  const tierName = TIER_NAMES[params.tier] || params.tier;
  const price = TIER_PRICES[params.tier]?.[params.billingCycle as 'monthly' | 'yearly'] || 0;
  
  return {
    subject: `Welcome to PineScript Market - ${tierName} Subscription`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%); padding: 30px; border-radius: 10px 10px 0 0;">
          <h1 style="color: white; margin: 0; font-size: 24px;">Welcome to PineScript Market!</h1>
        </div>
        
        <div style="background: #f8fafc; padding: 30px; border: 1px solid #e2e8f0; border-top: none;">
          <p style="font-size: 16px; color: #334155;">Hi ${params.userName},</p>
          
          <p style="font-size: 16px; color: #334155;">
            Thank you for subscribing to our <strong>${tierName}</strong> plan! 
            Your subscription is now active.
          </p>
          
          <div style="background: white; border: 1px solid #e2e8f0; border-radius: 8px; padding: 20px; margin: 20px 0;">
            <h3 style="margin: 0 0 15px 0; color: #1e293b;">Subscription Details</h3>
            <table style="width: 100%; border-collapse: collapse;">
              <tr>
                <td style="padding: 8px 0; color: #64748b;">Plan:</td>
                <td style="padding: 8px 0; color: #1e293b; font-weight: bold;">${tierName}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #64748b;">Billing:</td>
                <td style="padding: 8px 0; color: #1e293b;">${params.billingCycle === 'yearly' ? 'Annual' : 'Monthly'}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #64748b;">Price:</td>
                <td style="padding: 8px 0; color: #1e293b;">$${price}/${params.billingCycle === 'yearly' ? 'year' : 'month'}</td>
              </tr>
            </table>
          </div>
          
          <div style="background: #fef3c7; border: 1px solid #f59e0b; border-radius: 8px; padding: 20px; margin: 20px 0;">
            <h3 style="margin: 0 0 10px 0; color: #92400e;">⚠️ Important: TradingView Access</h3>
            ${params.tradingViewUsername ? `
              <p style="color: #92400e; margin: 0;">
                Your TradingView username is set to: <strong>${params.tradingViewUsername}</strong>
              </p>
              <p style="color: #92400e; margin: 10px 0 0 0;">
                We will grant you access to the indicators within 24 hours. You'll receive another email once access is granted.
              </p>
            ` : `
              <p style="color: #92400e; margin: 0;">
                <strong>You haven't set your TradingView username yet!</strong>
              </p>
              <p style="color: #92400e; margin: 10px 0 0 0;">
                Please log in to your account and set your TradingView username in your profile. 
                We cannot grant you access to the indicators until you do this.
              </p>
            `}
          </div>
          
          <p style="font-size: 14px; color: #64748b;">
            If you have any questions, please don't hesitate to reach out.
          </p>
          
          <p style="font-size: 14px; color: #64748b; margin-top: 30px;">
            Best regards,<br>
            The PineScript Market Team
          </p>
        </div>
        
        <div style="background: #1e293b; padding: 20px; border-radius: 0 0 10px 10px; text-align: center;">
          <p style="color: #94a3b8; margin: 0; font-size: 12px;">
            © ${new Date().getFullYear()} PineScript Market. All rights reserved.
          </p>
        </div>
      </div>
    `,
  };
}

export function getTradingViewAccessGrantedEmail(params: {
  userName: string;
  tier: string;
  tradingViewUsername: string;
}): { subject: string; html: string } {
  const tierName = TIER_NAMES[params.tier] || params.tier;
  
  return {
    subject: `TradingView Access Granted - ${tierName} Indicators`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); padding: 30px; border-radius: 10px 10px 0 0;">
          <h1 style="color: white; margin: 0; font-size: 24px;">✅ TradingView Access Granted!</h1>
        </div>
        
        <div style="background: #f8fafc; padding: 30px; border: 1px solid #e2e8f0; border-top: none;">
          <p style="font-size: 16px; color: #334155;">Hi ${params.userName},</p>
          
          <p style="font-size: 16px; color: #334155;">
            Great news! Your TradingView access has been granted for the <strong>${tierName}</strong> indicators.
          </p>
          
          <div style="background: #d1fae5; border: 1px solid #10b981; border-radius: 8px; padding: 20px; margin: 20px 0;">
            <p style="color: #065f46; margin: 0;">
              <strong>TradingView Username:</strong> ${params.tradingViewUsername}
            </p>
          </div>
          
          <h3 style="color: #1e293b;">How to Access Your Indicators:</h3>
          <ol style="color: #334155; line-height: 1.8;">
            <li>Open TradingView and go to your chart</li>
            <li>Click on "Indicators" in the top toolbar</li>
            <li>Go to "Invite-only scripts" tab</li>
            <li>You should see all ${tierName} indicators available</li>
            <li>Click on any indicator to add it to your chart</li>
          </ol>
          
          <p style="font-size: 14px; color: #64748b; margin-top: 30px;">
            If you don't see the indicators, please wait a few minutes and refresh TradingView. 
            If the issue persists, please contact us.
          </p>
          
          <p style="font-size: 14px; color: #64748b; margin-top: 30px;">
            Happy trading!<br>
            The PineScript Market Team
          </p>
        </div>
        
        <div style="background: #1e293b; padding: 20px; border-radius: 0 0 10px 10px; text-align: center;">
          <p style="color: #94a3b8; margin: 0; font-size: 12px;">
            © ${new Date().getFullYear()} PineScript Market. All rights reserved.
          </p>
        </div>
      </div>
    `,
  };
}

export function getSubscriptionCancelledEmail(params: {
  userName: string;
  tier: string;
  endDate: Date;
}): { subject: string; html: string } {
  const tierName = TIER_NAMES[params.tier] || params.tier;
  
  return {
    subject: `Subscription Cancelled - ${tierName}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: linear-gradient(135deg, #64748b 0%, #475569 100%); padding: 30px; border-radius: 10px 10px 0 0;">
          <h1 style="color: white; margin: 0; font-size: 24px;">Subscription Cancelled</h1>
        </div>
        
        <div style="background: #f8fafc; padding: 30px; border: 1px solid #e2e8f0; border-top: none;">
          <p style="font-size: 16px; color: #334155;">Hi ${params.userName},</p>
          
          <p style="font-size: 16px; color: #334155;">
            Your <strong>${tierName}</strong> subscription has been cancelled.
          </p>
          
          <div style="background: #fef2f2; border: 1px solid #ef4444; border-radius: 8px; padding: 20px; margin: 20px 0;">
            <p style="color: #991b1b; margin: 0;">
              <strong>Access End Date:</strong> ${params.endDate.toLocaleDateString('en-US', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </p>
            <p style="color: #991b1b; margin: 10px 0 0 0;">
              Your TradingView access will be removed after this date.
            </p>
          </div>
          
          <p style="font-size: 16px; color: #334155;">
            We're sorry to see you go! If you change your mind, you can always resubscribe 
            from our website.
          </p>
          
          <p style="font-size: 14px; color: #64748b; margin-top: 30px;">
            If you cancelled by mistake or have any feedback, please let us know.
          </p>
          
          <p style="font-size: 14px; color: #64748b; margin-top: 30px;">
            Best regards,<br>
            The PineScript Market Team
          </p>
        </div>
        
        <div style="background: #1e293b; padding: 20px; border-radius: 0 0 10px 10px; text-align: center;">
          <p style="color: #94a3b8; margin: 0; font-size: 12px;">
            © ${new Date().getFullYear()} PineScript Market. All rights reserved.
          </p>
        </div>
      </div>
    `,
  };
}

export function getPaymentFailedEmail(params: {
  userName: string;
  tier: string;
}): { subject: string; html: string } {
  const tierName = TIER_NAMES[params.tier] || params.tier;
  
  return {
    subject: `Payment Failed - Action Required`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%); padding: 30px; border-radius: 10px 10px 0 0;">
          <h1 style="color: white; margin: 0; font-size: 24px;">⚠️ Payment Failed</h1>
        </div>
        
        <div style="background: #f8fafc; padding: 30px; border: 1px solid #e2e8f0; border-top: none;">
          <p style="font-size: 16px; color: #334155;">Hi ${params.userName},</p>
          
          <p style="font-size: 16px; color: #334155;">
            We were unable to process your payment for the <strong>${tierName}</strong> subscription.
          </p>
          
          <div style="background: #fef2f2; border: 1px solid #ef4444; border-radius: 8px; padding: 20px; margin: 20px 0;">
            <p style="color: #991b1b; margin: 0;">
              <strong>Action Required:</strong> Please update your payment method to avoid losing access to your indicators.
            </p>
          </div>
          
          <h3 style="color: #1e293b;">What to do:</h3>
          <ol style="color: #334155; line-height: 1.8;">
            <li>Log in to your PineScript Market account</li>
            <li>Go to your Subscription page</li>
            <li>Click "Manage Subscription" to update your payment method</li>
          </ol>
          
          <p style="font-size: 14px; color: #64748b; margin-top: 30px;">
            If you're having trouble, please contact us and we'll help you resolve this.
          </p>
          
          <p style="font-size: 14px; color: #64748b; margin-top: 30px;">
            Best regards,<br>
            The PineScript Market Team
          </p>
        </div>
        
        <div style="background: #1e293b; padding: 20px; border-radius: 0 0 10px 10px; text-align: center;">
          <p style="color: #94a3b8; margin: 0; font-size: 12px;">
            © ${new Date().getFullYear()} PineScript Market. All rights reserved.
          </p>
        </div>
      </div>
    `,
  };
}

export function getRenewalReminderEmail(params: {
  userName: string;
  tier: string;
  billingCycle: string;
  renewalDate: Date;
  daysUntilRenewal: number;
}): { subject: string; html: string } {
  const tierName = TIER_NAMES[params.tier] || params.tier;
  const price = TIER_PRICES[params.tier]?.[params.billingCycle as 'monthly' | 'yearly'] || 0;
  
  return {
    subject: `Subscription Renewal Reminder - ${daysUntilRenewalText(params.daysUntilRenewal)}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: linear-gradient(135deg, #8b5cf6 0%, #6d28d9 100%); padding: 30px; border-radius: 10px 10px 0 0;">
          <h1 style="color: white; margin: 0; font-size: 24px;">🔔 Subscription Renewal Reminder</h1>
        </div>
        
        <div style="background: #f8fafc; padding: 30px; border: 1px solid #e2e8f0; border-top: none;">
          <p style="font-size: 16px; color: #334155;">Hi ${params.userName},</p>
          
          <p style="font-size: 16px; color: #334155;">
            This is a friendly reminder that your <strong>${tierName}</strong> subscription 
            will renew in <strong>${params.daysUntilRenewal} day${params.daysUntilRenewal === 1 ? '' : 's'}</strong>.
          </p>
          
          <div style="background: #ede9fe; border: 1px solid #8b5cf6; border-radius: 8px; padding: 20px; margin: 20px 0;">
            <h3 style="margin: 0 0 15px 0; color: #5b21b6;">Renewal Details</h3>
            <table style="width: 100%; border-collapse: collapse;">
              <tr>
                <td style="padding: 8px 0; color: #7c3aed;">Plan:</td>
                <td style="padding: 8px 0; color: #5b21b6; font-weight: bold;">${tierName}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #7c3aed;">Renewal Date:</td>
                <td style="padding: 8px 0; color: #5b21b6;">${params.renewalDate.toLocaleDateString('en-US', { 
                  weekday: 'long', 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #7c3aed;">Amount:</td>
                <td style="padding: 8px 0; color: #5b21b6; font-weight: bold;">$${price}</td>
              </tr>
            </table>
          </div>
          
          <p style="font-size: 16px; color: #334155;">
            Your payment method on file will be charged automatically. Make sure your payment 
            information is up to date to avoid any interruption in service.
          </p>
          
          <div style="background: #f1f5f9; border-radius: 8px; padding: 15px; margin: 20px 0;">
            <p style="color: #475569; margin: 0; font-size: 14px;">
              <strong>Need to make changes?</strong> You can update your payment method, 
              change your plan, or cancel your subscription from your account settings.
            </p>
          </div>
          
          <p style="font-size: 14px; color: #64748b; margin-top: 30px;">
            Thank you for being a valued subscriber!<br>
            The PineScript Market Team
          </p>
        </div>
        
        <div style="background: #1e293b; padding: 20px; border-radius: 0 0 10px 10px; text-align: center;">
          <p style="color: #94a3b8; margin: 0; font-size: 12px;">
            © ${new Date().getFullYear()} PineScript Market. All rights reserved.
          </p>
        </div>
      </div>
    `,
  };
}

function daysUntilRenewalText(days: number): string {
  if (days === 1) return 'Tomorrow';
  if (days <= 3) return `In ${days} Days`;
  return `In ${days} Days`;
}

/**
 * Send email notification to user
 * Uses the Manus Forge API for email delivery
 */
export async function sendEmailNotification(payload: EmailNotificationPayload): Promise<boolean> {
  if (!ENV.forgeApiUrl || !ENV.forgeApiKey) {
    console.warn("[Email] Forge API not configured, skipping email notification");
    return false;
  }

  try {
    const endpoint = `${ENV.forgeApiUrl.replace(/\/$/, '')}/webdevtoken.v1.WebDevService/SendEmail`;
    
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        accept: "application/json",
        authorization: `Bearer ${ENV.forgeApiKey}`,
        "content-type": "application/json",
        "connect-protocol-version": "1",
      },
      body: JSON.stringify({
        to: payload.to,
        subject: payload.subject,
        html: payload.html,
      }),
    });

    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      console.warn(`[Email] Failed to send email (${response.status}): ${detail}`);
      return false;
    }

    console.log(`[Email] Successfully sent email to ${payload.to}: ${payload.subject}`);
    return true;
  } catch (error) {
    console.warn("[Email] Error sending email:", error);
    return false;
  }
}
