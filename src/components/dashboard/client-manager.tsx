
'use client'

import { useState, useEffect } from 'react'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import Link from 'next/link'
import { cn } from '@/lib/utils'
import { formatDistanceToNow } from 'date-fns'
import { ko } from 'date-fns/locale'
import { Loader2, Plus } from "lucide-react"

interface Client {
    id: string
    name: string
    brand_guidelines?: string
    status?: string
    pending_count: number
    updated_at: string
}

export function ClientManager() {
    const [clients, setClients] = useState<Client[]>([])
    const [loading, setLoading] = useState(true)
    const [isAdding, setIsAdding] = useState(false)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [newClientName, setNewClientName] = useState('')

    useEffect(() => {
        fetchClients()
    }, [])

    const fetchClients = async () => {
        try {
            setLoading(true)
            const res = await fetch('/api/clients')
            const data = await res.json()

            if (Array.isArray(data)) {
                setClients(data)
            } else {
                console.error('Data is not an array:', data)
                setClients([])
            }
        } catch (error) {
            console.error('Failed to fetch clients:', error)
            setClients([])
        } finally {
            setLoading(false)
        }
    }

    const handleAddClient = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!newClientName || isSubmitting) return

        setIsSubmitting(true)
        try {
            const res = await fetch('/api/clients', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: newClientName })
            })
            if (res.ok) {
                setNewClientName('')
                setIsAdding(false)
                fetchClients()
            }
        } catch (error) {
            console.error('Failed to add client:', error)
        } finally {
            setIsSubmitting(false)
        }
    }

    const getInitials = (name: string) => {
        return name.slice(0, 1).toUpperCase()
    }

    if (loading) {
        return <div className="flex items-center justify-center py-20">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
    }

    return (
        <div className="space-y-10">
            <div className="flex justify-between items-center">
                <h2 className="text-3xl font-black text-slate-900 tracking-tight">
                    클라이언트 목록
                </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {clients.map((client, index) => {
                    const colors = ['bg-violet-100 text-violet-600', 'bg-blue-100 text-blue-600', 'bg-indigo-100 text-indigo-600']
                    const colorClass = colors[index % colors.length]

                    return (
                        <Link key={client.id} href={`/dashboard/agency/clients/${client.id}`}>
                            <Card className="group border-slate-200 bg-white hover:border-blue-300 hover:shadow-xl hover:shadow-blue-500/10 transition-all duration-300 rounded-3xl overflow-hidden relative">
                                <CardContent className="p-8">
                                    <div className="flex justify-between items-start mb-6">
                                        <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center text-xl font-black shadow-sm", colorClass)}>
                                            {getInitials(client.name)}
                                        </div>
                                        <div className="px-3 py-1 bg-rose-50 text-rose-500 text-[10px] font-black uppercase tracking-wider rounded-full border border-rose-100">
                                            {client.pending_count} 대기중
                                        </div>
                                    </div>

                                    <div>
                                        <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-1 tracking-tight group-hover:text-blue-600 transition-colors">
                                            {client.name}
                                        </h3>
                                        <p className="text-sm font-medium text-slate-400">
                                            최근 업데이트: {formatDistanceToNow(new Date(client.updated_at), { addSuffix: true, locale: ko })}
                                        </p>
                                    </div>
                                </CardContent>
                            </Card>
                        </Link>
                    )
                })}

                <button
                    onClick={() => setIsAdding(true)}
                    className="border-2 border-dashed border-slate-300 rounded-3xl p-8 flex flex-col items-center justify-center gap-2 group hover:border-blue-400 hover:bg-blue-50/50 transition-all duration-300 min-h-[180px]"
                >
                    <Plus className="w-8 h-8 text-slate-400 group-hover:text-blue-500 transition-colors" />
                    <span className="text-lg font-bold text-slate-400 group-hover:text-blue-600 transition-colors">클라이언트 추가</span>
                </button>
            </div>

            {isAdding && (
                <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <Card className="w-full max-w-md border border-slate-200 dark:border-white/10 shadow-2xl rounded-[2.5rem] bg-white dark:bg-slate-900 overflow-hidden">
                        <CardHeader className="p-8 pb-4">
                            <CardTitle className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">새 클라이언트 추가</CardTitle>
                        </CardHeader>
                        <CardContent className="p-8 pt-0">
                            <form onSubmit={handleAddClient} className="space-y-6">
                                <div className="space-y-4">
                                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-500 dark:text-blue-400">Client Name</label>
                                    <Input
                                        value={newClientName}
                                        onChange={(e) => setNewClientName(e.target.value)}
                                        placeholder="예: 삼성전자"
                                        className="h-16 bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-white/10 rounded-2xl px-6 font-bold text-slate-900 dark:text-white focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-lg"
                                        autoFocus
                                    />
                                </div>
                                <div className="flex gap-4 pt-4">
                                    <Button
                                        type="submit"
                                        disabled={isSubmitting || !newClientName.trim()}
                                        className="flex-1 h-16 bg-blue-600 hover:bg-blue-500 text-white border-0 rounded-2xl font-black text-lg shadow-xl shadow-blue-600/20 transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        {isSubmitting ? (
                                            <Loader2 className="w-5 h-5 animate-spin mx-auto" />
                                        ) : (
                                            '추가하기'
                                        )}
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        disabled={isSubmitting}
                                        className="h-16 px-8 rounded-2xl font-bold text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5 transition-all text-sm"
                                        onClick={() => setIsAdding(false)}
                                    >
                                        취소
                                    </Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>
                </div>
            )}
        </div>
    )
}
