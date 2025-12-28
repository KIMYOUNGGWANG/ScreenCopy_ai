
import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import { BatchReviewTable } from "@/components/dashboard/batch-review-table"

export default async function BatchReviewPage({
    params
}: {
    params: Promise<{ id: string; batchId: string }>
}) {
    const supabase = await createClient()
    const { batchId } = await params

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
        redirect('/login')
    }

    // Fetch Batch (with workspace ownership check)
    const { data: batch } = await supabase
        .from('batches')
        .select(`
            *,
            clients!inner (
                *,
                workspaces!inner(owner_id)
            )
        `)
        .eq('id', batchId)
        .eq('clients.workspaces.owner_id', user.id)
        .single()

    if (!batch) {
        notFound()
    }

    // Fetch Generations
    const { data: generations } = await supabase
        .from('generations')
        .select('*')
        .eq('batch_id', batchId)
        .order('created_at', { ascending: true })

    return (
        <div className="max-w-7xl mx-auto p-4 md:p-8">
            <BatchReviewTable
                batch={batch}
                generations={generations || []}
            />
        </div>
    )
}
