'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { Sparkles } from 'lucide-react'
import { ResultCard, GeneratedCopy } from '@/components/result-card'
import { ContextFormData } from '@/components/context-form'

export type CopyDemoState = 'idle' | 'analyzing' | 'complete'

const MOCK_CONTEXT: ContextFormData = {
    appName: "FitLife Pro",
    category: "health",
    targetAudience: "Busy professionals",
    tone: "inspirational",
    description: "Home workout app",
    keywords: "fitness, home, quick",
    language: "English",
    platform: "app_store"
}

const MOCK_RESULTS: GeneratedCopy[] = [
    {
        headline: "Your records are more than just data.",
        subtext: "A better today than yesterday—we'll remember your hard work. 50,000+ users are already transforming their lives with FitLife Pro.",
        style: "Soulful",
        layout: "top",
        color_hex: "#2563eb",
        aso_score: 98,
        benchmark_ref: "Agency Expert Tone",
        reasoning: "Connects emotionally by reframing data as a 'value' of the user's hard work."
    },
    {
        headline: "One Simple Solution for a Complex World.",
        subtext: "AI analyzes your condition to design the optimal routine. Start your fitness journey the smartest way possible.",
        style: "Insightful",
        layout: "bottom",
        color_hex: "#4f46e5",
        aso_score: 95,
        benchmark_ref: "Strategic Advantage",
        reasoning: "Positions the app as a simplified sanctuary in a busy world, highlighting core technology."
    },
    {
        headline: "Health Never Sleeps, Even While You Do.",
        subtext: "True wellbeing through 24/7 care. Let us be your health guide starting tonight.",
        style: "Philosophical",
        layout: "center",
        color_hex: "#059669",
        aso_score: 92,
        benchmark_ref: "Premium Oracle Voice",
        reasoning: "Maximizes the value of round-the-clock care by providing a sense of security and peace."
    }
]

export function CopyDemo({ demoState = 'idle' }: { demoState?: CopyDemoState }) {
    // Internal state for auto-loop if needed, but we'll control it from parent
    const currentState = demoState

    return (
        <div className="w-full max-w-6xl mx-auto">
            <div className="relative min-h-[600px] bg-slate-950/50 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl p-8">

                {/* Header UI */}
                <div className="flex items-center justify-between mb-8 border-b border-slate-800 pb-4">
                    <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-slate-700" />
                        <div className="w-3 h-3 rounded-full bg-slate-700" />
                        <div className="w-3 h-3 rounded-full bg-slate-700" />
                    </div>
                    <div className="text-[10px] font-black uppercase tracking-widest text-slate-500">AgencyOS Engine v2.0</div>
                </div>

                <AnimatePresence mode="wait">
                    {currentState === 'idle' && (
                        <motion.div
                            key="idle"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="absolute inset-0 flex flex-col items-center justify-center text-center p-8"
                        >
                            <div className="w-20 h-20 bg-blue-600/10 rounded-2xl flex items-center justify-center mb-6 border border-blue-600/20 shadow-lg">
                                <Sparkles className="w-10 h-10 text-blue-600" />
                            </div>
                            <h3 className="text-xl font-black text-slate-300 mb-2">Ready to Orchestrate</h3>
                            <p className="text-slate-500 max-w-md font-bold">
                                See how AgencyOS generates strategic, high-end copy that connects with the soul.
                            </p>
                        </motion.div>
                    )}

                    {currentState === 'analyzing' && (
                        <motion.div
                            key="analyzing"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/80 backdrop-blur-sm z-10"
                        >
                            <div className="relative w-24 h-24 mb-6">
                                <div className="absolute inset-0 border-4 border-blue-600/30 rounded-full"></div>
                                <div className="absolute inset-0 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                                <Sparkles className="absolute inset-0 m-auto w-8 h-8 text-blue-600 animate-pulse" />
                            </div>
                            <div className="space-y-2 text-center">
                                <p className="text-blue-500 font-black uppercase tracking-widest text-xs animate-pulse">Deep Strategy Analysis...</p>
                                <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">Applying Brand Guidelines: Soulful, Professional</p>
                            </div>
                        </motion.div>
                    )}

                    {currentState === 'complete' && (
                        <motion.div
                            key="complete"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, staggerChildren: 0.1 }}
                            className="grid md:grid-cols-3 gap-6 h-full"
                        >
                            {MOCK_RESULTS.map((result, index) => (
                                <motion.div
                                    key={index}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: index * 0.15 }}
                                    className="h-full"
                                >
                                    <ResultCard
                                        copy={result}
                                        index={index}
                                        imageUrl="https://placehold.co/1080x1920/png?text=FitLife+Pro" // Placeholder for demo
                                        context={MOCK_CONTEXT}
                                        isExpanded={true}
                                    />
                                </motion.div>
                            ))}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    )
}
