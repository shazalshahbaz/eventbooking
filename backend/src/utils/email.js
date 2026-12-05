import nodemailer from "nodemailer";
import { env } from "../config/env.js";

const transporter = env.smtpHost
  ? nodemailer.createTransport({
      host: env.smtpHost,
      port: env.smtpPort,
      secure: env.smtpPort === 465,
      auth: env.smtpUser ? { user: env.smtpUser, pass: env.smtpPass } : undefined,
    })
  : null;

export const sendEmail = async ({ to, subject, text }) => {
  if (transporter) {
    await transporter.sendMail({ from: env.emailFrom, to, subject, text });
    return;
  }

  // Email service nahi: development mein terminal mein dikha dete hain
  if (env.nodeEnv === "development") {
    console.log("\n----- EMAIL (SMTP not configured) -----");
    console.log(`To: ${to}\nSubject: ${subject}\n\n${text}`);
    console.log("---------------------------------------\n");
    return;
  }

  // Production mein link log nahi karte (wo secret hai)
  throw new Error("Email service is not configured");
};