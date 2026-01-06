/**
 * Formal Letter Generator - Cloudflare Worker
 * Backend API for Gemini 2.5 Flash integration
 */

// Rate limiting store (in-memory, resets on worker restart)
const rateLimitStore = new Map();

// Configuration
const CONFIG = {
    MAX_REQUESTS_PER_MINUTE: 10,
    MAX_INPUT_LENGTH: 5000,
    GEMINI_MODEL: 'gemini-2.5-flash',
    GEMINI_API_URL: 'https://generativelanguage.googleapis.com/v1beta/models'
};

// System instruction for formal letter generation
const SYSTEM_INSTRUCTION = `أنت كاتب رسائل رسمية محترف باللغة العربية. مهمتك تحويل النص العادي الذي يكتبه المستخدم إلى رسالة رسمية احترافية.

قواعد الصياغة:
1. استخدم لغة رسمية ومهذبة
2. التزم بالتنسيق التالي دائماً:
   الموضوع: [عنوان موجز للرسالة]
   
   الرسالة:
   [نص الرسالة الرسمية المحترفة مع فقرات منظمة]
   
   التوقيع:
   [اسم المرسل أو "مقدم الطلب"]

3. إذا كانت المعلومات ناقصة (مثل الاسم أو التاريخ أو الجهة المعنية)، ضع [---] مكانها ليملأها المستخدم
4. حافظ على المعنى الأصلي مع تحسين الصياغة
5. أضف العبارات الافتتاحية والختامية المناسبة`;

// CORS headers
const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
};

// Rate limiter function
function checkRateLimit(ip) {
    const now = Date.now();
    const windowMs = 60 * 1000; // 1 minute

    if (!rateLimitStore.has(ip)) {
        rateLimitStore.set(ip, { count: 1, resetAt: now + windowMs });
        return true;
    }

    const record = rateLimitStore.get(ip);

    if (now > record.resetAt) {
        rateLimitStore.set(ip, { count: 1, resetAt: now + windowMs });
        return true;
    }

    if (record.count >= CONFIG.MAX_REQUESTS_PER_MINUTE) {
        return false;
    }

    record.count++;
    return true;
}

// Cleanup old rate limit entries
function cleanupRateLimits() {
    const now = Date.now();
    for (const [ip, record] of rateLimitStore.entries()) {
        if (now > record.resetAt) {
            rateLimitStore.delete(ip);
        }
    }
}

// Call Gemini API
async function generateLetter(text, apiKey) {
    const url = `${CONFIG.GEMINI_API_URL}/${CONFIG.GEMINI_MODEL}:generateContent?key=${apiKey}`;

    const requestBody = {
        contents: [
            {
                role: 'user',
                parts: [
                    {
                        text: `${SYSTEM_INSTRUCTION}\n\n---\n\nنص المستخدم:\n${text}`
                    }
                ]
            }
        ],
        generationConfig: {
            temperature: 0.7,
            topP: 0.9,
            topK: 40,
            maxOutputTokens: 2048,
        }
    };

    const response = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
        const error = await response.text();
        console.error('Gemini API error:', error);
        throw new Error('خطأ في الاتصال بخدمة الذكاء الاصطناعي');
    }

    const data = await response.json();

    if (!data.candidates || !data.candidates[0]?.content?.parts?.[0]?.text) {
        throw new Error('لم يتم استلام رد من الذكاء الاصطناعي');
    }

    return data.candidates[0].content.parts[0].text;
}

// Main handler
export default {
    async fetch(request, env) {
        // Cleanup old rate limits periodically
        cleanupRateLimits();

        // Handle CORS preflight
        if (request.method === 'OPTIONS') {
            return new Response(null, { headers: corsHeaders });
        }

        // Only allow POST
        if (request.method !== 'POST') {
            return new Response(JSON.stringify({ error: 'Method not allowed' }), {
                status: 405,
                headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            });
        }

        // Get client IP
        const clientIP = request.headers.get('CF-Connecting-IP') ||
            request.headers.get('X-Forwarded-For') ||
            'unknown';

        // Check rate limit
        if (!checkRateLimit(clientIP)) {
            return new Response(JSON.stringify({
                error: 'تم تجاوز الحد المسموح. يرجى الانتظار دقيقة.'
            }), {
                status: 429,
                headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            });
        }

        try {
            // Parse request body
            const body = await request.json();
            const { text } = body;

            // Validate input
            if (!text || typeof text !== 'string') {
                return new Response(JSON.stringify({ error: 'النص مطلوب' }), {
                    status: 400,
                    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
                });
            }

            if (text.length > CONFIG.MAX_INPUT_LENGTH) {
                return new Response(JSON.stringify({
                    error: `النص طويل جداً. الحد الأقصى ${CONFIG.MAX_INPUT_LENGTH} حرف`
                }), {
                    status: 400,
                    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
                });
            }

            // Get API key from environment
            const apiKey = env.GEMINI_API_KEY;
            if (!apiKey) {
                console.error('GEMINI_API_KEY not configured');
                return new Response(JSON.stringify({ error: 'خطأ في إعدادات الخادم' }), {
                    status: 500,
                    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
                });
            }

            // Generate letter
            const result = await generateLetter(text.trim(), apiKey);

            return new Response(JSON.stringify({ result }), {
                status: 200,
                headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            });

        } catch (error) {
            console.error('Error:', error);
            return new Response(JSON.stringify({
                error: error.message || 'حدث خطأ غير متوقع'
            }), {
                status: 500,
                headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            });
        }
    },
};
