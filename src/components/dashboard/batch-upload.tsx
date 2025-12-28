
'use client'

import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { Button } from "@/components/ui/button"
import { Upload, X, FileImage, Loader2, CheckCircle2 } from "lucide-react"
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'

interface BatchUploadProps {
    clientId: string
}

export function BatchUpload({ clientId }: BatchUploadProps) {
    const [files, setFiles] = useState<File[]>([])
    const [isUploading, setIsUploading] = useState(false)
    const [progress, setProgress] = useState<{ current: number; total: number } | null>(null)
    const router = useRouter()

    const onDrop = useCallback((acceptedFiles: File[]) => {
        setFiles(prev => [...prev, ...acceptedFiles])
    }, [])

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: { 'image/*': [] },
        maxFiles: 50
    })

    const removeFile = (index: number) => {
        setFiles(prev => prev.filter((_, i) => i !== index))
    }

    const handleUpload = async () => {
        if (files.length === 0) return

        setIsUploading(true)
        setProgress({ current: 0, total: files.length })

        const formData = new FormData()
        formData.append('clientId', clientId)
        files.forEach(file => formData.append('files', file))

        try {
            const res = await fetch('/api/batch', {
                method: 'POST',
                body: formData
            })

            if (!res.ok) {
                const error = await res.json()
                throw new Error(error.error || 'Failed to process batch')
            }

            const data = await res.json()
            toast.success(`Batch ${data.batchId} created successfully!`)
            setFiles([])
            router.refresh()
        } catch (error) {
            toast.error((error as Error).message)
        } finally {
            setIsUploading(false)
            setProgress(null)
        }
    }

    return (
        <div className="space-y-6">
            <div
                {...getRootProps()}
                className={cn(
                    "border-4 border-dashed rounded-[2.5rem] p-16 text-center cursor-pointer transition-all duration-500 relative overflow-hidden group mb-8",
                    isDragActive
                        ? "border-blue-500 bg-blue-50 shadow-2xl shadow-blue-500/10"
                        : "border-slate-100 bg-white hover:border-blue-200 hover:bg-slate-50 shadow-xl shadow-slate-200/50"
                )}
            >
                <input {...getInputProps()} />
                <div className="relative z-10">
                    <div className="bg-slate-50 w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-8 border border-slate-100 group-hover:scale-110 group-hover:bg-blue-50 group-hover:border-blue-100 transition-all duration-500 shadow-sm">
                        <Upload className={cn("w-8 h-8 transition-colors", isDragActive ? "text-blue-500 animate-bounce" : "text-slate-400 group-hover:text-blue-500")} />
                    </div>
                    <h3 className="text-2xl font-black text-slate-900 mb-3 tracking-tight">작업할 스크린샷 업로드</h3>
                    <p className="text-slate-400 max-w-xs mx-auto font-medium text-lg leading-relaxed">
                        최대 50개의 스크린샷을 드래그하여 놓거나 클릭하여 선택하세요.
                    </p>
                </div>
            </div>

            {files.length > 0 && (
                <div className="bg-white rounded-[2.5rem] p-10 border border-slate-100 shadow-2xl shadow-slate-200/50 animate-in fade-in slide-in-from-bottom-6 duration-700">
                    <div className="flex justify-between items-center mb-10">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center">
                                <FileImage className="w-5 h-5 text-blue-500" />
                            </div>
                            <div>
                                <h4 className="font-black text-slate-900 tracking-tight">업로드 대기 중</h4>
                                <p className="text-sm text-slate-400 font-bold">{files.length}개의 파일 선택됨</p>
                            </div>
                        </div>
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setFiles([])}
                            disabled={isUploading}
                            className="text-slate-400 hover:text-rose-500 hover:bg-rose-50 font-bold rounded-xl h-12 px-6"
                        >
                            <X className="w-4 h-4 mr-2" />
                            전체 삭제
                        </Button>
                    </div>

                    <div className="grid grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-4 mb-12 max-h-[400px] overflow-y-auto pr-4 custom-scrollbar">
                        {files.map((file, i) => (
                            <div key={i} className="relative group aspect-[3/4] rounded-2xl overflow-hidden border-2 border-slate-50 bg-slate-50 shadow-sm transition-all hover:scale-105 active:scale-95">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                    src={URL.createObjectURL(file)}
                                    alt="preview"
                                    className="w-full h-full object-cover"
                                />
                                <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity" />
                                <button
                                    onClick={(e) => { e.stopPropagation(); removeFile(i); }}
                                    className="absolute top-2 right-2 z-20 bg-white/90 text-rose-500 rounded-lg p-1.5 opacity-0 group-hover:opacity-100 transition-all hover:bg-rose-500 hover:text-white shadow-lg"
                                    disabled={isUploading}
                                >
                                    <X className="w-3.5 h-3.5" />
                                </button>
                            </div>
                        ))}
                    </div>

                    <Button
                        className={cn(
                            "w-full gap-4 h-18 rounded-2xl text-xl font-black transition-all duration-300 shadow-2xl active:scale-[0.98]",
                            isUploading
                                ? "bg-slate-100 text-slate-400 cursor-not-allowed shadow-none"
                                : "bg-black text-white hover:bg-slate-800 shadow-slate-900/10"
                        )}
                        onClick={handleUpload}
                        disabled={isUploading}
                    >
                        {isUploading ? (
                            <>
                                <Loader2 className="w-6 h-6 animate-spin" />
                                작업 생성 중 ({progress?.current}/{progress?.total})
                            </>
                        ) : (
                            <>
                                <CheckCircle2 className="w-6 h-6" />
                                캡션 자동 생성 시작하기
                            </>
                        )}
                    </Button>
                </div>
            )}
        </div>
    )
}
