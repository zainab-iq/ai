import { useState } from 'react'

function LetterForm({ inputText, setInputText, onGenerate, isLoading }) {
    const maxChars = 5000
    const charCount = inputText.length
    const charPercentage = (charCount / maxChars) * 100

    const getCounterClass = () => {
        if (charPercentage >= 90) return 'danger'
        if (charPercentage >= 70) return 'warning'
        return ''
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-black/20 flex items-center justify-center">
                        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                        </svg>
                    </div>
                    <div>
                        <h2 className="text-lg font-bold text-white">اكتب فكرتك</h2>
                        <p className="text-sm text-white/50">صف ما تريد قوله في الرسالة</p>
                    </div>
                </div>
                <span className={`char-counter ${getCounterClass()}`}>
                    {charCount.toLocaleString('ar-EG')} / {maxChars.toLocaleString('ar-EG')}
                </span>
            </div>

            {/* Textarea */}
            <div className="relative">
                <textarea
                    className="glass-input"
                    placeholder="مثال: أريد كتابة رسالة طلب إجازة سنوية لمدة أسبوعين بسبب ظروف عائلية..."
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    maxLength={maxChars}
                    rows={6}
                    dir="rtl"
                />

                {/* Progress bar */}
                <div className="absolute bottom-4 left-4 right-4 h-1 bg-black/20 rounded-full overflow-hidden">
                    <div
                        className="h-full transition-all duration-300 rounded-full"
                        style={{
                            width: `${Math.min(charPercentage, 100)}%`,
                            background: charPercentage >= 90 ? '#ef4444' : charPercentage >= 70 ? '#fbbf24' : 'rgba(255,255,255,0.3)'
                        }}
                    />
                </div>
            </div>

            {/* Quick Suggestions */}
            <div className="flex flex-wrap gap-2">
                <span className="text-sm text-white/40 ml-2">اقتراحات سريعة:</span>
                {['طلب إجازة', 'شكوى رسمية', 'طلب ترقية', 'استقالة'].map((suggestion) => (
                    <button
                        key={suggestion}
                        onClick={() => setInputText(prev => prev ? `${prev} ${suggestion}` : suggestion)}
                        className="px-3 py-1.5 rounded-full text-xs font-medium bg-black/15 text-white/70 hover:bg-black/25 hover:text-white transition-all"
                    >
                        {suggestion}
                    </button>
                ))}
            </div>

            {/* Generate Button - تم تصغيره */}
            <button
                onClick={onGenerate}
                disabled={isLoading || !inputText.trim()}
                className="premium-button"
            >
                {isLoading ? (
                    <>
                        <span className="spinner"></span>
                        <span>جارٍ التوليد...</span>
                    </>
                ) : (
                    <>
                        <svg className="btn-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                        <span>توليد الرسالة</span>
                    </>
                )}
            </button>
        </div>
    )
}

export default LetterForm
