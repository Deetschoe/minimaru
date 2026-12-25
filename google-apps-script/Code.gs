/**
 * @OnlyCurrentDoc
 * (The line above limits this script to the one sheet it lives in. It cannot touch your other files.)
 *
 * Minimaru website -> one Google Sheet with three tabs.
 *
 *   "Sign-ups"       Drop sign-ups from the home page (the pop-up and the sign-up block).
 *                    One row per email address. This is the list that gets the drop discount code.
 *
 *   "Creator forms"  Creator program applications. Every application is a new row.
 *
 *   "Returns"        Swap and return requests from the support page. Every request is a new row.
 *
 * Someone who only applied or asked for a swap has NOT asked for marketing emails,
 * so they are never added to "Sign-ups".
 *
 * Paste this whole file into the Apps Script editor opened FROM your sheet
 * (Extensions > Apps Script), then Deploy > New deployment > Web app:
 *   Execute as:      Me
 *   Who has access:  Anyone
 * Copy the "Web app URL" into SHEET_ENDPOINT in config.js.
 * Full steps are in README.md.
 *
 * Changed this file later? Deploy > Manage deployments > pencil icon > Version: New version > Deploy.
 * (That keeps the same web app URL. "New deployment" would give you a new URL.)
 */

// Tab names. All three tabs are created automatically if missing.
var SIGNUPS_TAB = 'Sign-ups';
var CREATORS_TAB = 'Creator forms';
var RETURNS_TAB = 'Returns';

// Where the short "new request" note goes: one for every swap / return request and every
// creator application. Hitting reply on a note answers the customer directly.
// Set to '' to turn notes off. Email sign-ups never send a note.
var NOTIFY_EMAIL = 'minimaruclothing@gmail.com';

// The email with the discount code, sent through Resend the moment someone new signs up.
// Nothing is sent until SIGNUP_CODE, MAIL_ADDRESS and the API key are all filled in.
// The API key does NOT go in this file: Project Settings > Script properties > RESEND_API_KEY.
var SIGNUP_CODE = 'CREW15'; // Must already work at checkout before you fill it in.
var MAIL_ADDRESS = '';    // Postal address shown at the bottom (US law requires one in marketing email; a PO box is fine).
var MAIL_FROM = 'Minimaru Clothing <hello@minimaru.shop>';
var MAIL_REPLY_TO = 'minimaruclothing@gmail.com';
var DROP_LINE = 'Pre-orders open January 1 at 3 PM EST.';
var SENT_HEADER = 'Code sent';   // Column C of Sign-ups: when the code went out. Empty = not sent.

var MIN_PICKS = 1;
var MAX_PICKS = 4;

var SIGNUPS_HEADERS = ['Email', 'Signed up'];
var CREATORS_HEADERS = [
  'Received', 'Status', 'Name', 'Email', 'Based in', 'What are you into?', 'Videos they would make', 'Link', 'Will post 3 videos',
  'Pick 1', 'Size 1', 'Pick 2', 'Size 2', 'Pick 3', 'Size 3', 'Pick 4', 'Size 4',
  'Notes'
];
var RETURNS_HEADERS = [
  'Received', 'Status', 'Email', 'Order number', 'Purchase date', 'What they need',
  'What went wrong', 'Send replacement to', 'Can drop it off once they have the label?', 'Notes'
];
var NEEDS = ['Size swap', 'Return', 'Arrived damaged or wrong'];
var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);

    var data = JSON.parse((e && e.postData && e.postData.contents) || '{}');

    // Spam trap: the hidden "website" field is only ever filled by bots.
    if (data.website) return json({ ok: true });

    var email = String(data.email == null ? '' : data.email).trim().slice(0, 120);
    if (!EMAIL_RE.test(email)) return json({ ok: false, error: 'Invalid email' });

    if (data.type === 'signup') return json(saveSignup(email));
    if (data.type === 'return') return json(saveReturn(email, data));
    return json(saveApplication(email, data));
  } catch (err) {
    return json({ ok: false, error: 'Server error' });
  } finally {
    try { lock.releaseLock(); } catch (ignore) {}
  }
}

// Home page sign-up: just the email. Signing up twice does not add a second row.
function saveSignup(email) {
  var sheet = getSheet(SIGNUPS_TAB, SIGNUPS_HEADERS);
  if (hasEmail(sheet, email)) return { ok: true };
  sheet.appendRow([clean(email, 120), new Date()]);
  // The sign-up is saved: a mail problem must never turn into an error for the visitor.
  try { sendCodeToRow(sheet, sheet.getLastRow(), email); } catch (err) { console.error('Code email failed: ' + err); }
  return { ok: true };
}

// Emails the code and notes the time in column C. Does nothing until the settings are filled in.
function sendCodeToRow(sheet, row, email) {
  if (!mailReady()) return false;
  var head = sheet.getRange(1, 3);
  if (!head.getValue()) head.setValue(SENT_HEADER).setFontWeight('bold');
  if (head.getValue() !== SENT_HEADER) throw new Error('Column C of Sign-ups is in use; it must be "' + SENT_HEADER + '"');
  sendCode(email);
  sheet.getRange(row, 3).setValue(new Date());
  return true;
}

function resendKey() { return PropertiesService.getScriptProperties().getProperty('RESEND_API_KEY'); }
function mailReady() { return !!(SIGNUP_CODE && MAIL_ADDRESS && resendKey()); }

function sendCode(email) {
  var bye = 'You got this because you signed up at minimaru.shop. To unsubscribe, reply with "unsubscribe".';
  var res = UrlFetchApp.fetch('https://api.resend.com/emails', {
    method: 'post',
    contentType: 'application/json',
    headers: { Authorization: 'Bearer ' + resendKey() },
    muteHttpExceptions: true,
    payload: JSON.stringify({
      from: MAIL_FROM,
      to: [email],
      reply_to: MAIL_REPLY_TO,
      subject: 'Your 15% off code for Drop v1',
      headers: { 'List-Unsubscribe': '<mailto:' + MAIL_REPLY_TO + '?subject=unsubscribe>' },
      text: 'Welcome aboard.\n\nYour 15% off code for Drop v1: ' + SIGNUP_CODE + '\n\n' + DROP_LINE +
        '\nhttps://www.minimaru.shop\n\nMinimaru Clothing\n' + MAIL_ADDRESS + '\n' + bye,
      html: codeEmailHtml(bye)
    })
  });
  if (res.getResponseCode() >= 300) throw new Error('Resend ' + res.getResponseCode() + ': ' + res.getContentText().slice(0, 300));
}

// The email itself. Photos are real product photos in website/assets/email (JPG, because some mail apps can't show webp).
function codeEmailHtml(bye) {
  var img = 'https://www.minimaru.shop/assets/email/';
  return '<div style="background:#ffffff;font-family:Helvetica,Arial,sans-serif;color:#111;text-align:center">' +
    '<div style="max-width:560px;margin:0 auto;padding:28px 16px">' +
    '<img src="https://www.minimaru.shop/assets/favicon.png" alt="Minimaru" width="52" height="52" style="display:inline-block">' +
    '<h1 style="font-size:26px;margin:16px 0 20px">Welcome aboard.</h1>' +
    '<img src="' + img + 'hero.jpg" alt="Red Hair Pirates jacket with a small embroidered skull on the chest" width="528" style="display:block;width:100%;height:auto;border-radius:10px">' +
    '<p style="font-size:17px;margin:26px 0 12px">Here\'s your 15% off code for Drop v1.</p>' +
    '<p style="font-size:28px;font-weight:bold;letter-spacing:3px;background:#f2d16b;border-radius:10px;padding:18px;margin:0 0 16px">' + SIGNUP_CODE + '</p>' +
    '<p style="font-size:16px;margin:0 0 22px">' + DROP_LINE + '</p>' +
    '<p style="margin:0 0 34px"><a href="https://www.minimaru.shop/drop" style="display:inline-block;background:#111;color:#fff;text-decoration:none;font-weight:bold;font-size:16px;padding:14px 28px;border-radius:999px">See the drop</a></p>' +
    '<p style="font-size:14px;color:#555;margin:0 0 12px">Some of our embroidery so far</p>' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>' +
    '<td width="50%" style="padding-right:6px"><img src="' + img + 'jolyne.jpg" alt="Jolyne embroidery on a cream hoodie" width="258" style="display:block;width:100%;height:auto;border-radius:10px"></td>' +
    '<td width="50%" style="padding-left:6px"><img src="' + img + 'red-hair.jpg" alt="Red Hair Pirates skull embroidery, close up" width="258" style="display:block;width:100%;height:auto;border-radius:10px"></td>' +
    '</tr></table>' +
    '<p style="font-size:12px;color:#777;line-height:1.6;margin:30px 0 0">Minimaru Clothing<br>' + MAIL_ADDRESS + '<br>' + bye + '</p></div></div>';
}

// Run from the editor to email yourself the code. It also asks for the permission the email needs.
function testCodeEmail() {
  if (!mailReady()) throw new Error('Fill in SIGNUP_CODE, MAIL_ADDRESS and the RESEND_API_KEY script property first.');
  sendCode(NOTIFY_EMAIL);
}

// Run from the editor to email the code to everyone who signed up and never got it. At most 80 per run
// (Resend's free plan has a daily limit); run it again the next day for the rest.
function sendMissingCodes() {
  if (!mailReady()) throw new Error('Fill in SIGNUP_CODE, MAIL_ADDRESS and the RESEND_API_KEY script property first.');
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var sheet = getSheet(SIGNUPS_TAB, SIGNUPS_HEADERS), sent = 0;
    for (var row = 2; row <= sheet.getLastRow() && sent < 80; row++) {
      var email = String(sheet.getRange(row, 1).getValue()).trim().replace(/^'/, '');
      if (!EMAIL_RE.test(email) || sheet.getRange(row, 3).getValue()) continue;
      sendCodeToRow(sheet, row, email);
      sent++;
      Utilities.sleep(250);
    }
    Logger.log('Sent ' + sent);
  } finally { lock.releaseLock(); }
}

// Support page: "Start a swap or return".
function saveReturn(email, data) {
  var order = clean(data.order, 40);
  var purchased = clean(data.purchased, 40);
  var need = NEEDS.indexOf(data.need) !== -1 ? data.need : 'Size swap';
  var dropoff = clean(data.dropoff, 40);
  var details = clean(data.details, 800);
  // A plain return is a refund, so there is nothing to send back out.
  var shipto = '';
  if (need !== 'Return') {
    var address = clean(data.address, 300);
    shipto = data.shipto === 'A new address' && address ? 'New address: ' + address : 'Same address as the order';
  }
  if (!order) return { ok: false, error: 'Missing order number' };

  getSheet(RETURNS_TAB, RETURNS_HEADERS).appendRow(
    [new Date(), 'New', clean(email, 120), order, purchased, need, details, shipto, dropoff, '']);

  notify(need + ': order ' + order,
    'Request: ' + need + '\nOrder number: ' + order + '\nPurchase date: ' + purchased +
    '\nWhat went wrong: ' + details + (shipto ? '\nSend the replacement to: ' + shipto : '') +
    '\nCan drop it off once they have the label: ' + dropoff + '\nCustomer email: ' + email +
    '\n\nReply to this email to answer them. The request is also in the Returns tab of the sheet.', email);
  return { ok: true };
}

// Creator program application.
function saveApplication(email, data) {
  var name = clean(data.name, 80);
  var location = clean(data.location, 80);
  var about = clean(data.about, 600);
  var make = clean(data.make, 600);
  var link = clean(data.link, 300);
  var picks = (data.picks instanceof Array ? data.picks : []).slice(0, MAX_PICKS);

  if (!name || !location || !about || !make) return { ok: false, error: 'Missing answers' };
  if (!/^https?:\/\//i.test(link)) return { ok: false, error: 'Invalid link' };
  if (data.videos !== 'Yes') return { ok: false, error: 'Must agree to post 3 videos' };
  if (picks.length < MIN_PICKS) return { ok: false, error: 'Pick at least ' + MIN_PICKS + ' design' + (MIN_PICKS === 1 ? '' : 's') };

  var line = [new Date(), 'New', name, clean(email, 120), location, about, make, link, 'Yes'];
  var summary = [];
  for (var i = 0; i < MAX_PICKS; i++) {
    var p = picks[i] || {};
    line.push(clean(p.name, 80), clean(p.size, 12));
    if (picks[i]) summary.push(clean(p.name, 80) + ' (' + clean(p.size, 12) + ')');
  }
  line.push('');
  getSheet(CREATORS_TAB, CREATORS_HEADERS).appendRow(line);

  notify('New Minimaru creator application: ' + name,
    name + ' <' + email + '>\n' + location + '\n' + link + '\n\nPicks: ' + summary.join(', ') + '\nAgreed to post 3 videos (25 to 30 s) wearing them.\n\nInto: ' + about + '\n\nVideos they would make: ' + make, email);
  return { ok: true };
}

// The row is already saved when this runs, so a mail problem must never turn into an error for the visitor.
// replyTo is the customer, so answering the note answers them.
function notify(subject, body, replyTo) {
  if (!NOTIFY_EMAIL) return;
  try { MailApp.sendEmail({ to: NOTIFY_EMAIL, subject: subject, body: body, replyTo: replyTo, name: 'Minimaru site' }); } catch (ignore) {}
}

// Opening the web app URL in a browser shows this, so you can check it is live.
function doGet() {
  return json({ ok: true, service: 'minimaru-sheet' });
}

function getSheet(name, headers) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(name) || ss.insertSheet(name);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
    // Keep what people typed exactly as typed: without this, Sheets turns an order number
    // like 0012345 into 12345 and an answer like 12-25 into a date. Date columns are left alone.
    try {
      headers.forEach(function (h, i) {
        if (h !== 'Received' && h !== 'Signed up') {
          sheet.getRange(1, i + 1, sheet.getMaxRows(), 1).setNumberFormat('@');
        }
      });
    } catch (err) {}
  }
  return sheet;
}

// Is this email already in the tab? Capital letters do not matter.
function hasEmail(sheet, email) {
  var last = sheet.getLastRow();
  if (last < 2) return false;
  var want = plainEmail(email);
  var values = sheet.getRange(2, 1, last - 1, 1).getValues();
  for (var i = 0; i < values.length; i++) {
    if (plainEmail(values[i][0]) === want) return true;
  }
  return false;
}

// For comparing only: lower case, and without the leading ' that clean() adds to stop formulas.
function plainEmail(value) {
  return String(value).trim().replace(/^'/, '').toLowerCase();
}

// Trim, cap length, and stop a cell from being read as a formula.
function clean(value, max) {
  var s = String(value == null ? '' : value).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, max);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// Run this once from the editor (pick testWrite in the toolbar, press Run) to authorize the script and confirm it can
// write to the sheet. It should leave ONE row in each tab: "Sign-ups" (test@example.com),
// "Creator forms" (Test Person) and "Returns" (order 1234567890). Delete those three rows afterwards.
function testWrite() {
  var post = function (body) { return doPost({ postData: { contents: JSON.stringify(body) } }).getContent(); };
  Logger.log('signup: ' + post({ type: 'signup', email: 'test@example.com' }));
  Logger.log('application: ' + post({
    name: 'Test Person', email: 'test@example.com', location: 'Test City',
    about: 'Test answer one', make: 'Test answer two', link: 'https://example.com',
    videos: 'Yes',
    picks: [{ name: 'Ramen Hoodie', size: 'L' }, { name: 'Pineabur Bucket Hat', size: 'One size' }]
  }));
  Logger.log('swap: ' + post({
    type: 'return', email: 'test@example.com', order: '1234567890', purchased: 'Dec 2',
    need: 'Size swap', details: 'Test: too small, need an L instead of an M', shipto: 'Same address as my order', dropoff: 'Yes'
  }));
}
