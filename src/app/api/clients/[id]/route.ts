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

    const { data, error } = await supabase
        .from('clients')
        .select(`
            *,
            workspaces!inner(owner_id)
        `)
        .eq('id', id)
        .eq('workspaces.owner_id', user.id)
        .single()

    if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(data)
}

export async function PATCH(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const supabase = await createClient()
    const { id } = await params

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { name, brand_guidelines, status } = body

    const { data, error } = await supabase
        .from('clients')
        .update({ name, brand_guidelines, status, updated_at: new Date().toISOString() })
        .eq('id', id)
        .in('workspace_id', (
            await supabase
                .from('workspaces')
                .select('id')
                .eq('owner_id', user.id)
        ).data?.map(w => w.id) || [])
        .select()
        .single()

    if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(data)
}

export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const supabase = await createClient()
    const { id } = await params

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { error } = await supabase
        .from('clients')
        .delete()
        .eq('id', id)
        .in('workspace_id', (
            await supabase
                .from('workspaces')
                .select('id')
                .eq('owner_id', user.id)
        ).data?.map(w => w.id) || [])

    if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true })
}
