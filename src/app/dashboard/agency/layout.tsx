import { AgencySidebar } from '@/components/dashboard/agency-sidebar'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export default async function AgencyLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        redirect('/login')
    }

    // Ensure at least one workspace exists
    const { data: workspaces } = await supabase
        .from('workspaces')
        .select('id')
        .eq('owner_id', user.id)
        .limit(1)

    if (!workspaces || workspaces.length === 0) {
        // Create default workspace
        await supabase
            .from('workspaces')
            .insert({
                name: 'My Agency',
                owner_id: user.id
            })
    }

    return (
        <div className="flex min-h-screen bg-white">
            <AgencySidebar />
            <main className="flex-1 overflow-y-auto">
                {children}
            </main>
        </div>
    );
}
