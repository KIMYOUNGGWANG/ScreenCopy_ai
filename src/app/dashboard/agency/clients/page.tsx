
import { ClientManager } from "@/components/dashboard/client-manager"
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export default async function AgencyClientsPage() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        redirect('/login')
    }

    return (
        <div className="max-w-7xl mx-auto p-12">
            <div className="mb-12">
                <h1 className="text-5xl font-black text-slate-900 dark:text-white tracking-tight mb-3">
                    Client Management
                </h1>
                <p className="text-slate-500 text-lg font-medium">
                    Manage all advertising clients currently under agency management.
                </p>
            </div>

            <ClientManager />
        </div>
    )
}
