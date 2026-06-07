import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendWelcomeEmail(email: string, name: string, patientId: string) {
  try {
    // Note: onboarding@resend.dev is the default for testing unverified domains.
    // In production, you would use something like noreply@yourdomain.com
    const fromEmail = process.env.EMAIL_FROM || "onboarding@resend.dev";

    const data = await resend.emails.send({
      from: `Hospital Access <${fromEmail}>`,
      to: email,
      subject: "Welcome to the Patient Dashboard - Your Access ID",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #eaeaea; border-radius: 8px; overflow: hidden;">
          <div style="background-color: #111827; padding: 20px; text-align: center;">
            <h1 style="color: #ffffff; margin: 0; font-size: 24px;">Welcome to the Patient Portal</h1>
          </div>
          <div style="padding: 30px; color: #374151; line-height: 1.6;">
            <p>Hello <strong>${name}</strong>,</p>
            <p>Your patient account has been successfully created. We are glad to have you on board.</p>
            <div style="background-color: #f3f4f6; padding: 20px; border-radius: 6px; margin: 25px 0; text-align: center;">
              <p style="margin: 0 0 10px 0; font-size: 14px; color: #6b7280; text-transform: uppercase; font-weight: bold;">Your Patient ID</p>
              <p style="margin: 0; font-size: 32px; font-weight: bold; color: #2563eb; letter-spacing: 2px;">${patientId}</p>
            </div>
            <p style="margin-bottom: 25px;">Please use this Patient ID along with your password to log in to the patient dashboard and access your medical records.</p>
            <a href="${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/patient/login" style="display: inline-block; background-color: #2563eb; color: #ffffff; text-decoration: none; padding: 12px 24px; border-radius: 6px; font-weight: bold;">Go to Login</a>
          </div>
          <div style="background-color: #f9fafb; padding: 15px; text-align: center; font-size: 12px; color: #9ca3af; border-top: 1px solid #eaeaea;">
            <p style="margin: 0;">This is an automated message, please do not reply.</p>
          </div>
        </div>
      `,
    });
    
    console.log("Welcome email sent successfully:", data);
    return { success: true, data };
  } catch (error) {
    console.error("Failed to send welcome email:", error);
    return { success: false, error };
  }
}
