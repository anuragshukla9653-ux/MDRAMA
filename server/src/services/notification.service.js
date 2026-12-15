import nodemailer from 'nodemailer';

// ──────────────────────────────────────────────────────────────────
// Nodemailer transporter — lazy async factory
//  • If SMTP_PASS is set → uses Gmail (needs Gmail App Password)
//  • Otherwise          → auto-creates a free Ethereal test account
//    Preview URL is printed to console so you can open the email!
// ──────────────────────────────────────────────────────────────────
let _transporter = null;

const getTransporter = async () => {
  if (_transporter) return _transporter;

  if (process.env.SMTP_USER && process.env.SMTP_PASS) {
    // ── Real Gmail SMTP ─────────────────────────────────────────
    _transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.SMTP_PORT) || 587,
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS   // must be a Gmail App Password
      }
    });
    console.log(`\x1b[32m✅ Nodemailer → Gmail SMTP (${process.env.SMTP_USER})\x1b[0m`);
  } else {
    // ── Ethereal auto test account (no config needed) ────────────
    const testAccount = await nodemailer.createTestAccount();
    _transporter = nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass
      }
    });
    console.log('\x1b[33m⚠️  Nodemailer → Ethereal test mode (no real emails sent)\x1b[0m');
    console.log(`\x1b[33m   Preview emails at: https://ethereal.email\x1b[0m`);
  }

  return _transporter;
};

const FROM_ADDRESS = `"${process.env.SMTP_FROM_NAME || 'MedAlert System'}" <${process.env.SMTP_FROM_EMAIL || process.env.SMTP_USER || 'no-reply@medalert.app'}>`;

// ──────────────────────────────────────────────
// Helper: send an email safely via nodemailer
// ──────────────────────────────────────────────
const sendEmail = async (mailOptions) => {
  try {
    const transport = await getTransporter();
    const info = await transport.sendMail({ from: FROM_ADDRESS, ...mailOptions });
    console.log(`\x1b[32m✉️  Email sent → ${mailOptions.to}\x1b[0m`);
    // If using Ethereal, print the preview URL to the terminal
    const previewUrl = nodemailer.getTestMessageUrl(info);
    if (previewUrl) {
      console.log(`\x1b[36m📧 Preview email here → ${previewUrl}\x1b[0m`);
    }
    return true;
  } catch (err) {
    console.error(`\x1b[31m❌ Email failed → ${mailOptions.to}: ${err.message}\x1b[0m`);
    return false;
  }
};


// ──────────────────────────────────────────────
// 1. Routine dose reminder → patient + caregivers
// ──────────────────────────────────────────────
export const sendNotificationAlert = async (patient, medicine, timeStr, caregivers = []) => {
  const caregiverEmails = caregivers.map(cg => cg.caregiverEmail).filter(Boolean);
  const recipients = [patient.email, ...caregiverEmails].filter(Boolean);

  console.log('\x1b[36m%s\x1b[0m',
    `💊 [DOSE REMINDER] Patient: ${patient.name} | Medicine: ${medicine.name} at ${timeStr}`);

  if (recipients.length === 0) return;

  await sendEmail({
    to: recipients.join(', '),
    subject: `💊 Medication Reminder: Time for ${patient.name}'s ${medicine.name}`,
    html: `
      <div style="font-family: sans-serif; padding: 20px; background: #0b0f19; color: #f8fafc; border-radius: 10px;">
        <h2 style="color: #3b82f6;">💊 Medication Time Reminder</h2>
        <p>Hello,</p>
        <p>It is <strong>${timeStr}</strong>, scheduled time for patient <strong>${patient.name}</strong> to take
           <strong>${medicine.name} (${medicine.dosage} ${medicine.dosageUnit})</strong>.</p>
        <p><em>Instructions: "${medicine.instructions || 'Take as prescribed'}"</em></p>
        <hr style="border-color: #334155; margin: 20px 0;" />
        <p style="font-size: 12px; color: #94a3b8;">Smart Medicine Reminder &amp; Health Monitoring System</p>
      </div>
    `
  });
};

// ──────────────────────────────────────────────
// 2. Skipped dose alert → caregivers only
// ──────────────────────────────────────────────
export const sendSkippedDoseCaregiverAlert = async (patient, medicine, timeStr, caregivers = []) => {
  const caregiverEmails = caregivers.map(cg => cg.caregiverEmail).filter(Boolean);

  console.log('\n\x1b[33m%s\x1b[0m',
    `⚠️ [SKIPPED DOSE] ${patient.name} SKIPPED ${medicine.name} at ${timeStr}`);

  if (caregiverEmails.length === 0) return;

  await sendEmail({
    to: caregiverEmails.join(', '),
    subject: `⚠️ Caregiver Notice: ${patient.name} Skipped Medication Dose`,
    html: `
      <div style="font-family: sans-serif; padding: 20px; background: #451a03; color: #fef3c7; border-radius: 10px; border: 2px solid #f59e0b;">
        <h2 style="color: #fbbf24; margin-top: 0;">⚠️ Skipped Medication Dose Alert</h2>
        <p>Attention Caregiver,</p>
        <p>Patient <strong>${patient.name}</strong> marked their scheduled dose as <strong>SKIPPED</strong>:</p>
        <ul>
          <li><strong>Medicine:</strong> ${medicine.name} (${medicine.dosage} ${medicine.dosageUnit})</li>
          <li><strong>Scheduled Time:</strong> ${timeStr}</li>
          <li><strong>Patient Phone:</strong> ${patient.phone || 'Not provided'}</li>
        </ul>
        <p>Please check in with the patient if necessary.</p>
      </div>
    `
  });
};

// ──────────────────────────────────────────────
// 3. Emergency missed dose alert → caregivers
// ──────────────────────────────────────────────
export const sendEmergencyCaregiverAlert = async (patient, medicine, timeStr, caregivers = []) => {
  const emergencyContact = patient.emergencyContact || {};
  const relativeName = emergencyContact.name || 'Emergency Contact';
  const relativePhone = emergencyContact.phone || 'N/A';
  const caregiverEmails = caregivers.map(cg => cg.caregiverEmail).filter(Boolean);

  console.log('\n\x1b[41m\x1b[37m %s \x1b[0m', '🚨 URGENT EMERGENCY ALERT TRIGGERED 🚨');
  console.log(`\x1b[31m[MISSED DOSE] ${patient.name} MISSED ${medicine.name} at ${timeStr}!\x1b[0m`);
  caregivers.forEach(cg =>
    console.log(`\x1b[33m[CAREGIVER] Dispatching to: ${cg.caregiverName} (${cg.caregiverEmail})\x1b[0m`)
  );

  if (caregiverEmails.length > 0) {
    await sendEmail({
      to: caregiverEmails.join(', '),
      subject: `🚨 EMERGENCY ALERT: ${patient.name} Missed Medication Dose!`,
      html: `
        <div style="font-family: sans-serif; padding: 20px; background: #450a0a; color: #fecdd3; border-radius: 10px; border: 2px solid #f43f5e;">
          <h1 style="color: #fb7185; margin-top: 0;">🚨 Emergency Missed Dose Alert</h1>
          <p>Attention Caregiver,</p>
          <p>Patient <strong>${patient.name}</strong> has <strong style="color: #ffe4e6; text-decoration: underline;">MISSED</strong> their scheduled medication dose:</p>
          <ul>
            <li><strong>Medicine:</strong> ${medicine.name} (${medicine.dosage} ${medicine.dosageUnit})</li>
            <li><strong>Scheduled Time:</strong> ${timeStr}</li>
            <li><strong>Patient Phone:</strong> ${patient.phone || 'Not provided'}</li>
          </ul>
          <div style="background: rgba(0,0,0,0.3); padding: 15px; border-radius: 8px; margin: 15px 0;">
            <p style="margin: 0;"><strong>Primary Relative Contact:</strong> ${relativeName} (${relativePhone})</p>
          </div>
          <p>Please attempt to contact the patient immediately to verify their safety!</p>
        </div>
      `
    });
  }

  return {
    patientName: patient.name,
    medicineName: medicine.name,
    relativeNotified: `${relativeName} (${relativePhone})`,
    caregiversNotifiedCount: caregivers.length
  };
};

// ──────────────────────────────────────────────
// 4. 🆘 SOS Alert → ALL caregivers immediately
// ──────────────────────────────────────────────
export const sendSOSAlert = async (patient, caregivers = [], locationInfo = null) => {
  const caregiverEmails = caregivers.map(cg => cg.caregiverEmail).filter(Boolean);
  const triggeredAt = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });

  console.log('\n\x1b[45m\x1b[37m %s \x1b[0m', '🆘 SOS ALERT TRIGGERED 🆘');
  console.log(`\x1b[35m[SOS] Patient: ${patient.name} (${patient.email}) triggered SOS at ${triggeredAt}\x1b[0m`);

  if (caregiverEmails.length === 0) {
    console.warn('⚠️  No caregivers to notify for SOS.');
    return { success: false, message: 'No caregivers linked to notify.', caregiversNotified: 0 };
  }

  caregivers.forEach(cg =>
    console.log(`\x1b[35m[SOS CAREGIVER] Notifying: ${cg.caregiverName} (${cg.caregiverEmail})\x1b[0m`)
  );

  const locationSection = locationInfo
    ? `<div style="background: rgba(0,0,0,0.3); padding: 15px; border-radius: 8px; margin: 15px 0;">
         <p style="margin: 0 0 8px;"><strong>📍 Last Known Location:</strong></p>
         <p style="margin: 0;">Lat: ${locationInfo.lat}, Lng: ${locationInfo.lng}</p>
         ${locationInfo.address ? `<p style="margin: 4px 0 0;">${locationInfo.address}</p>` : ''}
         <a href="https://maps.google.com/?q=${locationInfo.lat},${locationInfo.lng}" style="color: #f472b6; font-size: 13px;">View on Google Maps →</a>
       </div>`
    : `<p style="color: #f9a8d4;"><em>Location not available.</em></p>`;

  const caregiverListHTML = caregivers.map(cg =>
    `<li>${cg.caregiverName} (${cg.relationship || 'Caregiver'}) — ${cg.caregiverEmail}</li>`
  ).join('');

  const sent = await sendEmail({
    to: caregiverEmails.join(', '),
    subject: `🆘 SOS EMERGENCY: ${patient.name} Needs Immediate Help!`,
    html: `
      <div style="font-family: 'Segoe UI', sans-serif; padding: 24px; background: #1a0030; color: #f3e8ff; border-radius: 12px; border: 3px solid #a855f7; max-width: 600px; margin: auto;">
        <div style="text-align: center; margin-bottom: 20px;">
          <span style="font-size: 48px;">🆘</span>
          <h1 style="color: #e879f9; margin: 8px 0 4px;">SOS EMERGENCY ALERT</h1>
          <p style="color: #c084fc; margin: 0; font-size: 14px;">This is an automated emergency notification from MedAlert</p>
        </div>

        <div style="background: rgba(168,85,247,0.15); padding: 16px; border-radius: 8px; border-left: 4px solid #a855f7; margin-bottom: 20px;">
          <p style="margin: 0; font-size: 18px;">Patient <strong style="color: #f0abfc;">${patient.name}</strong> has triggered an <strong style="color: #f43f5e;">SOS EMERGENCY ALERT</strong> and may need immediate assistance!</p>
        </div>

        <table style="width: 100%; border-collapse: collapse; margin-bottom: 16px;">
          <tr style="border-bottom: 1px solid #4c1d95;">
            <td style="padding: 10px 0; color: #c084fc; width: 40%;">Patient Name</td>
            <td style="padding: 10px 0; font-weight: bold;">${patient.name}</td>
          </tr>
          <tr style="border-bottom: 1px solid #4c1d95;">
            <td style="padding: 10px 0; color: #c084fc;">Patient Email</td>
            <td style="padding: 10px 0;">${patient.email}</td>
          </tr>
          <tr style="border-bottom: 1px solid #4c1d95;">
            <td style="padding: 10px 0; color: #c084fc;">Patient Phone</td>
            <td style="padding: 10px 0;">${patient.phone || 'Not provided'}</td>
          </tr>
          <tr>
            <td style="padding: 10px 0; color: #c084fc;">Alert Time</td>
            <td style="padding: 10px 0;">${triggeredAt}</td>
          </tr>
        </table>

        ${locationSection}

        <div style="background: rgba(0,0,0,0.3); padding: 15px; border-radius: 8px; margin-bottom: 16px;">
          <p style="margin: 0 0 8px; color: #c084fc;"><strong>📋 Notified Caregivers:</strong></p>
          <ul style="margin: 0; padding-left: 18px; color: #f3e8ff;">
            ${caregiverListHTML}
          </ul>
        </div>

        <div style="background: #f43f5e22; border: 1px solid #f43f5e; padding: 14px; border-radius: 8px; text-align: center;">
          <p style="margin: 0; font-weight: bold; color: #fda4af; font-size: 15px;">
            ⚠️ Please contact the patient IMMEDIATELY and check on their safety!
          </p>
        </div>

        <hr style="border-color: #4c1d95; margin: 20px 0;" />
        <p style="font-size: 11px; color: #7c3aed; text-align: center; margin: 0;">
          MedAlert — Smart Medicine Reminder &amp; Health Monitoring System
        </p>
      </div>
    `
  });

  return {
    success: sent,
    message: sent
      ? `SOS alert sent to ${caregiverEmails.length} caregiver(s).`
      : 'SOS alert could not be delivered via email.',
    caregiversNotified: caregiverEmails.length,
    notifiedEmails: caregiverEmails,
    triggeredAt
  };
};
