'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Check } from 'lucide-react';
import Link from 'next/link';

gsap.registerPlugin(ScrollTrigger);

const plans = [
    {
        name: 'Standard',
        credits: 100,
        price: '$49',
        perCredit: 'Up to 5 Clients',
        features: ['100 Screenshot Analyses', 'Approval Portals', 'Standard AI Engine', 'Email Support'],
        popular: false,
    },
    {
        name: 'Growth',
        credits: 500,
        price: '$129',
        perCredit: 'Unlimited Clients',
        features: ['500 Screenshot Analyses', 'Custom Brand Guardrails', 'Premium "Soulful" AI', 'Priority Support'],
        popular: true,
    },
    {
        name: 'Elite',
        credits: 2000,
        price: '$399',
        perCredit: 'Unlimited Clients',
        features: ['2000 Screenshot Analyses', 'Team Collaboration', 'Dedicated Strategy Manager', 'API Access'],
        popular: false,
    },
];

export function Pricing() {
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
            id="pricing"
            ref={containerRef}
            className="relative w-full bg-background py-24 text-foreground"
        >
            <div className="container mx-auto px-4">
                <h2 className="mb-16 text-center text-4xl font-black md:text-5xl tracking-tight text-slate-900">
                    Transparent <span className="text-blue-600">Agency Tiers</span>
                </h2>

                <div className="grid gap-8 md:grid-cols-3">
                    {plans.map((plan, index) => (
                        <div
                            key={index}
                            ref={(el) => {
                                cardsRef.current[index] = el;
                            }}
                            className={`relative flex flex-col rounded-[2.5rem] border p-8 backdrop-blur-sm transition-all hover:-translate-y-2 ${plan.popular
                                ? 'border-blue-600 bg-blue-50/50 shadow-2xl shadow-blue-600/10'
                                : 'border-slate-200 bg-white shadow-xl shadow-slate-200/40 hover:border-slate-300'
                                }`}
                        >
                            {plan.popular && (
                                <div className="absolute -top-4 left-1/2 -translate-x-1/2 rounded-full bg-blue-600 px-6 py-1.5 text-[10px] font-black uppercase tracking-widest text-white">
                                    Most Popular
                                </div>
                            )}
                            <h3 className="mb-2 text-2xl font-black text-slate-900">{plan.name}</h3>
                            <div className="mb-1 text-5xl font-black text-slate-900">{plan.price}</div>
                            <div className="mb-6 text-sm font-bold text-slate-400 uppercase tracking-widest">{plan.perCredit}</div>
                            <div className="mb-8 text-3xl font-black text-blue-600">
                                {plan.credits} <span className="text-lg text-slate-400 font-bold uppercase tracking-widest">Generations</span>
                            </div>

                            <ul className="mb-8 flex-1 space-y-4">
                                {plan.features.map((feature, i) => (
                                    <li key={i} className="flex items-center gap-3 text-slate-600 font-medium">
                                        <Check className="h-5 w-5 text-blue-600" />
                                        {feature}
                                    </li>
                                ))}
                            </ul>

                            <Link
                                href="/dashboard"
                                className={`flex w-full items-center justify-center rounded-2xl py-4 font-black transition-all ${plan.popular
                                    ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-xl shadow-blue-600/20'
                                    : 'bg-black text-white hover:bg-slate-800 shadow-xl shadow-slate-900/10'
                                    }`}
                            >
                                Start Free Trial
                            </Link>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
