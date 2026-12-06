module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!botToken || !chatId) {
    return res.status(200).json({ ok: true, skipped: 'Telegram not configured' });
  }
  const { userName, email, packName, price, credits, utr } = req.body || {};
  const text = [
    '💰 New UPI Payment Submitted!',
    '',
    `👤 User: ${userName || 'Student'} (${email || 'N/A'})`,
    `📦 Pack: ${packName || 'Credits'} (+${credits || 0} credits)`,
    `💵 Amount: ₹${price || 0}`,
    `🔢 UTR: ${utr || 'N/A'}`,
    '',
    '✅ Open your ScribNote Admin Shield panel to verify & approve.'
  ].join('\n');

  try {
    const tgRes = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text })
    });
    const data = await tgRes.json();
    return res.status(200).json({ ok: !!data.ok });
  } catch (err) {
    return res.status(500).json({ error: 'Telegram notify failed' });
  }
};
