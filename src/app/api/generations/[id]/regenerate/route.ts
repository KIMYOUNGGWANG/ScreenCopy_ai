import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import { getAIClient } from '@/lib/ai/client'

export async function POST(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const supabase = await createClient()
    const { id } = await params

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    try {
        // 1. Fetch original generation
        const { data: gen, error: genError } = await supabase
            .from('generations')
            .select('*, clients!inner(brand_guidelines, workspaces!inner(owner_id))')
            .eq('id', id)
            .eq('clients.workspaces.owner_id', user.id)
            .single()

        if (genError || !gen) {
            return NextResponse.json({ error: 'Generation not found' }, { status: 404 })
        }

        // 2. Fetch image from URL (Storage)
        const response = await fetch(gen.image_url)
        const blob = await response.blob()
        const file = new File([blob], 'image.png', { type: blob.type })

        // 3. Re-generate Copy
        const aiClient = getAIClient()
        const result = await aiClient.generateCopy({
            file,
            context: {
                appName: gen.input_context?.appName || 'App',
                category: 'other',
                targetAudience: '',
                tone: 'professional',
                description: '',
                keywords: '',
                language: 'Korean',
                platform: 'app_store',
                guidelines: gen.clients.brand_guidelines
            }
        })

        // 4. Update Record
        const { data: updatedGen, error: updateError } = await supabase
            .from('generations')
            .update({
                output_copy: result.generatedCopy,
                approval_status: 'pending',
                updated_at: new Date().toISOString()
            })
            .eq('id', id)
            .select()
            .single()

        if (updateError) throw updateError

        return NextResponse.json(updatedGen)

    } catch (error) {
        console.error('Regenerate error:', error)
        return NextResponse.json({ error: (error as Error).message }, { status: 500 })
    }
}
