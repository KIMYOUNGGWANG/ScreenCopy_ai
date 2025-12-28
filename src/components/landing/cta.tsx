'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';

gsap.registerPlugin(ScrollTrigger);

export function CTA() {
    const containerRef = useRef<HTMLDivElement>(null);
    const contentRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const ctx = gsap.context(() => {
            gsap.fromTo(
                contentRef.current,
                { opacity: 0, scale: 0.9 },
                {
                    opacity: 1,
                    scale: 1,
                    duration: 1,
                    ease: 'power3.out',
                    scrollTrigger: {
                        trigger: containerRef.current,
                        start: 'top 70%',
                    },
                }
            );
        }, containerRef);

        return () => ctx.revert();
    }, []);

    return (
        <section
            ref={containerRef}
            className="relative flex min-h-[60vh] w-full items-center justify-center bg-background px-4 py-24 text-center"
        >
            <div className="absolute inset-0 z-0 overflow-hidden">
                <div className="absolute bottom-0 left-1/2 h-[500px] w-[500px] -translate-x-1/2 translate-y-1/2 rounded-full bg-neon-purple/20 blur-[120px]" />
            </div>

            <div ref={contentRef} className="z-10 max-w-4xl">
                <h2 className="mb-8 text-5xl font-black tracking-tight text-slate-900 md:text-8xl lg:text-9xl leading-[0.9]">
                    Ready to <span className="text-blue-600">Automate</span> <br /> your Agency?
                </h2>
                <p className="mb-12 text-xl text-slate-600 dark:text-slate-400 md:text-2xl font-medium max-w-2xl mx-auto">
                    Join the top performance mapping agencies who are scaling their content production with AgencyOS.
                </p>

                <Link
                    href="/dashboard"
                    className="group relative inline-flex items-center gap-3 overflow-hidden rounded-2xl bg-black px-12 py-6 text-xl font-black text-white transition-transform hover:scale-105 shadow-2xl shadow-slate-900/20"
                >
                    <span className="relative z-10">Start Your Agency Engine</span>
                    <ArrowRight className="relative z-10 h-6 w-6 transition-transform group-hover:translate-x-1" />
                </Link>
            </div>
        </section>
    );
}
