
import { createClient } from '@supabase/supabase-js'
import { notFound } from 'next/navigation'
import { BatchClientView } from "@/components/share/batch-client-view"

export default async function PublicSharePage({
    params
}: {
    params: { token: string }
}) {
    const { token } = await params

    // Use anon client for public view
    const supabase = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    )

    // Fetch Batch by share_token with branding info
    const { data: batch } = await supabase
        .from('batches')
        .select('*, clients(name, workspace:workspaces(name))')
        .eq('share_token', token)
        .single()

    if (!batch) {
        notFound()
    }

    // Fetch Generations in this batch
    const { data: generations } = await supabase
        .from('generations')
        .select('*')
        .eq('batch_id', batch.id)
        .order('created_at', { ascending: true })

    return (
        <div className="min-h-screen bg-slate-50/50">
            <BatchClientView
                batch={batch}
                generations={generations || []}
            />
        </div>
    )
}
