
import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import { BatchUpload } from "@/components/dashboard/batch-upload"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Calendar, ChevronRight, Edit2, PlusCircle, LayoutDashboard, Folder } from "lucide-react"
import Link from 'next/link'
import { cn } from '@/lib/utils'

export default async function ClientDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const supabase = await createClient()
    const { id } = await params

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
        redirect('/login')
    }

    // Fetch Client
    const { data: client } = await supabase
        .from('clients')
        .select(`
            *,
            workspaces!inner(owner_id)
        `)
        .eq('id', id)
        .eq('workspaces.owner_id', user.id)
        .single()

    if (!client) {
        notFound()
    }

    // Fetch Batches
    const { data: batches } = await supabase
        .from('batches')
        .select('*')
        .eq('client_id', id)
        .order('created_at', { ascending: false })

    return (
        <div className="bg-white min-h-screen">
            <div className="max-w-6xl mx-auto p-12">
                {/* Header Section */}
                <div className="flex justify-between items-start mb-12">
                    <div>
                        <div className="flex items-center gap-2 mb-4 text-sm font-bold">
                            <Link href="/dashboard/agency" className="text-slate-400 hover:text-blue-600 transition-colors">클라이언트 목록</Link>
                            <ChevronRight className="w-4 h-4 text-slate-300" />
                            <span className="text-slate-900">{client.name}</span>
                        </div>
                        <h1 className="text-5xl font-black text-slate-900 tracking-tight mb-2">{client.name}</h1>
                        <p className="text-slate-500 text-lg font-medium">새로운 비주얼 작업을 시작하거나 과거 기록을 확인하세요.</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                    <div className="lg:col-span-2 space-y-12">
                        <section>
                            <div className="flex items-center gap-2 mb-6">
                                <PlusCircle className="w-5 h-5 text-blue-600" />
                                <h2 className="text-xl font-black text-slate-900 tracking-tight">새 작업 시작 (Batch Upload)</h2>
                            </div>
                            <BatchUpload clientId={id} />
                        </section>

                        <section>
                            <div className="flex items-center gap-2 mb-6 text-slate-900">
                                <LayoutDashboard className="w-5 h-5 text-blue-600" />
                                <h2 className="text-xl font-black tracking-tight">작업 히스토리</h2>
                            </div>
                            {batches && batches.length > 0 ? (
                                <div className="grid grid-cols-1 gap-4">
                                    {batches.map((batch) => (
                                        <Link key={batch.id} href={`/dashboard/agency/clients/${id}/batch/${batch.id}`}>
                                            <Card className="group border-slate-200 bg-white hover:border-blue-300 hover:shadow-lg hover:shadow-blue-500/5 transition-all duration-300 rounded-2xl overflow-hidden relative">
                                                <CardContent className="p-6">
                                                    <div className="flex items-center justify-between">
                                                        <div className="flex items-center gap-4">
                                                            <div className="w-12 h-12 bg-slate-50 rounded-xl flex items-center justify-center border border-slate-100 group-hover:bg-blue-50 transition-colors">
                                                                <Folder className="w-6 h-6 text-slate-400 group-hover:text-blue-500 transition-colors" />
                                                            </div>
                                                            <div>
                                                                <h3 className="font-bold text-slate-900 group-hover:text-blue-600 transition-colors">{batch.name || 'Untitled Batch'}</h3>
                                                                <p className="text-xs font-medium text-slate-400 flex items-center gap-2 mt-0.5">
                                                                    <Calendar className="w-3 h-3" />
                                                                    {new Date(batch.created_at).toLocaleDateString()}
                                                                </p>
                                                            </div>
                                                        </div>
                                                        <div className="flex items-center gap-4">
                                                            <div className={cn(
                                                                "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border",
                                                                batch.status === 'completed'
                                                                    ? "bg-emerald-50 text-emerald-600 border-emerald-100"
                                                                    : "bg-slate-100 text-slate-500 border-slate-200"
                                                            )}>
                                                                {batch.status}
                                                            </div>
                                                            <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-blue-500 group-hover:translate-x-1 transition-all" />
                                                        </div>
                                                    </div>
                                                </CardContent>
                                            </Card>
                                        </Link>
                                    ))}
                                </div>
                            ) : (
                                <div className="border-2 border-dashed border-slate-200 rounded-3xl p-12 text-center">
                                    <p className="text-slate-400 font-bold">생성된 배치가 없습니다. 상단에서 첫 작업을 시작해 보세요.</p>
                                </div>
                            )}
                        </section>
                    </div>

                    <div className="space-y-6">
                        <Card className="border-slate-200 bg-slate-50/50 rounded-3xl overflow-hidden border-0 shadow-sm">
                            <CardHeader className="p-8 pb-4">
                                <div className="flex justify-between items-center">
                                    <CardTitle className="text-lg font-black text-slate-900 tracking-tight">브랜드 가이드라인</CardTitle>
                                    <Link href={`/dashboard/agency/clients/${id}/settings`}>
                                        <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-blue-600">
                                            <Edit2 className="w-4 h-4" />
                                        </Button>
                                    </Link>
                                </div>
                            </CardHeader>
                            <CardContent className="p-8 pt-0 space-y-6">
                                <div>
                                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-2">Guidelines</label>
                                    <div className="text-sm font-bold text-slate-600 leading-relaxed bg-white border border-slate-200 rounded-xl p-4">
                                        {client.brand_guidelines || '설정된 가이드라인이 없습니다.'}
                                    </div>
                                </div>
                                <div className="pt-4 border-t border-slate-200">
                                    <p className="text-[10px] font-bold text-slate-400 leading-relaxed">
                                        이 가이드라인은 AI가 캡션을 생성할 때 시스템 프롬프트에 자동으로 포함됩니다.
                                    </p>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    )
}
