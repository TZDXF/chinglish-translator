const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const axios = require('axios');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// 中式英语翻译API
app.post('/api/translate', async (req, res) => {
  try {
    const { text, mode = 'chinese' } = req.body; // mode: 'chinese' (中文→Chinglish) 或 'english' (英语对话→Chinglish)

    if (!text) {
      return res.status(400).json({ error: '请提供要翻译的文本' });
    }

    // 构建Prompt
    const systemPrompt = `You are a translator specialized in "Chinglish" - the distinctive style of English used by Chinese speakers that:
1. Follows Chinese word order (subject-verb-object as in Chinese)
2. Uses only basic, simple English vocabulary
3. Omits articles (a/an/the)
4. Uses singular forms only (no plurals)
5. Uses base verb forms (no tense changes)
6. Translates measure words literally when appropriate
7. Keeps famous Chinglish expressions like "long time no see", "no zuo no die", "people mountain people sea"

Examples:
- 中文: 天天向上 → Chinglish: day day up
- 中文: 人山人海 → Chinglish: people mountain people sea
- 中文: 你吃了吗? → Chinglish: you eat了吗?
- English: "Long time no see!" → Chinglish: long time no see!
- English: "What's up?" → Chinglish: what's up?

Return ONLY the translated text, no explanations.`;

    const userPrompt = `Translate the following text to Chinglish:\n\n${text}`;

    // 调用AI API (支持OpenAI或兼容接口)
    const response = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model: process.env.MODEL || 'gpt-3.5-turbo',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        temperature: 0.7,
        max_tokens: 500
      },
      {
        headers: {
          'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );

    const translation = response.data.choices[0].message.content.trim();

    res.json({
      success: true,
      original: text,
      translation,
      mode
    });

  } catch (error) {
    console.error('Translation error:', error.response?.data || error.message);
    res.status(500).json({
      success: false,
      error: '翻译失败',
      details: error.response?.data?.error?.message || error.message
    });
  }
});

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`Chinglish Translator Backend running on port ${PORT}`);
});
