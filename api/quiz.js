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

  const prompt = `Generate ${numQs} fresh, unique, random exam-level multiple choice questions (MCQs) on the topic: "${topic}".
Random variation seed: ${seed}. Mix conceptual, numerical/applied, and tricky exam questions so every quiz feels new.
Return strictly a valid JSON array of ${numQs} objects with this exact format:
[
  {
    "q": "Clear question text",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "ans": 0,
    "exp": "1 crisp sentence explaining why this option is correct"
  }
]
Where "ans" is the 0-based index (0, 1, 2, or 3) of the correct option.`;

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: 'application/json',
          temperature: 0.9
        }
      })
    });

    if (!response.ok) {
      return res.status(response.status).json({ error: 'Gemini quiz generation failed' });
    }

    const json = await response.json();
    const text = json?.candidates?.[0]?.content?.parts?.[0]?.text || '[]';
    const parsed = JSON.parse(text);
    if (!Array.isArray(parsed) || !parsed.length) {
      return res.status(500).json({ error: 'Invalid quiz format from AI' });
    }
    return res.status(200).json({ questions: parsed });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to generate quiz' });
  }
}
