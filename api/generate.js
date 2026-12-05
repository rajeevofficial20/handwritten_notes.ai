module.exports = async function handler(req, res) {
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

  const prompt = `Create detailed, accurate, exam-ready handwritten study notes specifically on the topic: "${topic}".
Return strictly valid JSON with keys:
{
  "title": "${topic}",
  "definition": "2 crisp, accurate sentences defining ${topic}",
  "points": ["4 specific, exam-oriented bullet points with key terms about ${topic}"],
  "formula": "1 key formula, principle, or quick-memory framework for ${topic}",
  "example": "1 real-world or clinical/practical example of ${topic}",
  "examTip": "1 practical exam scoring tip for ${topic}"
}`;

  const models = ['gemini-3.5-flash-lite', 'gemini-3.8-flash', 'gemini-4-hydrogen'];

  for (const model of models) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: 'application/json' }
        })
      });

      if (!response.ok) continue;
      const json = await response.json();
      const raw = json?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      const clean = raw.replace(/^```json\s*|\s*```$/g, '').trim();
      const parsed = JSON.parse(clean);
      if (parsed && parsed.definition && Array.isArray(parsed.points)) {
        return res.status(200).json(parsed);
      }
    } catch (e) {
      // Try next model
    }
  }

  return res.status(502).json({ error: 'All Gemini models failed' });
};
