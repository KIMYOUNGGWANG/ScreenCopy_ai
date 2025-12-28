
import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET() {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Fetch clients that belong to workspaces owned by the user
    // Also fetch the count of pending generations for each client
    const { data, error } = await supabase
        .from('clients')
        .select(`
            *,
            workspaces!inner(owner_id),
            generations(id)
        `)
        .eq('workspaces.owner_id', user.id)
        .eq('generations.approval_status', 'pending')
        .order('updated_at', { ascending: false })

    if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // Process data to include pending_count
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const processedData = data.map((client: any) => ({
        ...client,
        pending_count: client.generations?.length || 0
    }))

    return NextResponse.json(processedData)
}

export async function POST(request: Request) {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { name, brand_guidelines } = body

    if (!name) {
        return NextResponse.json({ error: 'Name is required' }, { status: 400 })
    }

    // Get the user's first workspace (default)
    const { data: workspaces } = await supabase
        .from('workspaces')
        .select('id')
        .eq('owner_id', user.id)
        .limit(1)

    if (!workspaces || workspaces.length === 0) {
        return NextResponse.json({ error: 'No workspace found. Please refresh the dashboard.' }, { status: 400 })
    }

    const { data, error } = await supabase
        .from('clients')
        .insert([
            {
                name,
                brand_guidelines: brand_guidelines || '',
                workspace_id: workspaces[0].id,
                status: 'active'
            }
        ])
        .select()
        .single()

    if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(data)
}
