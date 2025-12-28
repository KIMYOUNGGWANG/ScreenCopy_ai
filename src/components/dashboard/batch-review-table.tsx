'use client'

import { useState } from 'react'
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
    MessageSquare,
    Download,
    Share2,
    RefreshCcw,
    ChevronRight
} from "lucide-react"
import Link from 'next/link'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

interface OutputCopy {
    headline?: string
    subtext?: string
    style?: string
    reasoning?: string
    weekly_batch?: Array<{ hook?: string; key_message?: string }>
}

interface Generation {
    id: string
    image_url: string
    output_copy: OutputCopy | OutputCopy[]
    approval_status: string
    client_feedback?: string
}

interface Batch {
    id: string
    name: string
    share_token: string
}

interface BatchReviewTableProps {
    batch: Batch
    generations: Generation[]
}

export function BatchReviewTable({ batch, generations: initialGenerations }: BatchReviewTableProps) {
    const [generations, setGenerations] = useState(initialGenerations)

    const handleRegenerate = async (id: string) => {
        const loadingToast = toast.loading("AI가 새로운 캡션을 생성하고 있습니다...")
        try {
            const res = await fetch(`/api/generations/${id}/regenerate`, {
                method: 'POST'
            })
            if (res.ok) {
                const updated = await res.json()
                setGenerations(prev => prev.map(g => g.id === id ? updated : g))
                toast.success("캡션이 성공적으로 재생성되었습니다.", { id: loadingToast })
            } else {
                throw new Error("Failed to regenerate")
            }
        } catch {
            toast.error("재생성 중 오류가 발생했습니다.", { id: loadingToast })
        }
    }

    const handleCopyLink = () => {
        const url = `${window.location.origin}/share/${batch.share_token}`
        navigator.clipboard.writeText(url)
        toast.success("컨펌 링크를 복사했습니다!")
    }

    const handleExport = () => {
        window.location.href = `/api/batch/${batch.id}/export`
    }

    return (
        <div className="bg-white min-h-screen">
            {/* Header Area */}
            <div className="border-b border-slate-200 bg-white sticky top-0 z-30 px-8 py-5">
                <div className="flex justify-between items-center max-w-[1600px] mx-auto">
                    <div className="flex items-center gap-6">
                        <h1 className="text-3xl font-black text-slate-900 tracking-tight">
                            {batch.name || 'Batch Review'}
                        </h1>
                    </div>
                    <div className="flex gap-3">
                        <Button
                            variant="outline"
                            className="h-11 px-6 rounded-xl border-slate-200 font-bold text-slate-600 gap-2 hover:bg-slate-50 transition-all"
                            onClick={handleExport}
                        >
                            <Download className="w-4 h-4" />
                            엑셀 다운로드
                        </Button>
                        <Button
                            className="h-11 px-6 rounded-xl bg-rose-500 hover:bg-rose-600 text-white font-bold gap-2 shadow-lg shadow-rose-500/20 transition-all"
                            onClick={handleCopyLink}
                        >
                            <Share2 className="w-4 h-4" />
                            컨펌 링크 복사
                        </Button>
                    </div>
                </div>
            </div>

            {/* Content Area */}
            <div className="max-w-[1600px] mx-auto p-8">
                {/* Breadcrumbs */}
                <div className="flex items-center gap-2 mb-8 text-sm font-bold">
                    <Link href="/dashboard/agency" className="text-slate-400 hover:text-blue-600 transition-colors">클라이언트 목록</Link>
                    <ChevronRight className="w-4 h-4 text-slate-300" />
                    <span className="text-slate-900">{batch.name} 작업</span>
                </div>

                <div className="border border-slate-200 rounded-[2rem] overflow-hidden bg-white shadow-xl shadow-slate-200/50">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-slate-100 bg-slate-50/50">
                                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">이미지</th>
                                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">AI 생성 캡션</th>
                                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">상태</th>
                                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">피드백</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {generations.map((gen) => (
                                <tr key={gen.id} className="hover:bg-slate-50/30 transition-colors group">
                                    <td className="px-8 py-8 w-48 align-top">
                                        <div className="w-28 aspect-[3/4] rounded-2xl border border-slate-200 overflow-hidden bg-slate-100 shadow-sm transition-transform group-hover:scale-105 duration-300">
                                            {/* eslint-disable-next-line @next/next/no-img-element */}
                                            <img
                                                src={gen.image_url}
                                                alt="preview"
                                                className="w-full h-full object-cover"
                                            />
                                        </div>
                                    </td>
                                    <td className="px-8 py-8 align-top min-w-[500px]">
                                        <div className="bg-white rounded-[2rem] border border-slate-100 p-8 relative group/caption transition-all hover:border-blue-200 hover:shadow-2xl hover:shadow-blue-500/10">
                                            {/* Headline */}
                                            <h3 className="text-2xl font-black text-slate-900 leading-tight mb-3 tracking-tight">
                                                {Array.isArray(gen.output_copy) ? gen.output_copy[0]?.headline : gen.output_copy?.headline || gen.output_copy?.weekly_batch?.[0]?.hook}
                                            </h3>

                                            {/* Subtext */}
                                            <p className="text-slate-500 font-bold text-lg mb-8 leading-relaxed">
                                                {Array.isArray(gen.output_copy) ? gen.output_copy[0]?.subtext : gen.output_copy?.subtext || gen.output_copy?.weekly_batch?.[0]?.key_message}
                                            </p>

                                            {/* AI Reasoning - Subtle Expert metadata */}
                                            {((Array.isArray(gen.output_copy) ? gen.output_copy[0]?.reasoning : gen.output_copy?.reasoning)) && (
                                                <div className="mb-8 p-4 bg-slate-50 rounded-2xl border border-slate-100/50">
                                                    <div className="flex items-center gap-2 mb-2">
                                                        <MessageSquare className="w-3.5 h-3.5 text-blue-500" />
                                                        <span className="text-[10px] font-black uppercase tracking-widest text-blue-500">AI Strategy Analysis</span>
                                                    </div>
                                                    <p className="text-xs font-bold text-slate-400 leading-relaxed italic">
                                                        &quot;{Array.isArray(gen.output_copy) ? gen.output_copy[0]?.reasoning : gen.output_copy?.reasoning}&quot;
                                                    </p>
                                                </div>
                                            )}

                                            <div className="flex items-center justify-between pt-6 border-t border-slate-100">
                                                <button
                                                    onClick={() => handleRegenerate(gen.id)}
                                                    className="flex items-center gap-2 text-[10px] font-black text-slate-400 hover:text-blue-500 transition-colors uppercase tracking-widest"
                                                >
                                                    <RefreshCcw className="w-3 h-3" />
                                                    재생성
                                                </button>
                                                <div className="flex items-center gap-2">
                                                    <Badge variant="secondary" className="bg-blue-50 text-blue-600 border-0 font-black text-[9px] uppercase tracking-tighter">
                                                        {Array.isArray(gen.output_copy) ? gen.output_copy[0]?.style || 'Power' : 'Standard'}
                                                    </Badge>
                                                    <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">GPT-4o</span>
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-8 py-8 align-top w-40">
                                        <div className={cn(
                                            "inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border transition-all",
                                            gen.approval_status === 'approved'
                                                ? "bg-emerald-50 text-emerald-600 border-emerald-100"
                                                : gen.approval_status === 'rejected'
                                                    ? "bg-rose-50 text-rose-600 border-rose-100"
                                                    : "bg-slate-100 text-slate-500 border-slate-200"
                                        )}>
                                            <span className={cn("w-1.5 h-1.5 rounded-full",
                                                gen.approval_status === 'approved' ? "bg-emerald-500" :
                                                    gen.approval_status === 'rejected' ? "bg-rose-500" : "bg-slate-400"
                                            )} />
                                            {gen.approval_status === 'approved' ? '승인됨' : gen.approval_status === 'rejected' ? '반려됨' : '검토 중'}
                                        </div>
                                    </td>
                                    <td className="px-8 py-8 align-top lg:w-64">
                                        {gen.approval_status === 'rejected' && gen.client_feedback && (
                                            <p className="text-sm font-bold text-rose-500 leading-snug animate-in fade-in slide-in-from-left-2 duration-300">
                                                {gen.client_feedback}
                                            </p>
                                        )}
                                        {gen.approval_status === 'pending' && (
                                            <span className="text-slate-300 italic text-sm font-medium">No feedback yet</span>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    )
}
