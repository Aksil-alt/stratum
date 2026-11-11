import "server-only";
import type { Prisma } from "@prisma/client";
import { formatBytes } from "@/lib/format";
import { summarizeRequest, requestTypeLabel, type SummaryRow } from "@/lib/request-summary";
import { absoluteUrl, siteConfig } from "@/lib/site";
import type { ContactMessageValues } from "@/lib/validation";
import { fileDownloadUrl } from "@/lib/server/storage";
import type { EmailMessage } from "@/lib/server/email/send";

export type RequestWithRelations = Prisma.RequestGetPayload<{ include: { user: true; files: true } }>;

type LinkItem = { label: string; href: string };

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function multiline(value: string): string {
  return escapeHtml(value).replaceAll("\n", "<br />");
}

function rowsTable(rows: SummaryRow[]): string {
  const body = rows
    .map(
      (row) =>
        `<tr><td style="padding:6px 12px 6px 0;color:#6b7280;white-space:nowrap;vertical-align:top">${escapeHtml(row.label)}</td><td style="padding:6px 0;color:#111827;font-weight:500">${escapeHtml(row.value)}</td></tr>`,
    )
    .join("");
  return `<table style="border-collapse:collapse;font-size:14px;width:100%">${body}</table>`;
}

function section(title: string, content: string): string {
  return `<h2 style="font-size:15px;margin:28px 0 10px;color:#111827">${escapeHtml(title)}</h2>${content}`;
}

function linksList(links: LinkItem[]): string {
  const items = links
    .map((link) => `<li style="margin:4px 0"><a href="${escapeHtml(link.href)}" style="color:#0e7490">${escapeHtml(link.label)}</a></li>`)
    .join("");
  return `<ul style="padding-left:18px;margin:0;font-size:14px">${items}</ul>`;
}

function layout(heading: string, content: string): string {
  return `<!doctype html><html lang="fr"><body style="margin:0;background:#f4f5f7;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif">
<div style="max-width:600px;margin:0 auto;padding:32px 16px">
<div style="background:#ffffff;border-radius:12px;padding:32px;border:1px solid #e5e7eb">
<p style="margin:0 0 24px;font-weight:700;font-size:18px;color:#0e7490">${escapeHtml(siteConfig.name)}</p>
<h1 style="font-size:20px;margin:0 0 16px;color:#111827">${escapeHtml(heading)}</h1>
${content}
</div>
<p style="text-align:center;color:#9ca3af;font-size:12px;margin-top:16px">${escapeHtml(siteConfig.name)} · ${escapeHtml(siteConfig.contact.address)}</p>
</div></body></html>`;
}

function rowsText(rows: SummaryRow[]): string {
  return rows.map((row) => `${row.label} : ${row.value}`).join("\n");
}

function fileLinks(request: RequestWithRelations): LinkItem[] {
  return request.files.map((file) => ({
    label: `${file.originalName} (${formatBytes(file.sizeBytes)})`,
    href: fileDownloadUrl(file),
  }));
}

function customerRows(request: RequestWithRelations): SummaryRow[] {
  return [
    { label: "Nom", value: request.user.name },
    { label: "Email", value: request.user.email },
    { label: "Téléphone", value: request.user.phone ?? "—" },
  ];
}

export function adminRequestEmail(request: RequestWithRelations, adminEmail: string): EmailMessage {
  const summary = summarizeRequest(request);
  const files = fileLinks(request);
  const confirmationUrl = absoluteUrl(`/confirmation/${request.id}`);
  const freeText = request.type === "CUSTOM_DESIGN" ? request.description : request.notes;
  const freeTextTitle = request.type === "CUSTOM_DESIGN" ? "Description du besoin" : "Notes du client";

  const html = layout(
    `Nouvelle demande ${request.reference}`,
    [
      `<p style="font-size:14px;color:#374151;margin:0">${escapeHtml(requestTypeLabel(request.type))} reçue le ${escapeHtml(request.createdAt.toLocaleString("fr-FR"))}.</p>`,
      section("Client", rowsTable(customerRows(request))),
      section("Demande", rowsTable(summary)),
      freeText ? section(freeTextTitle, `<p style="font-size:14px;color:#111827;margin:0">${multiline(freeText)}</p>`) : "",
      section("Fichiers", files.length > 0 ? linksList(files) : `<p style="font-size:14px;margin:0">Aucun fichier joint.</p>`),
      `<p style="margin:28px 0 0;font-size:14px"><a href="${escapeHtml(confirmationUrl)}" style="color:#0e7490">Voir le récapitulatif en ligne</a></p>`,
    ].join(""),
  );

  const text = [
    `Nouvelle demande ${request.reference} — ${requestTypeLabel(request.type)}`,
    "",
    rowsText(customerRows(request)),
    "",
    rowsText(summary),
    freeText ? `\n${freeTextTitle} :\n${freeText}` : "",
    "",
    "Fichiers :",
    files.length > 0 ? files.map((file) => `- ${file.label} : ${file.href}`).join("\n") : "Aucun fichier joint.",
    "",
    `Récapitulatif : ${confirmationUrl}`,
  ].join("\n");

  return {
    to: adminEmail,
    subject: `[${siteConfig.name}] Nouvelle demande ${request.reference} — ${requestTypeLabel(request.type)}`,
    html,
    text,
    replyTo: request.user.email,
  };
}

export function customerRequestEmail(request: RequestWithRelations): EmailMessage {
  const summary = summarizeRequest(request);
  const confirmationUrl = absoluteUrl(`/confirmation/${request.id}`);
  const intro =
    request.type === "CUSTOM_DESIGN"
      ? "Notre équipe de modélisation étudie votre projet et revient vers vous sous 48 h ouvrées avec une proposition et un devis."
      : "Notre atelier vérifie votre fichier (épaisseurs, orientation, supports) et vous envoie un devis définitif sous 24 h ouvrées.";

  const html = layout(
    `Merci ${request.user.name}, votre demande est bien reçue`,
    [
      `<p style="font-size:14px;color:#374151;line-height:1.6;margin:0">Référence : <strong>${escapeHtml(request.reference)}</strong></p>`,
      `<p style="font-size:14px;color:#374151;line-height:1.6">${escapeHtml(intro)}</p>`,
      section("Récapitulatif", rowsTable(summary)),
      `<p style="margin:28px 0 0"><a href="${escapeHtml(confirmationUrl)}" style="display:inline-block;background:#0e7490;color:#ffffff;text-decoration:none;padding:10px 18px;border-radius:8px;font-size:14px;font-weight:600">Suivre ma demande</a></p>`,
      `<p style="font-size:13px;color:#6b7280;margin-top:28px">Une question ? Répondez simplement à cet email ou appelez-nous au ${escapeHtml(siteConfig.contact.phone)}.</p>`,
    ].join(""),
  );

  const text = [
    `Merci ${request.user.name}, votre demande est bien reçue.`,
    `Référence : ${request.reference}`,
    "",
    intro,
    "",
    rowsText(summary),
    "",
    `Suivre ma demande : ${confirmationUrl}`,
  ].join("\n");

  return {
    to: request.user.email,
    subject: `Votre demande ${request.reference} est bien reçue`,
    html,
    text,
    replyTo: siteConfig.contact.email,
  };
}

export function adminContactEmail(message: ContactMessageValues, adminEmail: string): EmailMessage {
  const rows: SummaryRow[] = [
    { label: "Nom", value: message.name },
    { label: "Email", value: message.email },
    { label: "Objet", value: message.subject },
  ];

  return {
    to: adminEmail,
    subject: `[${siteConfig.name}] Contact : ${message.subject}`,
    html: layout(
      "Nouveau message de contact",
      [rowsTable(rows), section("Message", `<p style="font-size:14px;color:#111827;margin:0">${multiline(message.message)}</p>`)].join(""),
    ),
    text: `${rowsText(rows)}\n\n${message.message}`,
    replyTo: message.email,
  };
}
