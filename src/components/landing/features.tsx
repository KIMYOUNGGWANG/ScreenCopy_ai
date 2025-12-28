'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Eye, Smartphone, Palette, FileJson } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const features = [
    {
        icon: Eye,
        title: 'Batch Management',
        description: 'Manage 100+ screenshots across multiple clients with ease. Stop the file chaos.',
        color: 'text-blue-600',
    },
    {
        icon: Smartphone,
        title: 'Approval Portals',
        description: 'White-labeled approval links for your clients. No login required for them.',
        color: 'text-indigo-600',
    },
    {
        icon: Palette,
        title: 'Agency-Grade Quality',
        description: 'AI "Soulful Expert" persona generates copy that actually resonates with humans.',
        color: 'text-violet-600',
    },
    {
        icon: FileJson,
        title: 'Enterprise Export',
        description: 'One-click CSV/JSON export for Figma, Canva, or dev teams. Seamless integration.',
        color: 'text-blue-500',
    },
];

export function Features() {
    const containerRef = useRef<HTMLDivElement>(null);
    const cardsRef = useRef<(HTMLDivElement | null)[]>([]);

    useEffect(() => {
        const ctx = gsap.context(() => {
            cardsRef.current.forEach((card, index) => {
                gsap.fromTo(
                    card,
                    { opacity: 0, y: 30 },
                    {
                        opacity: 1,
                        y: 0,
                        duration: 0.6,
                        ease: 'power2.out',
                        scrollTrigger: {
                            trigger: card,
                            start: 'top 90%',
                        },
                        delay: index * 0.1,
                    }
                );
            });
        }, containerRef);

        return () => ctx.revert();
    }, []);

    return (
        <section
            id="features"
            ref={containerRef}
            className="relative w-full bg-background py-24 text-foreground"
        >
            <div className="container mx-auto px-4">
                <h2 className="mb-16 text-center text-4xl font-bold md:text-5xl">
                    Why <span className="text-neon-cyan">ScreenCopy.ai</span>?
                </h2>

                <div className="grid gap-8 md:grid-cols-2">
                    {features.map((feature, index) => (
                        <div
                            key={index}
                            ref={(el) => {
                                cardsRef.current[index] = el;
                            }}
                            className="group flex gap-6 rounded-2xl border border-black/10 bg-black/5 p-8 backdrop-blur-sm transition-colors hover:border-neon-cyan/50 hover:bg-black/10 dark:border-white/10 dark:bg-white/5 dark:hover:bg-white/10"
                        >
                            <div className={`shrink-0 ${feature.color}`}>
                                <feature.icon className="h-10 w-10" />
                            </div>
                            <div>
                                <h3 className="mb-2 text-xl font-bold">{feature.title}</h3>
                                <p className="text-gray-600 dark:text-gray-400">{feature.description}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
