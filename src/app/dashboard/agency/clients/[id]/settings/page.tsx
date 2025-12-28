'use client'

import { useState, useEffect, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardDescription } from "@/components/ui/card"
import { ChevronLeft, Save, Trash2, Loader2, ShieldCheck, Sparkles } from "lucide-react"
import Link from 'next/link'
import { toast } from 'sonner'

export default function ClientSettingsPage() {
    const params = useParams()
    const id = params.id as string
    const router = useRouter()

    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [client, setClient] = useState({ name: '', brand_guidelines: '' })

    const fetchClient = useCallback(async () => {
        try {
            const res = await fetch(`/api/clients/${id}`)
            if (res.ok) {
                const data = await res.json()
                setClient({
                    name: data.name,
                    brand_guidelines: data.brand_guidelines || ''
                })
            } else {
                toast.error("클라이언트를 불러오지 못했습니다.")
                router.push('/dashboard/agency')
            }
        } catch {
            // Error is logged implicitly
        } finally {
            setLoading(false)
        }
    }, [id, router])

    useEffect(() => {
        fetchClient()
    }, [fetchClient])

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault()
        setSaving(true)
        try {
            const res = await fetch(`/api/clients/${id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(client)
            })
            if (res.ok) {
                toast.success("설정이 저장되었습니다.")
                router.refresh()
            } else {
                throw new Error("Failed to save")
            }
        } catch {
            toast.error("저장 중 오류가 발생했습니다.")
        } finally {
            setSaving(false)
        }
    }

    const handleDelete = async () => {
        if (!confirm("정말로 이 클라이언트를 삭제하시겠습니까? 관련 데이터가 모두 삭제됩니다.")) return

        try {
            const res = await fetch(`/api/clients/${id}`, {
                method: 'DELETE'
            })
            if (res.ok) {
                toast.success("클라이언트가 삭제되었습니다.")
                router.push('/dashboard/agency')
            }
        } catch {
            toast.error("삭제 중 오류가 발생했습니다.")
        }
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            </div>
        )
    }

    return (
        <div className="bg-white min-h-screen">
            <div className="max-w-4xl mx-auto p-12">
                <div className="mb-12">
                    <Link
                        href={`/dashboard/agency/clients/${id}`}
                        className="flex items-center gap-2 text-slate-400 hover:text-blue-600 font-bold transition-colors mb-6 group"
                    >
                        <ChevronLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
                        돌아가기
                    </Link>
                    <h1 className="text-5xl font-black text-slate-900 tracking-tight mb-2">클라이언트 설정</h1>
                    <p className="text-slate-500 text-lg font-medium">브랜드 정체성과 마케팅 수칙을 관리하세요.</p>
                </div>

                <form onSubmit={handleSave} className="space-y-12">
                    <section className="space-y-6">
                        <div className="flex items-center gap-3 mb-2">
                            <ShieldCheck className="w-5 h-5 text-blue-600" />
                            <h2 className="text-xl font-black text-slate-900 tracking-tight">기본 정보</h2>
                        </div>
                        <Card className="border-slate-200 bg-white shadow-xl shadow-slate-200/40 rounded-[2.5rem] overflow-hidden">
                            <CardContent className="p-10 space-y-8">
                                <div className="space-y-3">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Client Name</label>
                                    <Input
                                        value={client.name}
                                        onChange={(e) => setClient({ ...client, name: e.target.value })}
                                        placeholder="광고주 이름을 입력하세요"
                                        className="h-14 rounded-2xl border-slate-100 bg-slate-50/50 text-lg font-bold focus:ring-blue-500/20"
                                        required
                                    />
                                </div>
                            </CardContent>
                        </Card>
                    </section>

                    <section className="space-y-6">
                        <div className="flex items-center gap-3 mb-2">
                            <Sparkles className="w-5 h-5 text-blue-600" />
                            <h2 className="text-xl font-black text-slate-900 tracking-tight">AI 브랜드 가이드라인</h2>
                        </div>
                        <Card className="border-slate-200 bg-white shadow-xl shadow-slate-200/40 rounded-[2.5rem] overflow-hidden">
                            <CardHeader className="p-10 pb-0">
                                <CardDescription className="text-slate-500 font-bold leading-relaxed text-base">
                                    여기에 입력된 내용을 바탕으로 AI가 캡션을 생성합니다. 타겟 오디언스, 말투(톤앤매너), 필수 키워드 등을 자세히 적어주세요.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="p-10 space-y-8">
                                <div className="space-y-3">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Brand Guidelines</label>
                                    <Textarea
                                        value={client.brand_guidelines}
                                        onChange={(e) => setClient({ ...client, brand_guidelines: e.target.value })}
                                        placeholder="예: 20대 여성을 타겟으로 하며, 친근한 반말을 사용해주세요. '갓생', '필수템' 단어를 자주 사용합니다."
                                        className="min-h-[200px] rounded-3xl border-slate-100 bg-slate-50/50 text-base font-bold leading-relaxed focus:ring-blue-500/20 p-6"
                                    />
                                </div>
                            </CardContent>
                        </Card>
                    </section>

                    <div className="flex justify-between items-center pt-10 border-t border-slate-100">
                        <Button
                            type="button"
                            variant="ghost"
                            onClick={handleDelete}
                            className="h-16 px-8 rounded-2xl text-rose-500 hover:bg-rose-50 font-bold gap-2"
                        >
                            <Trash2 className="w-5 h-5" />
                            이 광고주 영구 삭제
                        </Button>
                        <Button
                            disabled={saving}
                            className="h-16 px-12 rounded-2xl bg-black text-white hover:bg-slate-800 text-lg font-black gap-3 shadow-2xl shadow-slate-900/10 transition-all active:scale-[0.98]"
                        >
                            {saving ? (
                                <>
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                    저장 중...
                                </>
                            ) : (
                                <>
                                    <Save className="w-5 h-5" />
                                    변경 사항 저장하기
                                </>
                            )}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    )
}
