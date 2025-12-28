
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, BarChart3, Clock, ArrowUpRight } from "lucide-react"
import Link from 'next/link'

export default async function AgencyDashboardPage() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        redirect('/login')
    }

    // Scoped Stats
    const { count: clientCount } = await supabase
        .from('clients')
        .select('*, workspaces!inner(owner_id)', { count: 'exact', head: true })
        .eq('workspaces.owner_id', user.id)

    const { count: pendingCount } = await supabase
        .from('generations')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id)
        .eq('approval_status', 'pending')

    return (
        <div className="max-w-7xl mx-auto p-12">
            <div className="mb-12">
                <h1 className="text-5xl font-black text-slate-900 dark:text-white tracking-tight mb-3">
                    Agency Dashboard
                </h1>
                <p className="text-slate-500 text-lg font-medium">
                    Monitor your agency operations and performance at a glance.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <Card className="border-slate-200 bg-white shadow-xl shadow-slate-200/40 rounded-[2.5rem] overflow-hidden">
                    <CardHeader className="p-8 pb-4">
                        <Users className="w-6 h-6 text-blue-600 mb-2" />
                        <CardTitle className="text-sm font-black text-slate-400 uppercase tracking-widest">Active Clients</CardTitle>
                    </CardHeader>
                    <CardContent className="p-8 pt-0">
                        <div className="flex items-baseline gap-2">
                            <span className="text-5xl font-black text-slate-900 dark:text-white">{clientCount || 0}</span>
                            <span className="text-slate-400 font-bold">Groups</span>
                        </div>
                    </CardContent>
                </Card>

                <Card className="border-slate-200 bg-white shadow-xl shadow-slate-200/40 rounded-[2.5rem] overflow-hidden">
                    <CardHeader className="p-8 pb-4">
                        <Clock className="w-6 h-6 text-amber-500 mb-2" />
                        <CardTitle className="text-sm font-black text-slate-400 uppercase tracking-widest">Pending Approvals</CardTitle>
                    </CardHeader>
                    <CardContent className="p-8 pt-0">
                        <div className="flex items-baseline gap-2">
                            <span className="text-5xl font-black text-slate-900 dark:text-white">{pendingCount || 0}</span>
                            <span className="text-slate-400 font-bold">Items</span>
                        </div>
                    </CardContent>
                </Card>

                <Card className="border-slate-200 bg-white shadow-xl shadow-slate-200/40 rounded-[2.5rem] overflow-hidden">
                    <CardHeader className="p-8 pb-4">
                        <BarChart3 className="w-6 h-6 text-emerald-500 mb-2" />
                        <CardTitle className="text-sm font-black text-slate-400 uppercase tracking-widest">Monthly Generations</CardTitle>
                    </CardHeader>
                    <CardContent className="p-8 pt-0">
                        <div className="flex items-baseline gap-2">
                            <span className="text-5xl font-black text-slate-900 dark:text-white">0</span>
                            <span className="text-slate-400 font-bold">API Calls</span>
                        </div>
                    </CardContent>
                </Card>
            </div>

            <div className="mt-12">
                <Link href="/dashboard/agency/clients">
                    <button className="group flex items-center justify-between w-full p-8 bg-black text-white rounded-[2rem] hover:bg-slate-800 transition-all shadow-2xl shadow-slate-900/10 active:scale-[0.99]">
                        <div className="text-left">
                            <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">Quick Action</p>
                            <h2 className="text-2xl font-black">Go to Client Management Center</h2>
                        </div>
                        <ArrowUpRight className="w-8 h-8 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                    </button>
                </Link>
            </div>
        </div>
    )
}
