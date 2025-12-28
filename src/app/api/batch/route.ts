
import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import { getAIClient } from '@/lib/ai/client'

export async function POST(request: Request) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    try {
        const formData = await request.formData()
        const clientId = formData.get('clientId') as string
        const files = formData.getAll('files') as File[]

        if (!clientId || files.length === 0) {
            return NextResponse.json({ error: 'Client ID and files are required' }, { status: 400 })
        }

        // 1. Fetch Client and Guidelines (with workspace ownership check)
        const { data: client, error: clientError } = await supabase
            .from('clients')
            .select(`
                *,
                workspaces!inner(owner_id)
            `)
            .eq('id', clientId)
            .eq('workspaces.owner_id', user.id)
            .single()

        if (clientError || !client) {
            return NextResponse.json({ error: 'Client not found or unauthorized' }, { status: 404 })
        }

        // 2. Check Credits
        const { data: profile } = await supabase
            .from('profiles')
            .select('credits')
            .eq('id', user.id)
            .single()

        if (!profile || profile.credits < files.length) {
            return NextResponse.json({
                error: `Insufficient credits. You need ${files.length} credits, but have ${profile?.credits || 0}.`
            }, { status: 403 })
        }

        // 3. Create Batch
        const { data: batch, error: batchError } = await supabase
            .from('batches')
            .insert({
                client_id: clientId,
                name: `Batch - ${new Date().toLocaleDateString()}`,
                status: 'processing'
            })
            .select()
            .single()

        if (batchError) throw batchError

        // 4. Process Files (Sequential to avoid rate limits and better credit management)
        const aiClient = getAIClient()
        const results = []

        for (const file of files) {
            try {
                // Upload to Storage
                const fileExt = file.name.split('.').pop()
                const fileName = `${user.id}/batch/${batch.id}/${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`

                const { error: uploadError } = await supabase.storage
                    .from('screenshots')
                    .upload(fileName, file)

                if (uploadError) throw uploadError

                const { data: { publicUrl } } = supabase.storage
                    .from('screenshots')
                    .getPublicUrl(fileName)

                // Image Analysis (Fast)
                const analysis = await aiClient.analyzeImage(file)

                // Generate Copy (With guidelines)
                const result = await aiClient.generateCopy({
                    file,
                    context: {
                        appName: analysis.appName || client.name,
                        category: analysis.category || 'other',
                        targetAudience: analysis.targetAudience, // We transitioned to a single text field
                        tone: analysis.tone,
                        description: analysis.description,
                        keywords: analysis.keywords,
                        language: 'Korean',
                        platform: 'app_store',
                        guidelines: client.brand_guidelines // Using the new text field
                    }
                })

                // Save Generation
                await supabase.from('generations').insert({
                    user_id: user.id,
                    client_id: clientId,
                    batch_id: batch.id,
                    image_url: publicUrl,
                    input_context: {
                        appName: analysis.appName,
                        clientGuidelines: client.brand_guidelines
                    },
                    output_copy: result.generatedCopy,
                    approval_status: 'pending'
                })

                // Deduct Credit
                const { data: profileData } = await supabase
                    .from('profiles')
                    .select('credits')
                    .eq('id', user.id)
                    .single()

                if (profileData && profileData.credits > 0) {
                    await supabase
                        .from('profiles')
                        .update({ credits: profileData.credits - 1 })
                        .eq('id', user.id)
                }

                results.push({ success: true, fileName: file.name })
            } catch (err) {
                console.error(`Failed to process ${file.name}:`, err)
                results.push({ success: false, fileName: file.name, error: (err as Error).message })
            }
        }

        // 5. Update Batch Status
        await supabase
            .from('batches')
            .update({ status: 'completed' })
            .eq('id', batch.id)

        return NextResponse.json({ batchId: batch.id, results })

    } catch (error) {
        console.error('Batch processing error:', error)
        return NextResponse.json({ error: (error as Error).message }, { status: 500 })
    }
}
