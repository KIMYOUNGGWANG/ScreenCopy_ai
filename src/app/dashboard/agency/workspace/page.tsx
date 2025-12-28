
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Building2, Shield, Users } from "lucide-react"

export default async function WorkspacePage() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        redirect('/login')
    }

    const { data: workspace } = await supabase
        .from('workspaces')
        .select('*')
        .eq('owner_id', user.id)
        .single()

    return (
        <div className="max-w-7xl mx-auto p-12">
            <div className="mb-12">
                <h1 className="text-5xl font-black text-slate-900 tracking-tight mb-3">
                    Workspace Settings
                </h1>
                <p className="text-slate-500 text-lg font-medium">
                    Manage your agency&apos;s core information and team members.
                </p>
            </div>

            <div className="grid gap-8">
                <Card className="border-slate-200 bg-white shadow-xl shadow-slate-200/40 rounded-[2.5rem] overflow-hidden">
                    <CardHeader className="p-10 pb-0">
                        <div className="flex items-center gap-4 mb-2">
                            <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center border border-blue-100">
                                <Building2 className="w-6 h-6 text-blue-600" />
                            </div>
                            <div>
                                <CardTitle className="text-2xl font-black text-slate-900">Agency Information</CardTitle>
                                <CardDescription className="text-slate-500 font-bold">Update your agency name and profile details.</CardDescription>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="p-10">
                        <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100 flex items-center justify-between">
                            <div>
                                <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">Workspace Name</p>
                                <p className="text-xl font-black text-slate-900">{workspace?.name || 'My Agency'}</p>
                            </div>
                            <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-[10px] font-black uppercase tracking-widest">
                                Global Master
                            </span>
                        </div>
                    </CardContent>
                </Card>

                <div className="grid md:grid-cols-2 gap-8">
                    <Card className="border-slate-200 bg-white shadow-xl shadow-slate-200/40 rounded-[2.5rem] overflow-hidden opacity-50 cursor-not-allowed">
                        <CardHeader className="p-10">
                            <Users className="w-8 h-8 text-slate-400 mb-4" />
                            <CardTitle className="text-xl font-black text-slate-900">Team Members</CardTitle>
                            <CardDescription className="font-bold">Invite team members and assign roles. (Coming Soon)</CardDescription>
                        </CardHeader>
                    </Card>
                    <Card className="border-slate-200 bg-white shadow-xl shadow-slate-200/40 rounded-[2.5rem] overflow-hidden opacity-50 cursor-not-allowed">
                        <CardHeader className="p-10">
                            <Shield className="w-8 h-8 text-slate-400 mb-4" />
                            <CardTitle className="text-xl font-black text-slate-900">Security & Auth</CardTitle>
                            <CardDescription className="font-bold">Manage 2FA and security settings. (Coming Soon)</CardDescription>
                        </CardHeader>
                    </Card>
                </div>
            </div>
        </div>
    )
}
