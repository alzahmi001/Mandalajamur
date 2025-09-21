/**
 * Export all sheets to CSV in a Drive folder and (optionally) push to GitHub.
 * Fill in CONFIG, then set a weekly trigger.
 */
const CONFIG = {
  SPREADSHEET_ID: 'PASTE_YOUR_SHEET_ID',
  DRIVE_FOLDER_ID: 'PASTE_BACKUP_FOLDER_ID',
  // Optional GitHub push
  GITHUB: {
    ENABLED: false,
    OWNER: 'alzahmi001',
    REPO: 'JAMURTIRAMPRO',
    BRANCH: 'main',
    TOKEN: 'PASTE_GITHUB_TOKEN' // create a secret token with repo scope
  }
};

function exportAllSheetsToCSV() {
  const ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
  const folder = DriveApp.getFolderById(CONFIG.DRIVE_FOLDER_ID);
  const dateTag = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyyMMdd-HHmm');

  ss.getSheets().forEach(sh => {
    const name = sh.getName();
    const csv = convertSheetToCsv_(sh);
    const fileName = `${name}-${dateTag}.csv`;
    folder.createFile(fileName, csv, MimeType.CSV);

    if (CONFIG.GITHUB.ENABLED) {
      pushToGitHub_(fileName, csv);
    }
  });
}

function convertSheetToCsv_(sheet) {
  const rng = sheet.getDataRange();
  const vals = rng.getValues();
  return vals.map(row => row.map(cell => {
    const s = cell === null ? '' : String(cell);
    return /[",
]/.test(s) ? `"${s.replace(/"/g,'""')}"` : s;
  }).join(',')).join('\n');
}

function pushToGitHub_(fileName, content) {
  const payload = {
    message: `backup: ${fileName}`,
    content: Utilities.base64Encode(content),
    branch: CONFIG.GITHUB.BRANCH
  };
  const url = `https://api.github.com/repos/${CONFIG.GITHUB.OWNER}/${CONFIG.GITHUB.REPO}/contents/schema/sample_csv/${fileName}`;
  const resp = UrlFetchApp.fetch(url, {
    method: 'put',
    headers: { Authorization: `token ${CONFIG.GITHUB.TOKEN}`, 'Accept':'application/vnd.github+json' },
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  });
  Logger.log(resp.getResponseCode() + ' ' + resp.getContentText());
}
