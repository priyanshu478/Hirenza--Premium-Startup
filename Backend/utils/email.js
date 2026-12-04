import nodemailer from "nodemailer";

let transporter;

function getTransporter() {
    const host = process.env.SMTP_HOST;
    const port = Number(process.env.SMTP_PORT || 587);
    const user = process.env.SMTP_USER;
    const pass = process.env.SMTP_PASSWORD;

    if (!host || !user || !pass || !Number.isInteger(port) || port < 1 || port > 65535) {
        throw new Error("SMTP is not configured. Set SMTP_HOST, SMTP_PORT, SMTP_USER, and SMTP_PASSWORD.");
    }

    if (!transporter) {
        const secure = process.env.SMTP_SECURE
            ? process.env.SMTP_SECURE.toLowerCase() === "true"
            : port === 465;

        transporter = nodemailer.createTransport({
            host,
            port,
            secure,
            auth: { user, pass },
        });
    }

    return transporter;
}

function escapeHtml(value) {
    return value.replace(/[&<>"']/g, (character) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
    })[character]);
}

export async function sendVerificationEmail({ to, fullname, code }) {
    const mailer = getTransporter();
    const from = process.env.SMTP_FROM || process.env.SMTP_USER;
    const safeName = escapeHtml(fullname);

    await mailer.sendMail({
        from: `"Hirenza" <${from}>`,
        to,
        subject: "Your Hirenza verification code",
        text: `Hi ${fullname}, your Hirenza verification code is ${code}. It expires in 10 minutes. If you did not request this, you can ignore this email.`,
        html: `<div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;color:#0f172a"><div style="padding:28px;border-radius:20px;background:#4f46e5;color:#fff"><p style="margin:0 0 12px;font-size:13px;font-weight:bold;letter-spacing:2px">HIRENZA</p><h1 style="margin:0;font-size:26px">Verify your email</h1></div><div style="padding:28px 8px"><p>Hi ${safeName},</p><p>Enter this code to finish creating your account:</p><p style="margin:24px 0;padding:18px;border-radius:12px;background:#eef2ff;text-align:center;font-size:32px;font-weight:bold;letter-spacing:10px;color:#4338ca">${code}</p><p>This code expires in 10 minutes. If you did not request it, you can ignore this email.</p></div></div>`,
    });
}
