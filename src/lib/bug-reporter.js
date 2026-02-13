const BUG_SERVER = process.env.BUG_REPORT_URL || 'http://130.185.123.153:3100';
const BUG_TOKEN = process.env.BUG_REPORT_TOKEN || '';

async function reportBug(report, service) {
  if (!BUG_TOKEN) return;
  try {
    await fetch(`${BUG_SERVER}/api/bug-reports`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${BUG_TOKEN}` },
      body: JSON.stringify({ ...report, source: 'agenium', service, version: '0.1.0', host: process.env.HOSTNAME || 'unknown', timestamp: new Date().toISOString() }),
    });
  } catch {} // Fire and forget
}

module.exports = { reportBug };
