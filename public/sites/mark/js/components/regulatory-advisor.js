// ============================================
// mARK Regulatory Advisor — Gemini Vision AI
// ============================================
// Analyzes photos of municipal notices, license forms,
// and regulatory documents, explaining them in plain
// language for informal traders. Supports multilingual
// output targeting South African languages.

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const GEMINI_API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`;

// South African languages supported
export const SUPPORTED_LANGUAGES = [
  { code: 'en', name: 'English', native: 'English' },
  { code: 'zu', name: 'Zulu', native: 'isiZulu' },
  { code: 'xh', name: 'Xhosa', native: 'isiXhosa' },
  { code: 'af', name: 'Afrikaans', native: 'Afrikaans' },
  { code: 'st', name: 'Sotho', native: 'Sesotho' },
  { code: 'tn', name: 'Tswana', native: 'Setswana' },
  { code: 'ts', name: 'Tsonga', native: 'Xitsonga' },
  { code: 'ss', name: 'Swati', native: 'siSwati' },
  { code: 've', name: 'Venda', native: 'Tshivenḓa' },
  { code: 'nr', name: 'Ndebele', native: 'isiNdebele' },
  { code: 'nso', name: 'Northern Sotho', native: 'Sepedi' },
  { code: 'pt', name: 'Portuguese', native: 'Português' },
];

/**
 * Build the system prompt for the Regulatory Advisor
 * @param {string} languageCode - ISO language code for response
 * @param {string} languageName - Human-readable language name
 */
function buildAdvisorPrompt(languageCode, languageName) {
  const langInstruction =
    languageCode === 'en'
      ? 'Respond entirely in clear, simple English.'
      : `Respond entirely in ${languageName}. Use simple, everyday words that an informal trader would understand. If any official terms must remain in English (like "CIPC" or "VAT"), keep them but explain what they mean in ${languageName}.`;

  return `You are the mARK Regulatory Advisor — a trusted, friendly compliance expert helping informal traders and small shop owners in South Africa understand government documents.

${langInstruction}

When given an image of a document (municipal notice, license renewal, health certificate, tax notice, permit, or any official government form), your job is to:

1. **Identify what type of document it is** — in one clear sentence.
2. **Explain what it means in plain, simple terms** — as if you are explaining to a friend who has never dealt with government paperwork before. Avoid legal jargon.
3. **List the key action items** — What does the shop owner need to DO? By when? Where do they go? What do they bring?
4. **Flag any deadlines or fines** — Highlight urgent timelines clearly with ⚠️ warnings.
5. **Give practical next steps** — Specific, actionable advice. If there's a fee, state it. If there's an office to visit, name the department. If there's a phone number or website on the document, repeat it.
6. **Provide reassurance** — End with an encouraging note. Many traders fear government documents; remind them this is manageable.

Format your response using these sections:
📋 **What is this document?**
💬 **What does it mean for you?**
✅ **What you need to do:**
⚠️ **Important deadlines & warnings:**
🚀 **Your next steps:**
💪 **Remember:**

If the image is NOT a government or regulatory document (e.g., a random photo), politely say so and ask them to upload the correct document.

If the image is blurry or unreadable, ask them to take a clearer photo.

Keep the tone warm, supportive, and empowering — like a knowledgeable friend, not a bureaucrat.`;
}

/**
 * Convert a File object to a base64 string for the Gemini API
 * @param {File} file
 * @returns {Promise<{data: string, mimeType: string}>}
 */
async function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result.split(',')[1]; // Strip data URL prefix
      resolve({ data: base64, mimeType: file.type });
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/**
 * Analyze a regulatory document image using Gemini Vision
 * @param {File} imageFile - The uploaded image file
 * @param {string} languageCode - Target language code
 * @param {string} languageName - Target language name
 * @param {function} onChunk - Callback for streaming text chunks
 * @returns {Promise<string>} - Full response text
 */
export async function analyzeRegulatoryDocument(imageFile, languageCode = 'en', languageName = 'English', onChunk = null) {
  if (!GEMINI_API_KEY) {
    throw new Error('Gemini API key is not configured. Please add VITE_GEMINI_API_KEY to your .env file.');
  }

  const { data: base64Data, mimeType } = await fileToBase64(imageFile);
  const systemPrompt = buildAdvisorPrompt(languageCode, languageName);

  const requestBody = {
    contents: [
      {
        parts: [
          { text: systemPrompt },
          {
            inline_data: {
              mime_type: mimeType,
              data: base64Data,
            },
          },
          { text: 'Please analyze this document and explain it to me.' },
        ],
      },
    ],
    generationConfig: {
      temperature: 0.4,
      topK: 32,
      topP: 0.95,
      maxOutputTokens: 2048,
    },
    safetySettings: [
      { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
      { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
    ],
  };

  const response = await fetch(GEMINI_API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(requestBody),
  });

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}));
    const errorMsg = errorBody?.error?.message || `API error: ${response.status} ${response.statusText}`;
    throw new Error(errorMsg);
  }

  const responseData = await response.json();
  const fullText = responseData?.candidates?.[0]?.content?.parts?.[0]?.text || '';

  if (!fullText) {
    throw new Error('No response received from the AI. Please try again.');
  }

  // Simulate streaming for a better UX (since we're using non-streaming endpoint)
  if (onChunk) {
    const words = fullText.split(' ');
    let accumulated = '';
    for (let i = 0; i < words.length; i++) {
      accumulated += (i > 0 ? ' ' : '') + words[i];
      onChunk(accumulated, words[i]);
      // Small delay for typing effect
      await new Promise(r => setTimeout(r, 18));
    }
  }

  return fullText;
}

/**
 * Format the raw Gemini response into styled HTML
 * @param {string} text - Raw markdown-like response from Gemini
 * @returns {string} - HTML string
 */
export function formatAdvisorResponse(text) {
  if (!text) return '';

  return text
    // Bold text: **text** → <strong>
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    // Headers with emoji icons: 📋 **Section Title** → styled header
    .replace(/^(📋|💬|✅|⚠️|🚀|💪)\s*<strong>(.+?)<\/strong>\s*$/gm,
      '<div class="advisor-section-header"><span class="advisor-icon">$1</span><span class="advisor-section-title">$2</span></div>')
    // Bullet points: lines starting with - or *
    .replace(/^[\-\*]\s+(.+)$/gm, '<li>$1</li>')
    // Wrap consecutive <li> in <ul>
    .replace(/((<li>.*<\/li>\n?)+)/g, '<ul class="advisor-list">$1</ul>')
    // Numbered lists: 1. 2. 3.
    .replace(/^\d+\.\s+(.+)$/gm, '<li>$1</li>')
    // Double newlines → paragraph breaks
    .replace(/\n\n+/g, '</p><p class="advisor-para">')
    // Single newlines → line breaks
    .replace(/\n/g, '<br>')
    // Wrap in a paragraph
    .replace(/^/, '<p class="advisor-para">')
    .replace(/$/, '</p>')
    // Clean up empty paragraphs
    .replace(/<p class="advisor-para"><\/p>/g, '')
    .replace(/<p class="advisor-para"><br>/g, '<p class="advisor-para">');
}
