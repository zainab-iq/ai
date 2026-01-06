function HistoryPanel({ history, onSelect, onClear }) {
    return (
        <div className="space-y-4">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <svg className="w-5 h-5 text-white/60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <h3 className="font-bold text-white">السجل</h3>
                </div>
                {history.length > 0 && (
                    <button
                        onClick={onClear}
                        className="text-xs text-white/40 hover:text-white/70 transition-colors"
                    >
                        مسح الكل
                    </button>
                )}
            </div>

            {/* History List */}
            {history.length === 0 ? (
                <div className="text-center py-12">
                    <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-white/5 flex items-center justify-center">
                        <svg className="w-8 h-8 text-white/20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                        </svg>
                    </div>
                    <p className="text-white/30 text-sm">لا يوجد سجل بعد</p>
                    <p className="text-white/20 text-xs mt-1">ستظهر هنا آخر 5 رسائل</p>
                </div>
            ) : (
                <div className="space-y-3">
                    {history.map((entry, index) => (
                        <div
                            key={entry.id}
                            onClick={() => onSelect(entry)}
                            className="history-item"
                            style={{ animationDelay: `${index * 0.1}s` }}
                        >
                            <div className="flex items-start justify-between gap-3">
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm text-white/80 truncate font-medium">
                                        {entry.input}
                                    </p>
                                    <p className="text-xs text-white/40 mt-1">
                                        {entry.timestamp}
                                    </p>
                                </div>
                                <div className="flex-shrink-0">
                                    <svg className="w-4 h-4 text-white/30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                                    </svg>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Info */}
            <div className="pt-4 border-t border-white/5">
                <p className="text-xs text-white/30 text-center">
                    يُحفظ محلياً في متصفحك
                </p>
            </div>
        </div>
    )
}

export default HistoryPanel
