import "server-only";
import { Resend } from "resend";
import { env } from "@/lib/server/env";

export type EmailMessage = {
  to: string;
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
};

const resend = env.RESEND_API_KEY ? new Resend(env.RESEND_API_KEY) : null;

export async function sendEmail(message: EmailMessage): Promise<void> {
  if (!resend) {
    console.info(
      `[email] RESEND_API_KEY absent — email non envoyé.\nÀ : ${message.to}\nObjet : ${message.subject}\n\n${message.text}`,
    );
    return;
  }

  const { error } = await resend.emails.send({
    from: env.EMAIL_FROM,
    to: message.to,
    subject: message.subject,
    html: message.html,
    text: message.text,
    replyTo: message.replyTo,
  });

  if (error) {
    throw new Error(`Échec de l'envoi de l'email « ${message.subject} » : ${error.message}`);
  }
}

export async function sendEmailsSafely(messages: EmailMessage[]): Promise<void> {
  const results = await Promise.allSettled(messages.map(sendEmail));
  for (const result of results) {
    if (result.status === "rejected") {
      console.error("[email]", result.reason);
    }
  }
}
