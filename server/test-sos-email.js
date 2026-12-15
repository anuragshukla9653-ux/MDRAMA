import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
dotenv.config();

console.log('\n🔍 Testing Nodemailer with Gmail SMTP...');
console.log(`   SMTP_USER : ${process.env.SMTP_USER}`);
console.log(`   SMTP_HOST : ${process.env.SMTP_HOST}`);
console.log(`   SMTP_PORT : ${process.env.SMTP_PORT}`);
console.log(`   SMTP_PASS : ${'*'.repeat((process.env.SMTP_PASS || '').length)}\n`);

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.SMTP_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

try {
  // 1. Verify connection
  await transporter.verify();
  console.log('✅ Gmail SMTP connection verified!\n');

  // 2. Send a real test SOS email to yourself
  const info = await transporter.sendMail({
    from: `"MedAlert SOS Test" <${process.env.SMTP_USER}>`,
    to: process.env.SMTP_USER,           // sends to yourself
    subject: '🆘 SOS TEST EMAIL — MedAlert Working!',
    html: `
      <div style="font-family:'Segoe UI',sans-serif;padding:24px;background:#1a0030;color:#f3e8ff;border-radius:12px;border:3px solid #a855f7;max-width:600px;margin:auto;">
        <div style="text-align:center;margin-bottom:20px;">
          <span style="font-size:52px;">🆘</span>
          <h1 style="color:#e879f9;margin:8px 0 4px;">SOS EMERGENCY ALERT</h1>
          <p style="color:#c084fc;margin:0;font-size:14px;">This is a test from MedAlert SOS system</p>
        </div>
        <div style="background:rgba(168,85,247,0.15);padding:16px;border-radius:8px;border-left:4px solid #a855f7;margin-bottom:20px;">
          <p style="margin:0;font-size:18px;">
            Patient <strong style="color:#f0abfc;">Test Patient</strong> has triggered an 
            <strong style="color:#f43f5e;">SOS EMERGENCY ALERT</strong> and may need immediate assistance!
          </p>
        </div>
        <table style="width:100%;border-collapse:collapse;margin-bottom:16px;">
          <tr style="border-bottom:1px solid #4c1d95;">
            <td style="padding:10px 0;color:#c084fc;width:40%;">Patient Name</td>
            <td style="padding:10px 0;font-weight:bold;">Test Patient</td>
          </tr>
          <tr style="border-bottom:1px solid #4c1d95;">
            <td style="padding:10px 0;color:#c084fc;">Patient Phone</td>
            <td style="padding:10px 0;">+91 9999999999</td>
          </tr>
          <tr>
            <td style="padding:10px 0;color:#c084fc;">Alert Time</td>
            <td style="padding:10px 0;">${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}</td>
          </tr>
        </table>
        <div style="background:#f43f5e22;border:1px solid #f43f5e;padding:14px;border-radius:8px;text-align:center;">
          <p style="margin:0;font-weight:bold;color:#fda4af;font-size:15px;">
            ✅ Nodemailer is working! Real SOS emails will be sent to your caregivers.
          </p>
        </div>
        <hr style="border-color:#4c1d95;margin:20px 0;"/>
        <p style="font-size:11px;color:#7c3aed;text-align:center;margin:0;">
          MedAlert — Smart Medicine Reminder &amp; Health Monitoring System
        </p>
      </div>
    `
  });

  console.log('✅ TEST EMAIL SENT SUCCESSFULLY!');
  console.log(`   Message ID : ${info.messageId}`);
  console.log(`   Sent to    : ${process.env.SMTP_USER}`);
  console.log('\n📬 Check your Gmail inbox for the SOS test email!\n');

} catch (err) {
  console.error('❌ SMTP Test Failed:', err.message);
  if (err.message.includes('Invalid login')) {
    console.error('   → The App Password is wrong or 2FA is not enabled on Gmail.');
  } else if (err.message.includes('ECONNREFUSED') || err.message.includes('ETIMEDOUT')) {
    console.error('   → Cannot reach Gmail SMTP. Check your internet connection.');
  }
  process.exit(1);
}
