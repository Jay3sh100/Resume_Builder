"use client"

import { useState, useEffect } from "react"
import { uploadTemplateAction, getTemplatesAction, deleteTemplateAction } from "@/app/actions/template"
import { UploadCloud, Trash2, FileText, Loader2, Info } from "lucide-react"

export function TemplateSection() {
  const [templates, setTemplates] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState("")
  const [file, setFile] = useState<File | null>(null)

  useEffect(() => {
    fetchTemplates()
  }, [])

  async function fetchTemplates() {
    setLoading(true)
    const result = await getTemplatesAction()
    if (result.success) {
      setTemplates(result.templates)
    }
    setLoading(false)
  }

  async function handleUpload() {
    if (!file) return
    setUploading(true)
    setUploadError("")
    
    const formData = new FormData()
    formData.append("file", file)
    
    const result = await uploadTemplateAction(formData)
    if (result.success) {
      setTemplates([result.template, ...templates])
      setFile(null)
    } else {
      setUploadError(result.error || "Failed to upload")
    }
    setUploading(false)
  }

  async function handleDelete(id: string) {
    if (confirm("Are you sure you want to delete this template?")) {
      const result = await deleteTemplateAction(id)
      if (result.success) {
        setTemplates(templates.filter(t => t.id !== id))
      }
    }
  }

  if (loading) {
    return <div className="p-8 flex justify-center"><Loader2 className="w-6 h-6 animate-spin text-[#94A3B8]" /></div>
  }

  return (
    <div className="animate-fade-in">
      <div className="mb-8">
        <h2 className="text-[24px] font-semibold tracking-tight text-[#111827] mb-2" style={{ fontFamily: "var(--font-heading)" }}>Resume Templates</h2>
        <p className="text-[14px] text-[#64748B]">
          Upload a DOCX or PDF file to extract its formatting as a template. Your content will be generated using this layout.
        </p>
      </div>

      <div className="bg-[#FFFBEB] border border-[#FDE68A] rounded-xl p-4 mb-8 flex gap-3 items-start">
        <Info className="w-5 h-5 text-[#D97706] shrink-0 mt-0.5" />
        <div className="text-[13px] text-[#92400E]">
          <strong>Note on Parsing:</strong> The Template Engine attempts to extract fonts, margins, and spacing from standard files. Complex PDFs may use fallback default margins, as standard PDFs do not expose document-level styling easily.
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Upload Form */}
        <div className="border-2 border-dashed border-[#E2E8F0] rounded-xl p-8 text-center bg-[#FAFAFA] flex flex-col items-center justify-center relative group min-h-[240px]">
          <input 
            type="file" 
            accept=".pdf,.docx" 
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
          />
          <div className="w-12 h-12 bg-white shadow-sm border border-[#E2E8F0] rounded-xl flex items-center justify-center mx-auto mb-4 text-[#94A3B8] group-hover:text-[#2563EB] transition-colors">
            <UploadCloud className="w-6 h-6" />
          </div>
          
          {file ? (
            <div className="text-[14px] font-semibold text-[#111827]">{file.name}</div>
          ) : (
            <>
              <div className="text-[14px] font-medium text-[#111827] mb-1">Click to upload template</div>
              <div className="text-[13px] text-[#64748B]">DOCX or PDF</div>
            </>
          )}

          {uploadError && (
            <div className="mt-4 text-[13px] text-[#DC2626] font-medium">
              {uploadError}
            </div>
          )}

          {file && (
            <button 
              onClick={(e) => { e.stopPropagation(); handleUpload(); }}
              disabled={uploading}
              className="mt-6 btn-premium px-6 py-2 text-[13px] z-20 relative disabled:opacity-50 flex items-center gap-2"
            >
              {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
              {uploading ? "Extracting Formatting..." : "Upload & Extract"}
            </button>
          )}
        </div>

        {/* Existing Templates List */}
        <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2">
          {templates.length === 0 ? (
            <div className="h-full flex items-center justify-center text-[13px] text-[#94A3B8]">
              No templates saved yet.
            </div>
          ) : (
            templates.map(t => (
              <div key={t.id} className="p-4 border border-[#E2E8F0] rounded-xl bg-white shadow-sm group">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center gap-3">
                    <FileText className="w-5 h-5 text-[#2563EB]" />
                    <div>
                      <h4 className="text-[14px] font-semibold text-[#111827]">{t.name}</h4>
                      <div className="text-[12px] text-[#64748B]">Uploaded on {new Date(t.createdAt).toLocaleDateString()}</div>
                    </div>
                  </div>
                  <button 
                    onClick={() => handleDelete(t.id)}
                    className="p-1.5 text-[#94A3B8] hover:text-[#EF4444] hover:bg-red-50 rounded-md transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                
                <div className="bg-[#F8FAFC] rounded-lg p-3 text-[12px] text-[#475569] font-mono grid grid-cols-2 gap-2">
                  <div>
                    <div className="text-[#94A3B8] text-[10px] uppercase tracking-wider mb-0.5">Layout</div>
                    {t.pageLayout || "Standard"}
                  </div>
                  <div>
                    <div className="text-[#94A3B8] text-[10px] uppercase tracking-wider mb-0.5">Font</div>
                    {t.fonts?.body || "Default"}
                  </div>
                  <div>
                    <div className="text-[#94A3B8] text-[10px] uppercase tracking-wider mb-0.5">Margins</div>
                    {t.margins?.top ? "Custom" : "Standard"}
                  </div>
                  <div>
                    <div className="text-[#94A3B8] text-[10px] uppercase tracking-wider mb-0.5">Spacing</div>
                    {t.spacing?.line ? "Custom" : "Standard"}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
