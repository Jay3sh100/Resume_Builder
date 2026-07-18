"use client"

import { useState } from "react"
import { extractJDAction, parsePdfAction, saveJDAction } from "@/app/actions/job-description"
import { Loader2, UploadCloud, FileText, CheckCircle2, AlertCircle } from "lucide-react"
import { useRouter } from "next/navigation"

export function JDIntelligenceUI() {
  const [rawText, setRawText] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [extractedData, setExtractedData] = useState<any>(null)
  const router = useRouter()
  
  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    
    setLoading(true)
    setError("")
    
    try {
      if (file.type === "application/pdf" || file.name.endsWith(".pdf")) {
        const formData = new FormData()
        formData.append("file", file)
        const res = await parsePdfAction(formData)
        if (res.error) throw new Error(res.error)
        setRawText(res.text || "")
      } else {
        // Fallback for text files
        const text = await file.text()
        setRawText(text)
      }
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleExtract() {
    if (!rawText.trim()) return
    setLoading(true)
    setError("")
    try {
      const res = await extractJDAction(rawText)
      if (res.error) throw new Error(res.error)
      setExtractedData(res.extracted)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleSave() {
    setLoading(true)
    try {
      const res = await saveJDAction(extractedData, rawText)
      if (res.error) throw new Error(res.error)
      // Redirect to ATS Analysis Report using the generated JD ID
      if (res.jd && res.jd.id) {
        router.push(`/dashboard/ats/${res.jd.id}`)
      } else {
        alert("Job Description Saved Successfully!")
        setExtractedData(null)
        setRawText("")
      }
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  if (extractedData) {
    return (
      <div className="max-w-4xl mx-auto p-6 bg-white rounded-2xl shadow-sm border border-[#E2E8F0]">
        <div className="mb-6 flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-[#0F172A] tracking-tight" style={{ fontFamily: "var(--font-heading)" }}>Review Extraction</h2>
            <p className="text-sm text-[#64748B]">Verify and edit the extracted job parameters before saving.</p>
          </div>
          <button 
            onClick={handleSave} 
            disabled={loading}
            className="btn-premium px-6 py-2 flex items-center gap-2"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
            Save Job Profile
          </button>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 text-red-600 rounded-lg flex items-center gap-2 text-sm">
            <AlertCircle className="w-4 h-4" />
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[#475569] mb-1">Job Title</label>
              <input 
                type="text" 
                value={extractedData.title || ""} 
                onChange={(e) => setExtractedData({...extractedData, title: e.target.value})}
                className="w-full border border-[#E2E8F0] rounded-lg p-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#475569] mb-1">Company</label>
              <input 
                type="text" 
                value={extractedData.company || ""} 
                onChange={(e) => setExtractedData({...extractedData, company: e.target.value})}
                className="w-full border border-[#E2E8F0] rounded-lg p-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#475569] mb-1">Required Experience</label>
              <input 
                type="text" 
                value={extractedData.requiredExperience || ""} 
                onChange={(e) => setExtractedData({...extractedData, requiredExperience: e.target.value})}
                className="w-full border border-[#E2E8F0] rounded-lg p-2 text-sm"
              />
            </div>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[#475569] mb-1">Extracted Skills (comma separated)</label>
              <textarea 
                value={(extractedData.extractedSkills || []).join(", ")} 
                onChange={(e) => setExtractedData({...extractedData, extractedSkills: e.target.value.split(",").map(s=>s.trim())})}
                className="w-full border border-[#E2E8F0] rounded-lg p-2 text-sm h-24"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#475569] mb-1">Technologies (comma separated)</label>
              <textarea 
                value={(extractedData.extractedTechnologies || []).join(", ")} 
                onChange={(e) => setExtractedData({...extractedData, extractedTechnologies: e.target.value.split(",").map(s=>s.trim())})}
                className="w-full border border-[#E2E8F0] rounded-lg p-2 text-sm h-24"
              />
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto p-6 bg-white rounded-2xl shadow-sm border border-[#E2E8F0]">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold text-[#0F172A] tracking-tight mb-3" style={{ fontFamily: "var(--font-heading)" }}>Job Description Engine</h1>
        <p className="text-[#64748B]">Paste your target job description or upload a PDF to extract structured ATS metrics.</p>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 text-red-600 rounded-lg flex items-center gap-2 text-sm">
          <AlertCircle className="w-4 h-4" />
          {error}
        </div>
      )}

      <div className="mb-6">
        <div className="border-2 border-dashed border-[#E2E8F0] rounded-xl p-8 text-center bg-[#FAFAFA] relative group mb-6 transition-colors hover:border-[#2563EB]">
          <input 
            type="file" 
            accept=".pdf,.txt" 
            onChange={handleFileUpload}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
          />
          <div className="w-12 h-12 bg-white shadow-sm border border-[#E2E8F0] rounded-xl flex items-center justify-center mx-auto mb-4 text-[#94A3B8] group-hover:text-[#2563EB] transition-colors">
            {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : <UploadCloud className="w-6 h-6" />}
          </div>
          <div className="text-sm font-medium text-[#111827] mb-1">Upload JD PDF</div>
          <div className="text-xs text-[#64748B]">or drag and drop</div>
        </div>

        <div className="relative flex items-center py-5">
            <div className="flex-grow border-t border-[#E2E8F0]"></div>
            <span className="flex-shrink-0 mx-4 text-[#94A3B8] text-sm">OR PASTE TEXT</span>
            <div className="flex-grow border-t border-[#E2E8F0]"></div>
        </div>

        <textarea 
          className="w-full h-64 p-4 border border-[#E2E8F0] rounded-xl text-sm focus:ring-2 focus:ring-[#2563EB] focus:outline-none transition-shadow"
          placeholder="Paste job description here..."
          value={rawText}
          onChange={(e) => setRawText(e.target.value)}
        />
      </div>

      <button 
        onClick={handleExtract}
        disabled={loading || !rawText.trim()}
        className="w-full btn-premium py-3 text-sm font-medium flex items-center justify-center gap-2 disabled:opacity-50"
      >
        {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <FileText className="w-5 h-5" />}
        {loading ? "Analyzing Description..." : "Extract Intelligence"}
      </button>
    </div>
  )
}
