'use client'

import { useState } from 'react'
import dynamic from 'next/dynamic'
import { Button } from '@/components/ui/button'
import { Sparkles, Loader2 } from 'lucide-react'

// Dynamic import for heavy animation component
const CopyDemo = dynamic(() => import('@/components/copy-demo').then(mod => ({ default: mod.CopyDemo })), {
    loading: () => (
        <div className="flex items-center justify-center h-64">
            <Loader2 className="w-8 h-8 animate-spin text-neon-cyan" />
        </div>
    ),
    ssr: false,
})

export type { CopyDemoState } from '@/components/copy-demo'
import type { CopyDemoState } from '@/components/copy-demo'

export function CopyDemoSection() {
    const [demoState, setDemoState] = useState<CopyDemoState>('idle')

    const handleDemo = () => {
        if (demoState === 'complete') {
            setDemoState('idle')
            setTimeout(() => setDemoState('analyzing'), 50)
        } else {
            setDemoState('analyzing')
        }

        setTimeout(() => {
            setDemoState('complete')
        }, 2000)
    }

    return (
        <section id="demo" className="py-24 bg-slate-950 relative overflow-hidden">
            {/* Background Gradients */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
                <div className="absolute top-1/4 -left-64 w-96 h-96 bg-blue-900/20 rounded-full blur-[128px]" />
                <div className="absolute bottom-1/4 -right-64 w-96 h-96 bg-purple-900/20 rounded-full blur-[128px]" />
            </div>

            <div className="container mx-auto px-4 relative z-10">
                <div className="text-center mb-16 max-w-4xl mx-auto">
                    <h2 className="text-3xl md:text-5xl font-black mb-6 bg-clip-text text-transparent bg-gradient-to-b from-white to-slate-400 leading-tight">
                        Not Just Artificial. <br />
                        <span className="text-blue-500 italic font-serif">Soulful Agency-Grade Analysis.</span>
                    </h2>
                    <p className="text-slate-400 text-lg mb-8 font-medium">
                        Our AI leverages 20+ years of high-end marketing expertise to generate copy that connects with the human soul.
                    </p>

                    <Button
                        size="lg"
                        onClick={handleDemo}
                        disabled={demoState === 'analyzing'}
                        className="bg-white text-black hover:bg-slate-200 rounded-full px-8 h-12 font-bold"
                    >
                        {demoState === 'idle' ? 'Generate Copy Demo' : demoState === 'analyzing' ? 'Writing...' : 'Generate Again'}
                        {demoState === 'complete' && <Sparkles className="w-4 h-4 ml-2" />}
                    </Button>
                </div>

                <CopyDemo demoState={demoState} />
            </div>
        </section>
    )
}
