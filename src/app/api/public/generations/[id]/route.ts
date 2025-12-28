import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'

export async function PATCH(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params
    const { approval_status, client_feedback, share_token } = await request.json()

    if (!share_token) {
        return NextResponse.json({ error: 'Share token is required' }, { status: 401 })
    }

    // Use service role to bypass auth, but manually verify share_token
    const supabase = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY! // Ensure this is in .env
    )

    // 1. Verify existence and token
    const { data: gen, error: genError } = await supabase
        .from('generations')
        .select('batch_id')
        .eq('id', id)
        .single()

    if (genError || !gen) {
        return NextResponse.json({ error: 'Generation not found' }, { status: 404 })
    }

    const { data: batch, error: batchError } = await supabase
        .from('batches')
        .select('id')
        .eq('id', gen.batch_id)
        .eq('share_token', share_token)
        .single()

    if (batchError || !batch) {
        return NextResponse.json({ error: 'Invalid share token' }, { status: 401 })
    }

    // 2. Update status
    const { data: updatedGen, error: updateError } = await supabase
        .from('generations')
        .update({ approval_status, client_feedback })
        .eq('id', id)
        .select()
        .single()

    if (updateError) {
        return NextResponse.json({ error: updateError.message }, { status: 500 })
    }

    // 3. If approved, mark siblings as rejected to clear pending count
    if (approval_status === 'approved') {
        await supabase
            .from('generations')
            .update({ approval_status: 'rejected' })
            .eq('batch_id', gen.batch_id)
            .neq('id', id)
            .eq('approval_status', 'pending')
    }

    return NextResponse.json(updatedGen)
}
