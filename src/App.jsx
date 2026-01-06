import { useState, useEffect } from 'react'
import LetterForm from './components/LetterForm'
import ResultDisplay from './components/ResultDisplay'
import HistoryPanel from './components/HistoryPanel'

// للاختبار المحلي - استدعاء مباشر لـ Gemini API
// ⚠️ هذا للتطوير فقط! في الإنتاج استخدم Cloudflare Worker
const GEMINI_API_KEY = 'AIzaSyBT0DLkGK0Q0JQsRRt7kFxu-3OQKr6TXeE'
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent'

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
5. أضف العبارات الافتتاحية والختامية المناسبة`

function App() {
    // تحميل السجل من localStorage عند التهيئة
    const getInitialHistory = () => {
        try {
            const saved = localStorage.getItem('letterHistory')
            return saved ? JSON.parse(saved) : []
        } catch (e) {
            console.error('Error loading history:', e)
            return []
        }
    }

    const [inputText, setInputText] = useState('')
    const [result, setResult] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState('')
    const [history, setHistory] = useState(getInitialHistory)
    const [toast, setToast] = useState({ message: '', type: '', show: false })
    const [activeSection, setActiveSection] = useState('home')
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

    // حفظ السجل عند التغيير
    useEffect(() => {
        localStorage.setItem('letterHistory', JSON.stringify(history))
    }, [history])

    const showToast = (message, type = 'success') => {
        setToast({ message, type, show: true })
        setTimeout(() => {
            setToast(prev => ({ ...prev, show: false }))
        }, 3000)
    }

    const generateLetter = async () => {
        if (!inputText.trim()) {
            showToast('الرجاء إدخال نص أولاً', 'error')
            return
        }

        if (inputText.length > 5000) {
            showToast('النص طويل جداً (الحد الأقصى 5000 حرف)', 'error')
            return
        }

        setIsLoading(true)
        setError('')
        setResult('')

        try {
            // استدعاء مباشر لـ Gemini API
            const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    contents: [
                        {
                            role: 'user',
                            parts: [
                                {
                                    text: `${SYSTEM_INSTRUCTION}\n\n---\n\nنص المستخدم:\n${inputText}`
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
                }),
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.error?.message || 'حدث خطأ في الخادم')
            }

            if (!data.candidates || !data.candidates[0]?.content?.parts?.[0]?.text) {
                throw new Error('لم يتم استلام رد من الذكاء الاصطناعي')
            }

            const resultText = data.candidates[0].content.parts[0].text
            setResult(resultText)

            const newEntry = {
                id: Date.now(),
                input: inputText.substring(0, 100) + (inputText.length > 100 ? '...' : ''),
                output: resultText,
                timestamp: new Date().toLocaleString('ar-EG')
            }

            setHistory(prev => [newEntry, ...prev.slice(0, 4)])
            showToast('تم توليد الرسالة بنجاح ✨', 'success')

        } catch (err) {
            console.error('Generation error:', err)
            setError(err.message || 'حدث خطأ غير متوقع')
            showToast(err.message || 'حدث خطأ', 'error')
        } finally {
            setIsLoading(false)
        }
    }

    const copyToClipboard = async () => {
        try {
            await navigator.clipboard.writeText(result)
            showToast('تم النسخ! 📋', 'success')
        } catch (err) {
            showToast('فشل النسخ', 'error')
        }
    }

    const downloadAsTxt = () => {
        const blob = new Blob([result], { type: 'text/plain;charset=utf-8' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `رسالة-رسمية-${Date.now()}.txt`
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        URL.revokeObjectURL(url)
        showToast('تم التنزيل! 📥', 'success')
    }

    const regenerate = () => {
        generateLetter()
    }

    const loadFromHistory = (entry) => {
        setInputText(entry.input.replace('...', ''))
        setResult(entry.output)
        setActiveSection('home')
    }

    // Render different sections
    const renderSection = () => {
        switch (activeSection) {
            case 'about':
                return (
                    <div className="section-content fade-in">
                        <h2 className="section-title">عن الأداة</h2>
                        <div className="about-grid">
                            <div className="about-card">
                                <div className="about-icon">🤖</div>
                                <h3>ذكاء اصطناعي متقدم</h3>
                                <p>نستخدم أحدث تقنيات الذكاء الاصطناعي لتحويل أفكارك البسيطة إلى رسائل رسمية احترافية بأسلوب لغوي راقٍ.</p>
                            </div>
                            <div className="about-card">
                                <div className="about-icon">⚡</div>
                                <h3>سرعة فائقة</h3>
                                <p>احصل على رسالتك الرسمية في ثوانٍ معدودة. لا حاجة للانتظار أو البحث عن قوالب جاهزة.</p>
                            </div>
                            <div className="about-card">
                                <div className="about-icon">🎯</div>
                                <h3>دقة عالية</h3>
                                <p>صياغة محترفة تراعي قواعد الكتابة الرسمية العربية مع الحفاظ على المعنى الأصلي.</p>
                            </div>
                            <div className="about-card">
                                <div className="about-icon">🔒</div>
                                <h3>خصوصية تامة</h3>
                                <p>نصوصك آمنة ولا يتم تخزينها على خوادمنا. خصوصيتك أولويتنا القصوى.</p>
                            </div>
                        </div>
                    </div>
                )
            case 'howto':
                return (
                    <div className="section-content fade-in">
                        <h2 className="section-title">كيفية الاستخدام</h2>
                        <div className="steps-container">
                            <div className="step-item">
                                <div className="step-number">١</div>
                                <div className="step-content">
                                    <h3>اكتب فكرتك</h3>
                                    <p>اكتب ما تريد قوله بشكل مختصر في مربع الإدخال. مثال: "أريد طلب إجازة لمدة أسبوع بسبب ظروف عائلية"</p>
                                </div>
                            </div>
                            <div className="step-item">
                                <div className="step-number">٢</div>
                                <div className="step-content">
                                    <h3>اضغط توليد</h3>
                                    <p>اضغط على زر "توليد الرسالة الرسمية" وانتظر بضع ثوانٍ حتى يتم معالجة طلبك.</p>
                                </div>
                            </div>
                            <div className="step-item">
                                <div className="step-number">٣</div>
                                <div className="step-content">
                                    <h3>راجع وعدّل</h3>
                                    <p>راجع الرسالة المولّدة وأضف أي تعديلات تريدها مثل الاسم والتاريخ والجهة المعنية.</p>
                                </div>
                            </div>
                            <div className="step-item">
                                <div className="step-number">٤</div>
                                <div className="step-content">
                                    <h3>انسخ أو حمّل</h3>
                                    <p>استخدم زر النسخ لنسخ الرسالة أو زر التنزيل لحفظها كملف نصي.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                )
            case 'contact':
                return (
                    <div className="section-content fade-in">
                        <h2 className="section-title">تواصل معنا</h2>
                        <div className="contact-container">
                            <div className="contact-info">
                                <p className="contact-intro">نسعد بتواصلكم واستفساراتكم</p>
                                <div className="contact-item">
                                    <span className="contact-icon">📧</span>
                                    <span>support@formal-letter.app</span>
                                </div>
                                <div className="contact-item">
                                    <span className="contact-icon">🐦</span>
                                    <span>@FormalLetterApp</span>
                                </div>
                                <div className="contact-item">
                                    <span className="contact-icon">💬</span>
                                    <span>الدعم الفني متاح ٢٤/٧</span>
                                </div>
                            </div>
                            <div className="contact-form-card">
                                <h3>أرسل رسالة</h3>
                                <input type="text" placeholder="الاسم" className="contact-input" />
                                <input type="email" placeholder="البريد الإلكتروني" className="contact-input" />
                                <textarea placeholder="رسالتك..." className="contact-textarea" rows={4}></textarea>
                                <button className="contact-submit">إرسال</button>
                            </div>
                        </div>
                    </div>
                )
            default:
                return (
                    <>
                        {/* Hero Section */}
                        <div className="hero-section">
                            <p className="hero-badge">
                                مدعوم بالذكاء الاصطناعي
                            </p>
                            <h1 className="hero-title">
                                محوّل
                                <br />
                                الرسائل
                            </h1>
                            <p className="hero-subtitle">
                                أحوّل أفكارك البسيطة إلى رسائل رسمية احترافية في ثوانٍ.
                                فقط اكتب ما تريد قوله وسأصوغه بأسلوب رسمي متقن.
                            </p>
                        </div>

                        {/* Main Grid */}
                        <div className="main-grid">
                            {/* Input & Result Column */}
                            <div className="main-column">
                                {/* Input Card */}
                                <div className="input-card fade-in">
                                    <LetterForm
                                        inputText={inputText}
                                        setInputText={setInputText}
                                        onGenerate={generateLetter}
                                        isLoading={isLoading}
                                    />
                                </div>

                                {/* Result Display */}
                                {(result || error || isLoading) && (
                                    <div className="result-card fade-in">
                                        <ResultDisplay
                                            result={result}
                                            error={error}
                                            isLoading={isLoading}
                                            onCopy={copyToClipboard}
                                            onDownload={downloadAsTxt}
                                            onRegenerate={regenerate}
                                        />
                                    </div>
                                )}
                            </div>

                            {/* History Panel */}
                            <div className="side-column">
                                <div className="history-card fade-in">
                                    <HistoryPanel
                                        history={history}
                                        onSelect={loadFromHistory}
                                        onClear={() => setHistory([])}
                                    />
                                </div>
                            </div>
                        </div>
                    </>
                )
        }
    }

    return (
        <div className="app-wrapper">
            <div className="main-container">
                {/* Navigation */}
                <nav className="nav-bar">
                    <button
                        className={`nav-link ${activeSection === 'home' ? 'active' : ''}`}
                        onClick={() => setActiveSection('home')}
                    >
                        الرئيسية
                    </button>
                    <button
                        className={`nav-link ${activeSection === 'about' ? 'active' : ''}`}
                        onClick={() => setActiveSection('about')}
                    >
                        عن الأداة
                    </button>
                    <button
                        className={`nav-link ${activeSection === 'howto' ? 'active' : ''}`}
                        onClick={() => setActiveSection('howto')}
                    >
                        كيفية الاستخدام
                    </button>
                    <button
                        className={`nav-link ${activeSection === 'contact' ? 'active' : ''}`}
                        onClick={() => setActiveSection('contact')}
                    >
                        تواصل معنا
                    </button>
                </nav>

                {/* Mobile Menu Button */}
                <button
                    className="mobile-menu-btn"
                    onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                >
                    <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        {mobileMenuOpen ? (
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        ) : (
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                        )}
                    </svg>
                </button>

                {/* Mobile Menu */}
                {mobileMenuOpen && (
                    <div className="mobile-menu fade-in">
                        <button onClick={() => { setActiveSection('home'); setMobileMenuOpen(false); }}>الرئيسية</button>
                        <button onClick={() => { setActiveSection('about'); setMobileMenuOpen(false); }}>عن الأداة</button>
                        <button onClick={() => { setActiveSection('howto'); setMobileMenuOpen(false); }}>كيفية الاستخدام</button>
                        <button onClick={() => { setActiveSection('contact'); setMobileMenuOpen(false); }}>تواصل معنا</button>
                    </div>
                )}

                {/* Main Content */}
                <div className="content-area">
                    {renderSection()}
                </div>

                {/* Big Background Text */}
                <div className="big-text">
                    رسائل
                </div>
            </div>

            {/* Toast */}
            <div className={`toast ${toast.type} ${toast.show ? 'show' : ''}`}>
                {toast.message}
            </div>
        </div>
    )
}

export default App
