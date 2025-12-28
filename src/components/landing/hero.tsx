'use client';

import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

gsap.registerPlugin(ScrollTrigger);

export function Hero() {
    const containerRef = useRef<HTMLDivElement>(null);
    const titleRef = useRef<HTMLHeadingElement>(null);
    const subtitleRef = useRef<HTMLParagraphElement>(null);
    const scrollHintRef = useRef<HTMLDivElement>(null);



    // ... (gsap code) ...

    return (
        <section
            ref={containerRef}
            className="relative flex min-h-screen w-full flex-col items-center justify-center bg-background text-center text-foreground pt-32 pb-20 overflow-x-hidden"
        >
            {/* ... Background Effects ... */}

            <div className="z-10 px-4 max-w-5xl">
                <div className="inline-flex items-center rounded-full border border-blue-600/30 bg-blue-600/10 px-3 py-1 text-sm font-medium text-blue-600 mb-6 backdrop-blur-sm">
                    <span className="flex h-2 w-2 rounded-full bg-blue-600 mr-2 animate-pulse"></span>
                    AgencyOS - B2B Pivot
                </div>
                <h1
                    ref={titleRef}
                    className="mb-8 bg-gradient-to-b from-slate-900 to-slate-700 dark:from-white dark:to-slate-300 bg-clip-text text-5xl font-black tracking-tighter text-transparent md:text-8xl lg:text-9xl leading-[0.9]"
                >
                    The OS for <br />
                    <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent italic">Modern Agencies</span>
                </h1>
                <p
                    ref={subtitleRef}
                    className="mx-auto max-w-3xl text-xl text-slate-600 dark:text-slate-400 md:text-2xl mb-12 leading-relaxed font-medium"
                >
                    Stop wasting hours on manual copy and confirmation emails. <br className="hidden md:block" />
                    Automate entire client workflows—from screenshot analysis to approval—in one unified platform.
                    <span className="text-blue-600 block mt-4 font-black">Built for Performance Marketing Agencies.</span>
                </p>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-20">
                    <Button asChild size="lg" className="h-14 px-8 text-lg font-bold bg-white text-black hover:bg-white/90 shadow-[0_0_30px_rgba(255,255,255,0.2)] transition-all rounded-full">
                        <Link href="/login">
                            Start Generating Free
                        </Link>
                    </Button>
                    <Button
                        size="lg"
                        variant="outline"
                        className="h-14 px-8 text-lg font-medium border-white/20 hover:bg-white/10 rounded-full backdrop-blur-sm transition-all"
                        onClick={() => {
                            document.getElementById('demo')?.scrollIntoView({ behavior: 'smooth' });
                        }}
                    >
                        See How It Works
                    </Button>
                </div>
            </div>

            {/* Visual Mockup */}
            {/* <div className="relative z-10 w-full max-w-5xl px-4 perspective-1000 mb-12">
                <HeroDemo showTitle={false} />
            </div> */}

            <div
                ref={scrollHintRef}
                className="z-10 flex flex-col items-center gap-2 text-gray-500 animate-bounce"
            >
                <span className="text-xs uppercase tracking-widest">Scroll to Explore</span>
                <ArrowDown className="h-4 w-4" />
            </div>
        </section>
    );
}
