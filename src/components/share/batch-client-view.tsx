
'use client'

import { useState } from 'react'
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Check, MessageSquare, Send } from "lucide-react"
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import confetti from 'canvas-confetti'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"

interface OutputCopy {
    headline?: string
    subtext?: string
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
    clients?: {
        name: string
        workspace?: {
            name: string
        }
    }
}

export function BatchClientView({ batch, generations: initialGenerations }: { batch: Batch, generations: Generation[] }) {
    const [generations, setGenerations] = useState(initialGenerations)
    const [feedbackGenId, setFeedbackGenId] = useState<string | null>(null)
    const [feedbackText, setFeedbackText] = useState('')
    const [isSubmittingFeedback, setIsSubmittingFeedback] = useState(false)

    const workspaceName = batch.clients?.workspace?.name || "AgencyOS"

    const handleStatusChange = async (id: string, status: string) => {
        try {
            const res = await fetch(`/api/public/generations/${id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    approval_status: status,
                    share_token: batch.share_token
                })
            })

            if (res.ok) {
                setGenerations(prev => prev.map(g => g.id === id ? { ...g, approval_status: status } : g))

                if (status === 'approved') {
                    confetti({
                        particleCount: 150,
                        spread: 70,
                        origin: { y: 0.6 },
                        colors: ['#10b981', '#34d399', '#6ee7b7', '#ffffff']
                    })
                    toast.success("탁월한 선택입니다! 승인 처리되었습니다.")
                } else {
                    toast.success("피드백이 접수되었습니다. 반려 처리되었습니다.")
                }
            }
        } catch {
            toast.error("업데이트에 실패했습니다.")
        }
    }

    const handleFeedbackSubmit = async () => {
        if (!feedbackGenId || !feedbackText.trim()) return

        setIsSubmittingFeedback(true)
        try {
            const res = await fetch(`/api/public/generations/${feedbackGenId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    approval_status: 'rejected',
                    client_feedback: feedbackText,
                    share_token: batch.share_token
                })
            })

            if (res.ok) {
                setGenerations(prev => prev.map(g => g.id === feedbackGenId ? {
                    ...g,
                    approval_status: 'rejected',
                    client_feedback: feedbackText
                } : g))
                toast.success("상세 피드백이 담당자에게 전달되었습니다.")
                setFeedbackGenId(null)
                setFeedbackText('')
            }
        } catch {
            toast.error("피드백 전송에 실패했습니다.")
        } finally {
            setIsSubmittingFeedback(false)
        }
    }

    return (
        <div className="min-h-screen bg-slate-50 selection:bg-blue-100 selection:text-blue-900">
            {/* Minimal Header */}
            <div className="bg-white border-b border-slate-200 sticky top-0 z-50 px-8 py-4 shadow-sm">
                <div className="max-w-[1200px] mx-auto flex justify-between items-center">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-black rounded-lg flex items-center justify-center">
                            <span className="text-white font-black text-xs">{workspaceName.substring(0, 2).toUpperCase()}</span>
                        </div>
                        <h2 className="text-lg font-black text-slate-900 tracking-tight">{workspaceName} Approval</h2>
                    </div>
                    <div className="flex items-center gap-3">
                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Status</span>
                        <div className="flex items-center gap-1 bg-emerald-50 text-emerald-600 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border border-emerald-100">
                            <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                            Live Portal
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-[1200px] mx-auto p-8 md:p-12 pb-32">
                <header className="mb-16">
                    <h1 className="text-5xl font-black text-slate-900 tracking-tight lg:text-6xl mb-4">
                        {batch.name}
                    </h1>
                    <p className="text-slate-500 text-xl font-medium max-w-2xl leading-relaxed">
                        공유된 시안들을 검토하시고 승인 또는 반려 피드백을 남겨주세요.
                    </p>
                </header>

                <div className="grid gap-8">
                    {generations.map((gen, index) => (
                        <Card key={gen.id} className={cn(
                            "overflow-hidden border-slate-200 bg-white shadow-xl shadow-slate-200/50 rounded-[2.5rem] transition-all duration-500 group relative border-0",
                            gen.approval_status === 'approved' && "ring-4 ring-emerald-500/20 shadow-emerald-500/10",
                            gen.approval_status === 'rejected' && "ring-4 ring-rose-500/20 shadow-rose-500/10"
                        )}>
                            <div className="grid md:grid-cols-2">
                                {/* Left: Image Section */}
                                <div className="bg-slate-50 flex items-center justify-center p-12 border-b md:border-b-0 md:border-r border-slate-100 relative group-hover:bg-slate-100/50 transition-colors">
                                    <div className="relative aspect-[3/4] w-full max-w-[280px] rounded-[2rem] border-4 border-white overflow-hidden shadow-[0_20px_40px_-15px_rgba(0,0,0,0.15)] group-hover:scale-[1.03] transition-transform duration-500">
                                        {/* eslint-disable-next-line @next/next/no-img-element */}
                                        <img
                                            src={gen.image_url}
                                            alt="Preview"
                                            className="w-full h-full object-cover"
                                        />
                                    </div>
                                </div>

                                {/* Right: Content Section */}
                                <div className="p-12 flex flex-col justify-between">
                                    <div className="space-y-8">
                                        <div className="flex items-center justify-between">
                                            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">시안 {index + 1}</span>
                                            {gen.approval_status !== 'pending' && (
                                                <div className={cn(
                                                    "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-1.5 shadow-sm",
                                                    gen.approval_status === 'approved' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-rose-50 text-rose-600 border border-rose-100'
                                                )}>
                                                    {gen.approval_status === 'approved' ? '승인됨' : '반려됨'}
                                                </div>
                                            )}
                                        </div>

                                        <div className="space-y-8">
                                            <div>
                                                <label className="text-[10px] font-black text-blue-500 uppercase tracking-widest block mb-4">AI 생성 캡션</label>
                                                <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100">
                                                    <p className="text-2xl font-black leading-tight text-slate-900 tracking-tight">
                                                        {Array.isArray(gen.output_copy) ? gen.output_copy[0]?.headline : gen.output_copy?.headline || gen.output_copy?.weekly_batch?.[0]?.hook}
                                                    </p>
                                                    <p className="text-slate-500 font-medium leading-relaxed mt-4">
                                                        {Array.isArray(gen.output_copy) ? gen.output_copy[0]?.subtext : gen.output_copy?.subtext || gen.output_copy?.weekly_batch?.[0]?.key_message}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="mt-12">
                                        <div className="grid grid-cols-2 gap-4">
                                            <Button
                                                size="lg"
                                                className={cn(
                                                    "h-16 rounded-2xl text-lg font-black transition-all duration-300 shadow-xl shadow-emerald-500/10",
                                                    gen.approval_status === 'approved'
                                                        ? 'bg-emerald-500 text-white cursor-default'
                                                        : 'bg-white text-emerald-600 border-2 border-emerald-500/20 hover:bg-emerald-500 hover:text-white active:scale-95'
                                                )}
                                                onClick={() => handleStatusChange(gen.id, 'approved')}
                                                disabled={gen.approval_status === 'approved'}
                                            >
                                                {gen.approval_status === 'approved' ? '승인됨' : '승인하기'}
                                            </Button>
                                            <Button
                                                size="lg"
                                                className={cn(
                                                    "h-16 rounded-2xl text-lg font-black transition-all duration-300",
                                                    gen.approval_status === 'rejected'
                                                        ? 'bg-rose-500 text-white border-0 cursor-default shadow-xl shadow-rose-500/10'
                                                        : 'bg-white text-rose-600 border-2 border-rose-500/20 hover:bg-rose-500 hover:text-white active:scale-95 shadow-xl shadow-slate-200/20'
                                                )}
                                                onClick={() => handleStatusChange(gen.id, 'rejected')}
                                                disabled={gen.approval_status === 'rejected' || gen.approval_status === 'approved'}
                                            >
                                                {gen.approval_status === 'rejected' ? '반려됨' : '반려'}
                                            </Button>
                                        </div>
                                        <Dialog open={feedbackGenId === gen.id} onOpenChange={(open) => !open && setFeedbackGenId(null)}>
                                            <DialogTrigger asChild>
                                                <Button
                                                    variant="ghost"
                                                    className="w-full mt-4 gap-2 text-slate-400 hover:text-blue-500 hover:bg-blue-50 transition-all h-14 font-bold rounded-2xl"
                                                    disabled={gen.approval_status === 'approved'}
                                                    onClick={() => setFeedbackGenId(gen.id)}
                                                >
                                                    <MessageSquare className="w-4 h-4" />
                                                    피드백 남기기
                                                </Button>
                                            </DialogTrigger>
                                            <DialogContent className="sm:max-w-[500px] rounded-[2rem] p-8 border-0 shadow-2xl">
                                                <DialogHeader>
                                                    <DialogTitle className="text-2xl font-black tracking-tight">상세 피드백 남기기</DialogTitle>
                                                    <DialogDescription className="text-slate-500 font-medium">
                                                        시안 {index + 1}에 대해 수정이 필요한 부분이나 의견을 자유롭게 남겨주세요.
                                                    </DialogDescription>
                                                </DialogHeader>
                                                <div className="py-6">
                                                    <Textarea
                                                        placeholder="예: 문구를 조금 더 부드럽게 바꿔주세요. 폰트 크기를 키워주세요 등"
                                                        className="min-h-[150px] rounded-2xl border-slate-200 focus:ring-blue-500/20 focus:border-blue-500 focus:shadow-lg transition-all p-4 text-base font-medium"
                                                        value={feedbackText}
                                                        onChange={(e) => setFeedbackText(e.target.value)}
                                                    />
                                                </div>
                                                <DialogFooter>
                                                    <Button
                                                        onClick={handleFeedbackSubmit}
                                                        disabled={isSubmittingFeedback || !feedbackText.trim()}
                                                        className="h-14 w-full rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-black text-lg gap-2 shadow-xl shadow-blue-500/20 transition-all active:scale-95"
                                                    >
                                                        {isSubmittingFeedback ? (
                                                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                                        ) : (
                                                            <Send className="w-5 h-5" />
                                                        )}
                                                        피드백 전송하기
                                                    </Button>
                                                </DialogFooter>
                                            </DialogContent>
                                        </Dialog>
                                    </div>
                                </div>
                            </div>
                        </Card>
                    ))}
                </div>

                <footer className="text-center py-24 mt-16 border-t border-slate-200">
                    <div className="bg-blue-50 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-8 border border-blue-100 shadow-lg shadow-blue-500/10">
                        <Check className="w-10 h-10 text-blue-600" />
                    </div>
                    <h2 className="text-3xl font-black text-slate-900 tracking-tight">모든 검토가 끝나셨나요?</h2>
                    <p className="text-slate-500 font-medium mt-3 text-lg">남겨주신 피드백은 담당 에이전시에게 실시간으로 전달됩니다.</p>
                </footer>
            </div>
        </div>
    )
}
