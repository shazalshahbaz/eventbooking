import fs from "fs";
import path from "path";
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

// Header injection se bachao: subject mein newline nahi
const cleanSubject = (s) => String(s).replace(/[\r\n]+/g, " ").trim().slice(0, 200);

const slug = (s) =>
  String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "email";

export const sendEmail = async ({ to, subject, text, html, attachments }) => {
  const mail = { from: env.emailFrom, to, subject: cleanSubject(subject), text, html, attachments };

  if (transporter) {
    await transporter.sendMail(mail);
    return;
  }

  // SMTP nahi: development mein terminal + HTML file
  if (env.nodeEnv === "development") {
    let file = "";
    if (html) {
      const dir = path.resolve("tmp-emails");
      fs.mkdirSync(dir, { recursive: true });
      file = path.join(dir, `${Date.now()}-${slug(mail.subject)}.html`);
      fs.writeFileSync(file, html, "utf8");
    }
    console.log("\n----- EMAIL (SMTP not configured) -----");
    console.log(`To: ${to}\nSubject: ${mail.subject}\n\n${text}`);
    if (attachments?.length) console.log(`\nAttachments: ${attachments.map((a) => a.filename).join(", ")}`);
    if (file) console.log(`\nHTML preview: ${file}`);
    console.log("---------------------------------------\n");
    return;
  }

  // Production mein link log nahi karte (wo secret ho sakta hai)
  throw new Error("Email service is not configured");
};