/**
 * Recibe los mensajes del formulario de contacto de la web Siete Ochenta
 * y los guarda como filas en la hoja "Contactos" de este Google Sheets.
 *
 * Se pega en: Extensiones > Apps Script (desde la hoja de cálculo).
 */

const SHEET_NAME = 'Contactos';
const HEADERS = ['Fecha', 'Nombre', 'Correo', 'Organización', 'Motivo', 'Mensaje'];
const NEWS_SHEET_NAME = 'Noticias';
const NEWS_HEADERS = ['Título', 'Descripción', 'Enlace', 'Etiqueta', 'Actualizado'];
const DEFAULT_NEWS_ROW = [
  'Boletín informativo · Agencia Cultural 7-80',
  'Consulta nuestro documento informativo más reciente con las novedades, jornadas y actividades de la Corporación Agencia Cultural 7-80.',
  'https://www.canva.com/design/DAHcnhRKTr0/3MdiTpNvJHLlccJreYZe-Q/view',
  'Documento oficial',
  'Actualización continua'
];
const MAX_LENGTH = 5000;

function doGet(e) {
  try {
    const tipo = (e && e.parameter && e.parameter.tipo) || '';
    if (tipo !== 'noticias') {
      return json({ result: 'ok' });
    }

    const sheet = getNewsSheet();
    const lastRow = sheet.getLastRow();
    if (lastRow < 2) {
      return json({ result: 'error', error: 'Sin documento configurado' });
    }

    const rows = sheet.getRange(2, 1, lastRow - 1, NEWS_HEADERS.length).getValues();
    let latest = null;
    for (let i = rows.length - 1; i >= 0; i--) {
      if (String(rows[i][2] || '').trim()) {
        latest = rows[i];
        break;
      }
    }

    if (!latest) {
      return json({ result: 'error', error: 'Sin enlace en Noticias' });
    }

    return json({
      result: 'success',
      title: String(latest[0] || '').trim(),
      description: String(latest[1] || '').trim(),
      url: String(latest[2] || '').trim(),
      label: String(latest[3] || '').trim(),
      updated: String(latest[4] || '').trim()
    });
  } catch (err) {
    return json({ result: 'error', error: String(err) });
  }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000); // evita que dos envíos simultáneos se pisen

  try {
    const p = (e && e.parameter) || {};

    // Campo trampa: si viene lleno, es un bot. Respondemos "ok" sin guardar.
    if (p.website) return json({ result: 'success' });

    if (!p.nombre || !p.correo || !p.mensaje) {
      return json({ result: 'error', error: 'Faltan campos obligatorios' });
    }

    const sheet = getSheet();
    sheet.appendRow([
      new Date(),
      clean(p.nombre),
      clean(p.correo),
      clean(p.organizacion),
      clean(p.motivo),
      clean(p.mensaje)
    ]);

    return json({ result: 'success' });
  } catch (err) {
    return json({ result: 'error', error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function getSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function getNewsSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(NEWS_SHEET_NAME) || ss.insertSheet(NEWS_SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(NEWS_HEADERS);
    sheet.getRange(1, 1, 1, NEWS_HEADERS.length).setFontWeight('bold');
    sheet.setFrozenRows(1);
    sheet.appendRow(DEFAULT_NEWS_ROW);
  }
  return sheet;
}

/** Recorta el texto y evita que se interprete como fórmula (=, +, -, @). */
function clean(value) {
  let text = String(value || '').trim().slice(0, MAX_LENGTH);
  if (/^[=+\-@]/.test(text)) text = "'" + text;
  return text;
}

function json(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
