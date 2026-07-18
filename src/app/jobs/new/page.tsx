"use client"

import { useState, useRef } from "react"
import { useRouter } from "next/navigation"
import { parseJobDescription } from "@/app/actions/jd"
import { UploadCloud, FileText, File, X, ArrowRight, ArrowLeft } from "lucide-react"
import Link from "next/link"

export default function NewJobPage() {
  const router = useRouter()
  const [file, setFile] = useState<File | null>(null)
  const [text, setText] = useState("")
  const [mode, setMode] = useState<"file" | "text">("file")
  const [isDragging, setIsDragging] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const droppedFile = e.dataTransfer.files[0]
      validateAndSetFile(droppedFile)
    }
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      validateAndSetFile(e.target.files[0])
    }
  }

  const validateAndSetFile = (selectedFile: File) => {
    setError("")
    const validTypes = [
      "application/pdf", 
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ]
    if (validTypes.includes(selectedFile.type) || selectedFile.name.endsWith(".pdf") || selectedFile.name.endsWith(".docx")) {
      setFile(selectedFile)
    } else {
      setError("Please upload a valid PDF or DOCX file.")
    }
  }

  const handleSubmit = async () => {
    if (mode === "file" && !file) {
      setError("Please upload a file.")
      return
    }
    if (mode === "text" && text.trim().length < 50) {
      setError("Please paste the full job description (at least 50 characters).")
      return
    }

    setLoading(true)
    setError("")
    
    const formData = new FormData()
    if (mode === "file" && file) {
      formData.append("file", file)
    } else if (mode === "text") {
      formData.append("text", text)
    }

    const result = await parseJobDescription(formData)
    
    if (result.error) {
      setError(result.error)
      setLoading(false)
    } else if (result.success && result.id) {
      router.push(`/dashboard/jobs/${result.id}`)
    }
  }

  return (
    <div className="min-h-screen bg-[#FAFAFA] flex flex-col items-center justify-center p-6 sm:p-12 font-sans animate-fade-in">
      
      <div className="absolute top-8 left-8">
        <Link href="/dashboard" className="flex items-center gap-2 text-[14px] font-medium text-[#64748B] hover:text-[#111827] transition-colors">
          <ArrowLeft className="w-4 h-4" />
          Dashboard
        </Link>
      </div>

      <div className="w-full max-w-[720px] relative z-10">
        
        <div className="text-center mb-10">
          <h1 className="text-[32px] font-bold text-[#111827] tracking-tight mb-3" style={{ fontFamily: 'var(--font-heading)' }}>Job Description</h1>
          <p className="text-[15px] text-[#64748B] max-w-lg mx-auto leading-relaxed">
            Upload or paste the job description. Our AI will parse the requirements to build your tailored resume.
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-[#E2E8F0] p-8 sm:p-10">
          
          <div className="flex bg-[#F1F5F9] rounded-lg p-1 mb-8 w-full max-w-[360px] mx-auto">
            <button 
              onClick={() => setMode("file")}
              className={`flex-1 flex items-center justify-center gap-2 py-2 text-[13px] font-medium rounded-md transition-all ${mode === "file" ? "bg-white text-[#111827] shadow-sm" : "text-[#64748B] hover:text-[#111827]"}`}
            >
              <UploadCloud className="w-4 h-4" />
              Upload Document
            </button>
            <button 
              onClick={() => setMode("text")}
              className={`flex-1 flex items-center justify-center gap-2 py-2 text-[13px] font-medium rounded-md transition-all ${mode === "text" ? "bg-white text-[#111827] shadow-sm" : "text-[#64748B] hover:text-[#111827]"}`}
            >
              <FileText className="w-4 h-4" />
              Paste Text
            </button>
          </div>

          {error && (
            <div className="mb-6 p-4 rounded-xl text-[13px] font-medium bg-[#FEE2E2] text-[#DC2626] border border-[#FECACA] flex items-center gap-3">
              <div className="w-1.5 h-1.5 rounded-full bg-[#DC2626]" />
              {error}
            </div>
          )}

          {mode === "file" ? (
            <div 
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => !file && fileInputRef.current?.click()}
              className={`relative border border-dashed rounded-xl p-10 transition-all flex flex-col items-center justify-center min-h-[260px]
                ${file ? "border-[#2563EB] bg-[#EFF6FF]" : 
                  isDragging ? "border-[#2563EB] bg-[#EFF6FF]" : 
                  "border-[#CBD5E1] bg-[#FAFAFA] hover:bg-[#F1F5F9] hover:border-[#94A3B8] cursor-pointer"}`}
            >
              <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                onChange={handleFileSelect}
              />

              {file ? (
                <div className="flex flex-col items-center text-center">
                  <div className="w-12 h-12 bg-white shadow-sm text-[#2563EB] rounded-lg flex items-center justify-center mb-4 border border-[#E2E8F0]">
                    <File className="w-5 h-5" />
                  </div>
                  <p className="text-[15px] font-semibold text-[#111827] mb-1">{file.name}</p>
                  <p className="text-[13px] text-[#64748B] mb-6">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                  
                  <button 
                    onClick={(e) => { e.stopPropagation(); setFile(null) }}
                    className="flex items-center gap-2 text-[13px] text-[#64748B] hover:text-[#F43F5E] font-medium transition-colors"
                  >
                    <X className="w-4 h-4" /> Remove file
                  </button>
                </div>
              ) : (
                <div className="flex flex-col items-center text-center">
                  <div className={`w-12 h-12 rounded-lg flex items-center justify-center mb-4 transition-colors ${isDragging ? "bg-white text-[#2563EB] shadow-sm border border-[#E2E8F0]" : "bg-white text-[#94A3B8] shadow-sm border border-[#E2E8F0]"}`}>
                    <UploadCloud className="w-5 h-5" />
                  </div>
                  <p className="text-[14px] font-medium text-[#111827] mb-1">
                    <span className="text-[#2563EB]">Click to upload</span> or drag and drop
                  </p>
                  <p className="text-[13px] text-[#64748B]">
                    PDF or DOCX (Max 5MB)
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="min-h-[260px] flex flex-col">
              <textarea 
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Paste the full job description here..."
                className="flex-1 w-full h-[260px] p-5 input-premium resize-none text-[14px] leading-relaxed"
              />
            </div>
          )}

          <div className="mt-8 flex justify-end">
            <button
              onClick={handleSubmit}
              disabled={loading || (mode === "file" ? !file : !text.trim())}
              className="btn-premium px-8 h-12 rounded-xl text-[14px] gap-3"
            >
              {loading ? (
                <>
                  <svg className="auth-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" opacity="0.2" />
                    <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                  </svg>
                  <span>Parsing...</span>
                </>
              ) : (
                <>
                  <span>Extract Requirements</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>

        </div>
      </div>
    </div>
  )
}
