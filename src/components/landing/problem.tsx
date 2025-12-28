'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AlertTriangle, Clock, XCircle } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const problems = [
    {
        icon: Clock,
        title: 'Slow Approval Loops',
        description: 'Waiting days for client feedback via email or messaging apps.',
        color: 'text-amber-500',
    },
    {
        icon: XCircle,
        title: 'Manual Busywork',
        description: 'Wasting hours organizing screenshots and manually drafting copy.',
        color: 'text-rose-500',
    },
    {
        icon: AlertTriangle,
        title: 'Brand Inconsistency',
        description: 'Hard to maintain a consistent voice across multiple client accounts.',
        color: 'text-orange-500',
    },
    {
        icon: XCircle,
        title: 'High Overhead',
        description: 'Scale requires more headcount just to manage content coordination.',
        color: 'text-red-500',
    },
];

export function Problem() {
    const containerRef = useRef<HTMLDivElement>(null);
    const cardsRef = useRef<(HTMLDivElement | null)[]>([]);

    useEffect(() => {
        const ctx = gsap.context(() => {
            cardsRef.current.forEach((card, index) => {
                gsap.fromTo(
                    card,
                    { opacity: 0, y: 50 },
                    {
                        opacity: 1,
                        y: 0,
                        duration: 0.8,
                        ease: 'power3.out',
                        scrollTrigger: {
                            trigger: card,
                            start: 'top 85%',
                            toggleActions: 'play none none reverse',
                        },
                        delay: index * 0.2,
                    }
                );
            });
        }, containerRef);

        return () => ctx.revert();
    }, []);

    return (
        <section
            ref={containerRef}
            className="relative w-full bg-background py-24 text-foreground"
        >
            <div className="container mx-auto px-4">
                <h2 className="mb-16 text-center text-4xl font-bold md:text-5xl">
                    The <span className="text-neon-purple">Problem</span>
                </h2>

                <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
                    {problems.map((problem, index) => (
                        <div
                            key={index}
                            ref={(el) => {
                                cardsRef.current[index] = el;
                            }}
                            className="group relative overflow-hidden rounded-2xl border border-black/10 bg-black/5 p-8 backdrop-blur-sm transition-colors hover:border-neon-purple/50 hover:bg-black/10 dark:border-white/10 dark:bg-white/5 dark:hover:bg-white/10"
                        >
                            <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-black/5 group-hover:bg-neon-purple/20 dark:bg-white/5">
                                <problem.icon className={`h-8 w-8 ${problem.color}`} />
                            </div>
                            <h3 className="mb-4 text-2xl font-bold">{problem.title}</h3>
                            <p className="text-gray-600 dark:text-gray-400">{problem.description}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
