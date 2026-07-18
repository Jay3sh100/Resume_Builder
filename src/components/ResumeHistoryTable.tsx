"use client"

import { useState } from "react"
import Link from "next/link"
import { Eye, Download, Trash2, CopyPlus, FileText, File as FilePdf, Loader2, ChevronRight, Search } from "lucide-react"
import { deleteResumeAction } from "@/app/actions/history"
import { getDownloadUrl } from "@/app/actions/download"
import { useRouter } from "next/navigation"

export function ResumeHistoryTable({ resumes }: { resumes: any[] }) {
  const router = useRouter()
  const [isDeleting, setIsDeleting] = useState<string | null>(null)
  const [isDownloading, setIsDownloading] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState("")

  const handleDownload = async (id: string, type: 'pdf' | 'docx') => {
    setIsDownloading(id)
    const res = await getDownloadUrl(id, type)
    if (res.error || !res.signedUrl) {
      alert(res.error || "Failed to generate secure download link.")
      setIsDownloading(null)
      return
    }
    window.open(res.signedUrl, "_blank")
    setIsDownloading(null)
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this resume? This cannot be undone.")) return
    setIsDeleting(id)
    const res = await deleteResumeAction(id)
    if (res.error) {
      alert(res.error)
      setIsDeleting(null)
    }
  }

  const filteredResumes = resumes.filter(r => 
    r.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    (r.job?.title || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
    (r.job?.company || "").toLowerCase().includes(searchTerm.toLowerCase())
  )

  if (resumes.length === 0) {
    return (
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-12 text-center">
        <div className="w-12 h-12 bg-[#F1F5F9] rounded-full flex items-center justify-center mx-auto mb-4 text-[#64748B]">
          <FileText className="w-5 h-5" />
        </div>
        <h3 className="text-[15px] font-semibold text-[#111827] mb-1">No Resumes Found</h3>
        <p className="text-[14px] text-[#64748B] mb-6 max-w-sm mx-auto">You haven't generated any tailored resumes yet. Start by parsing a job description.</p>
        <Link href="/jobs/new" className="btn-premium inline-flex">
          Create Resume
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Filters/Search */}
      <div className="flex items-center justify-between">
        <div className="relative w-[280px]">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#94A3B8]" />
          <input 
            type="text" 
            placeholder="Search resumes or roles..." 
            className="input-premium pl-9"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="text-[13px] text-[#64748B]">
          Showing {filteredResumes.length} result{filteredResumes.length !== 1 && 's'}
        </div>
      </div>

      {/* List Layout (Linear style) */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
        <div className="divide-y divide-[#F1F5F9]">
          {filteredResumes.length === 0 ? (
             <div className="p-8 text-center text-[14px] text-[#64748B]">No matches found for "{searchTerm}"</div>
          ) : (
            filteredResumes.map((resume) => (
              <div key={resume.id} className="p-4 flex items-center gap-4 hover:bg-[#FAFAFA] transition-colors group">
                
                {/* Score Badge */}
                <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-[#FAFAFA] border border-[#E2E8F0] flex flex-col items-center justify-center">
                  <span className={`text-[15px] font-bold font-mono tracking-tighter ${resume.atsScore >= 80 ? 'text-[#10B981]' : resume.atsScore >= 60 ? 'text-[#F59E0B]' : 'text-[#F43F5E]'}`}>
                    {resume.atsScore}
                  </span>
                </div>

                {/* Main Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <Link href={`/dashboard/resume/${resume.id}`} className="text-[14px] font-semibold text-[#111827] hover:text-[#2563EB] truncate transition-colors">
                      {resume.title}
                    </Link>
                    {resume.pdfUrl && <span className="bg-[#E2E8F0] text-[#475569] text-[10px] px-1.5 py-0.5 rounded font-mono uppercase tracking-wider">PDF</span>}
                    {resume.docxUrl && <span className="bg-[#E2E8F0] text-[#475569] text-[10px] px-1.5 py-0.5 rounded font-mono uppercase tracking-wider">DOCX</span>}
                  </div>
                  <div className="flex items-center gap-2 text-[13px] text-[#64748B] truncate">
                    <span className="font-medium">{resume.job?.title || "Unknown Role"}</span>
                    <span>•</span>
                    <span>{resume.job?.company || "Unknown Company"}</span>
                    <span>•</span>
                    <span>{new Date(resume.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                  </div>
                </div>

                {/* Actions (visible on hover) */}
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Link 
                    href={`/dashboard/resume/${resume.id}`}
                    className="p-2 text-[#94A3B8] hover:text-[#111827] hover:bg-[#F1F5F9] rounded-md transition-colors"
                    title="View & Edit"
                  >
                    <Eye className="w-4 h-4" />
                  </Link>
                  
                  {resume.pdfUrl ? (
                    <button 
                      onClick={() => handleDownload(resume.id, 'pdf')}
                      disabled={isDownloading === resume.id}
                      className="p-2 text-[#94A3B8] hover:text-[#2563EB] hover:bg-[#EFF6FF] rounded-md transition-colors disabled:opacity-50"
                      title="Download PDF"
                    >
                      {isDownloading === resume.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                    </button>
                  ) : (
                    <Link 
                      href={`/dashboard/resume/${resume.id}`}
                      className="p-2 text-[#94A3B8] hover:text-[#2563EB] hover:bg-[#EFF6FF] rounded-md transition-colors"
                      title="Export Document"
                    >
                      <Download className="w-4 h-4" />
                    </Link>
                  )}

                  <Link 
                    href="/jobs/new"
                    className="p-2 text-[#94A3B8] hover:text-[#111827] hover:bg-[#F1F5F9] rounded-md transition-colors"
                    title="Regenerate for New Role"
                  >
                    <CopyPlus className="w-4 h-4" />
                  </Link>

                  <button 
                    onClick={() => handleDelete(resume.id)}
                    disabled={isDeleting === resume.id}
                    className="p-2 text-[#94A3B8] hover:text-[#F43F5E] hover:bg-[#FFF1F2] rounded-md transition-colors disabled:opacity-50"
                    title="Delete"
                  >
                    {isDeleting === resume.id ? <span className="animate-pulse">...</span> : <Trash2 className="w-4 h-4" />}
                  </button>
                  
                  <div className="w-px h-6 bg-[#E2E8F0] mx-2"></div>
                  
                  <Link 
                    href={`/dashboard/resume/${resume.id}`}
                    className="p-2 text-[#64748B] hover:text-[#111827] transition-colors"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </Link>
                </div>

              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
