const { GoogleGenerativeAI } = require('@google/generative-ai');

export default async function handler(req, res) {
// 1. 檢查是否為 POST 請求
if (req.method !== 'POST') {
return res.status(405).json({ error: 'Method Not Allowed' });
}

// 2. 取得前端傳來的資料
const { location, area, description } = req.body;

// 3. 取得環境變數中的 API Key (我們等等會在 Vercel 設定)
const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
return res.status(500).json({ error: 'Server API Key not configured' });
}

try {
// 4. 呼叫 Google Gemini
const genAI = new GoogleGenerativeAI(apiKey);
const model = genAI.getGenerativeModel({ model: "gemini-pro" });

const prompt = `你是一位專業的台灣防水工程師，公司名稱是「成捷防水工程」。
客戶詢問：
位置：${location}
坪數：${area} 坪
描述：${description || '無特殊描述'}

請提供：
1. 可能的漏水原因。
2. 建議施工工法 (專業一點)。
3. 粗估預算範圍 (台幣)。
4. 結尾請引導客戶預約現場場勘。
語氣專業且誠懇。`;

const result = await model.generateContent(prompt);
const response = await result.response;
const text = response.text();

// 5. 回傳結果給前端
res.status(200).json({ reply: text });

} catch (error) {
console.error(error);
res.status(500).json({ error: 'AI 分析失敗，請稍後再試' });
}
}