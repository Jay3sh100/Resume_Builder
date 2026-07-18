"use client"

import { useState } from "react"
import dynamic from "next/dynamic"

const ATSClientDashboard = dynamic(() => import("./ATSClientDashboard").then(mod => mod.ATSClientDashboard))
const ResumePreview = dynamic(() => import("./resume/ResumePreview").then(mod => mod.ResumePreview))
import { BarChart2, Edit3, Download, FileText, CheckCircle2 } from "lucide-react"
import { createClient } from "@/utils/supabase/client"
import { saveExportUrls } from "@/app/actions/export"
import { saveAs } from "file-saver"
import { motion } from "framer-motion"

export function ResumeDashboardTabs({ 
  resume, 
  userProfile 
}: { 
  resume: any, 
  userProfile: any 
}) {
  const [activeTab, setActiveTab] = useState<"analysis" | "editor">("analysis")
  const [isExporting, setIsExporting] = useState(false)
  const supabase = createClient()

  const handleExportDocx = async () => {
    try {
      setIsExporting(true)
      const { generateDocxBlob } = await import("@/lib/docxExport")
      const blob = await generateDocxBlob(
        resume.structuredContent, 
        userProfile?.fullName || "", 
        userProfile?.user?.email || "",
        userProfile?.phone,
        userProfile?.linkedinUrl,
        resume.template
      )
      saveAs(blob, `${resume.job?.company || 'Tailored'}_Resume.docx`)

      const fileName = `${resume.userId}/${resume.id}.docx`
      const { data, error } = await supabase.storage.from('resumes').upload(fileName, blob, {
        upsert: true,
        contentType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      })

      if (!error && data) {
        await saveExportUrls(resume.id, fileName, undefined)
      }
    } catch (e) {
      console.error(e)
      alert("Failed to export DOCX.")
    } finally {
      setIsExporting(false)
    }
  }

  const handleExportPdf = async () => {
    try {
      setIsExporting(true)
      const { generatePdfBlob } = await import("@/lib/pdfExport")
      const blob = await generatePdfBlob(
        resume.structuredContent, 
        userProfile?.fullName || "", 
        userProfile?.user?.email || "",
        userProfile?.phone,
        userProfile?.linkedinUrl,
        resume.template
      )
      saveAs(blob, `${resume.job?.company || 'Tailored'}_Resume.pdf`)

      const fileName = `${resume.userId}/${resume.id}.pdf`
      const { data, error } = await supabase.storage.from('resumes').upload(fileName, blob, {
        upsert: true,
        contentType: 'application/pdf'
      })

      if (!error && data) {
        await saveExportUrls(resume.id, undefined, fileName)
      }
    } catch (e) {
      console.error(e)
      alert("Failed to export PDF.")
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <div className="space-y-6">
      
      {/* Switch / Segmented Control */}
      <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-6">
        
        <div className="bg-[#F1F5F9] p-1 rounded-xl inline-flex relative space-x-1">
          <button 
            onClick={() => setActiveTab("analysis")}
            className={`relative flex items-center gap-2 px-5 py-2 text-[13px] font-semibold rounded-lg transition-colors ${
              activeTab === "analysis" ? "text-[#111827]" : "text-[#64748B] hover:text-[#111827]"
            }`}
          >
            {activeTab === "analysis" && (
              <motion.div layoutId="activeTabPill" className="absolute inset-0 bg-white rounded-lg shadow-sm border border-[#E2E8F0]" transition={{ type: "spring", stiffness: 400, damping: 30 }} />
            )}
            <BarChart2 className="w-4 h-4 relative z-10" />
            <span className="relative z-10">ATS Analysis</span>
          </button>
          
          <button 
            onClick={() => setActiveTab("editor")}
            className={`relative flex items-center gap-2 px-5 py-2 text-[13px] font-semibold rounded-lg transition-colors ${
              activeTab === "editor" ? "text-[#111827]" : "text-[#64748B] hover:text-[#111827]"
            }`}
          >
            {activeTab === "editor" && (
              <motion.div layoutId="activeTabPill" className="absolute inset-0 bg-white rounded-lg shadow-sm border border-[#E2E8F0]" transition={{ type: "spring", stiffness: 400, damping: 30 }} />
            )}
            <Edit3 className="w-4 h-4 relative z-10" />
            <span className="relative z-10">Live Editor</span>
          </button>
        </div>

        <div className="flex gap-3">
          <button 
            onClick={handleExportDocx}
            disabled={isExporting}
            className="btn-secondary h-10 px-4 text-[13px] gap-2"
          >
            {isExporting ? <span className="animate-pulse">Exporting...</span> : <Download className="w-4 h-4" />}
            DOCX
          </button>
          <button 
            onClick={handleExportPdf}
            disabled={isExporting}
            className="btn-premium h-10 px-4 text-[13px] gap-2"
          >
            {isExporting ? <span className="animate-pulse">Exporting...</span> : <Download className="w-4 h-4" />}
            PDF
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="mt-4">
        {activeTab === "analysis" ? (
          <ATSClientDashboard resume={resume} />
        ) : (
          <div className="animate-fade-in pb-16">
            <ResumePreview 
              initialContent={resume.structuredContent} 
              resumeId={resume.id} 
              fullName={userProfile?.fullName || ""}
              email={userProfile?.user?.email || ""}
              phone={userProfile?.phone}
              linkedinUrl={userProfile?.linkedinUrl}
            />
          </div>
        )}
      </div>
    </div>
  )
}
