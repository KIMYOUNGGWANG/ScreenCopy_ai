
import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const supabase = await createClient()
    const { id } = await params

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Fetch only approved generations for this batch
    const { data: generations, error } = await supabase
        .from('generations')
        .select('*, clients(name)')
        .eq('batch_id', id)
        .eq('approval_status', 'approved')

    if (error || !generations) {
        return NextResponse.json({ error: error?.message || 'No approved items found' }, { status: 404 })
    }

    // Generate CSV content
    const headers = ['Client', 'Headline/Hook', 'Subtext/Body', 'Image URL', 'Status']
    const rows = generations.map(gen => {
        const copy = gen.output_copy
        const headline = Array.isArray(copy) ? copy[0]?.headline : copy?.headline || copy?.weekly_batch?.[0]?.hook || ''
        const subtext = Array.isArray(copy) ? copy[0]?.subtext : copy?.subtext || copy?.weekly_batch?.[0]?.key_message || ''

        return [
            gen.clients?.name || 'Unknown',
            `"${headline.replace(/"/g, '""')}"`,
            `"${subtext.replace(/"/g, '""')}"`,
            gen.image_url,
            gen.approval_status
        ].join(',')
    })

    const csvContent = [headers.join(','), ...rows].join('\n')

    return new Response(csvContent, {
        headers: {
            'Content-Type': 'text/csv',
            'Content-Disposition': `attachment; filename="batch_export_${id}.csv"`
        }
    })
}
