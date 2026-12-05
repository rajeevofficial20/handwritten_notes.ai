export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(501).json({ error: 'GEMINI_API_KEY not configured' });
  }

  const { topic } = req.body || {};
  if (!topic || typeof topic !== 'string') {
    return res.status(400).json({ error: 'Missing topic' });
  }

  const prompt = `Create concise, exam-ready handwritten study notes for the topic: "${topic}".
Return strictly valid JSON with keys:
{
  "title": "${topic}",
  "definition": "2 crisp sentences defining the topic",
  "points": ["4 concise exam-oriented bullet points with key terms"],
  "formula": "1 key formula, rule, or memory framework",
  "example": "1 short real-world example",
  "examTip": "1 practical exam scoring tip"
}`;

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: 'application/json' }
      })
    });

    if (!response.ok) {
      return res.status(response.status).json({ error: 'Gemini API request failed' });
    }

    const json = await response.json();
    const text = json?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
    const parsed = JSON.parse(text);
    return res.status(200).json(parsed);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to generate notes' });
  }
}
