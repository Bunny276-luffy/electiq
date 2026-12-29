export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }
  const key = process.env.GOOGLE_API_KEY;
  const body = req.body || {};
  const message = body.message || body.prompt || '';
  if (!key) {
    res.status(200).json({ reply: `Echo (offline fallback): ${message}` });
    return;
  }
  try {
    const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({ contents: [{ parts: [{ text: message }] }] })
    });
    const data = await r.json();
    const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text || 'No response';
    res.status(200).json({ reply });
  } catch (e) {
    res.status(200).json({ reply: `Offline fallback: ${message}` });
  }
}