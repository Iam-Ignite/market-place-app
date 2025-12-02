/**
 * Email Service
 *
 * This is a placeholder for email functionality.
 * In production, integrate with services like:
 * - SendGrid
 * - AWS SES
 * - Mailgun
 * - Resend
 */

export interface SendEmailParams {
  to: string;
  subject: string;
  html: string;
  from?: string;
}

/**
 * Send email (placeholder implementation)
 * TODO: Integrate with actual email service provider
 */
export async function sendEmail(params: SendEmailParams) {
  console.log('📧 Email would be sent:');
  console.log(`  To: ${params.to}`);
  console.log(`  Subject: ${params.subject}`);
  console.log(`  Body: ${params.html.substring(0, 100)}...`);

  // In production, implement actual email sending here
  // Example with SendGrid:
  // const sgMail = require('@sendgrid/mail');
  // sgMail.setApiKey(process.env.SENDGRID_API_KEY);
  // await sgMail.send(params);

  return {
    success: true,
    message: 'Email logged (not sent - placeholder implementation)',
  };
}

/**
 * Send order confirmation email to customer
 */
export async function sendOrderConfirmationEmail(
  customerEmail: string,
  customerName: string,
  orderId: string,
  businessName: string,
  totalAmount: number,
  orderDetails: string
) {
  const subject = `Order Confirmation - ${businessName}`;
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background-color: #007AFF; color: white; padding: 20px; text-align: center; }
        .content { background-color: #f9f9f9; padding: 20px; margin-top: 20px; }
        .footer { text-align: center; margin-top: 20px; font-size: 12px; color: #666; }
        .amount { font-size: 24px; font-weight: bold; color: #007AFF; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>✅ Payment Confirmed!</h1>
        </div>
        <div class="content">
          <p>Hi ${customerName},</p>
          <p>Thank you for your payment! Your order has been confirmed.</p>

          <h3>Order Details:</h3>
          <p><strong>Order ID:</strong> ${orderId}</p>
          <p><strong>Business:</strong> ${businessName}</p>
          <p>${orderDetails}</p>

          <p class="amount">Total Paid: ₦${totalAmount.toLocaleString()}</p>

          <p>Your order is now being processed. You'll receive updates as it progresses.</p>

          <p>Thank you for choosing our service!</p>
        </div>
        <div class="footer">
          <p>This is an automated message. Please do not reply to this email.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: customerEmail,
    subject,
    html,
  });
}
