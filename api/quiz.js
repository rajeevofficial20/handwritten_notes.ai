module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(501).json({ error: 'GEMINI_API_KEY not configured' });
  }

  const { topic, count } = req.body || {};
  if (!topic || typeof topic !== 'string') {
    return res.status(400).json({ error: 'Missing topic' });
  }

  const numQs = Math.min(20, Math.max(10, Number(count) || 15));
  const seed = Math.floor(Math.random() * 1000000);

  const prompt = `Generate ${numQs} fresh, unique, random exam-level MCQs specifically on: "${topic}".
Random seed: ${seed}. Return strictly a valid JSON array of ${numQs} objects:
[
  {
    "q": "Question text",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "ans": 0,
    "exp": "1 crisp sentence explaining the right answer"
  }
]`;

  const models = ['gemini-3.5-flash-lite', 'gemini-3.8-flash', 'gemini-4-hydrogen'];

  for (const model of models) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: 'application/json', temperature: 0.9 }
        })
      });

      if (!response.ok) continue;
      const json = await response.json();
      const raw = json?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      const clean = raw.replace(/^```json\s*|\s*```$/g, '').trim();
      const parsed = JSON.parse(clean);
      if (Array.isArray(parsed) && parsed.length) {
        return res.status(200).json({ questions: parsed });
      }
    } catch (e) {
      // Try next model
    }
  }

  return res.status(502).json({ error: 'Quiz generation failed' });
};
