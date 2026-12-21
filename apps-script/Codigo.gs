/**
 * Toma de datos PRL – PREVIJOB Servicio de Prevención
 * Google Apps Script para enviar el documento Word (.docx) por correo.
 *
 * 1) Implementar > Nueva implementación > Aplicación web
 *    Ejecutar como: Yo · Quién tiene acceso: Cualquier usuario
 * 2) Copia la URL terminada en /exec para conectarla a toma-datos-web.
 */
const CLAVE = "previjob-toma-datos-2026";
const REMITENTE = "PREVIJOB Servicio de Prevención";

function doGet() {
  return json({ ok: true, servicio: "toma-datos-previjob" });
}

function doPost(e) {
  try {
    const b = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    if (b.clave !== CLAVE) return json({ ok: false, error: "Solicitud no autorizada." });

    const limpia = (s, n) => String(s || "").replace(/[\r\n]+/g, " ").slice(0, n);
    const reEmail = /^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/;

    const rawTo = Array.isArray(b.to) ? b.to : String(b.to || "").split(/[,;]+/);
    const destinos = rawTo.map(x => String(x || "").trim()).filter(Boolean);
    if (!destinos.length || destinos.length > 3 || !destinos.every(x => reEmail.test(x))) {
      return json({ ok: false, error: "Destinatarios no válidos." });
    }

    const bytes = Utilities.base64Decode(String(b.docxBase64 || ""));
    if (bytes.length < 500) return json({ ok: false, error: "Archivo Word no válido." });

    const nombre = limpia(b.filename, 100).replace(/[^\w.\- ]/g, "_") || "toma-datos.docx";
    const docx = Utilities.newBlob(
      bytes,
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      nombre
    );

    const asunto = limpia(b.subject, 160) || "Toma de datos PRL – PREVIJOB";
    const texto = String(b.text || "Se adjunta el documento Word de toma de datos PRL.").slice(0, 4000);

    GmailApp.sendEmail(destinos.join(","), asunto, texto, {
      name: REMITENTE,
      attachments: [docx]
    });
    return json({ ok: true });
  } catch (err) {
    return json({ ok: false, error: "Error al enviar: " + (err && err.message || err) });
  }
}

function json(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function autorizar() {
  GmailApp.getAliases();
}
