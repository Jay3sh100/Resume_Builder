"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import dynamic from "next/dynamic"

const PersonalSection = dynamic(() => import("./sections/PersonalSection").then(mod => mod.PersonalSection))
const SummarySection = dynamic(() => import("./sections/SummarySection").then(mod => mod.SummarySection))
const ExperienceSection = dynamic(() => import("./sections/ExperienceSection").then(mod => mod.ExperienceSection))
const ProjectsSection = dynamic(() => import("./sections/ProjectsSection").then(mod => mod.ProjectsSection))
const SkillsSection = dynamic(() => import("./sections/SkillsSection").then(mod => mod.SkillsSection))
const CertificationsSection = dynamic(() => import("./sections/CertificationsSection").then(mod => mod.CertificationsSection))
const EducationSection = dynamic(() => import("./sections/EducationSection").then(mod => mod.EducationSection))
const AwardsSection = dynamic(() => import("./sections/AwardsSection").then(mod => mod.AwardsSection))
const LanguagesSection = dynamic(() => import("./sections/LanguagesSection").then(mod => mod.LanguagesSection))
const TemplateSection = dynamic(() => import("./sections/TemplateSection").then(mod => mod.TemplateSection))
import { CheckCircle2, User, FileText, Briefcase, FolderGit2, Wrench, BadgeCheck, GraduationCap, Trophy, Globe, UploadCloud, X, Loader2, LayoutTemplate } from "lucide-react"
import { importResumeAction } from "@/app/actions/vault"

const SECTIONS = [
  { id: "Personal", icon: User },
  { id: "Summary", icon: FileText },
  { id: "Experience", icon: Briefcase },
  { id: "Projects", icon: FolderGit2 },
  { id: "Skills", icon: Wrench },
  { id: "Certifications", icon: BadgeCheck },
  { id: "Education", icon: GraduationCap },
  { id: "Awards", icon: Trophy },
  { id: "Languages", icon: Globe },
  { id: "Templates", icon: LayoutTemplate }
] as const

type Section = typeof SECTIONS[number]["id"]

export default function VaultClient({ profile }: { profile: any }) {
  const [active, setActive] = useState<Section>("Personal")
  const [showImport, setShowImport] = useState(false)
  const [importFile, setImportFile] = useState<File | null>(null)
  const [importing, setImporting] = useState(false)
  const [importError, setImportError] = useState("")

  const completionPercent = profile.completionPercent || 0

  const handleImport = async () => {
    if (!importFile) return
    setImporting(true)
    setImportError("")
    const formData = new FormData()
    formData.append("file", importFile)
    const result = await importResumeAction(formData)
    if (result.error) {
      setImportError(result.error)
      setImporting(false)
    } else {
      setShowImport(false)
      setImporting(false)
      setImportFile(null)
      alert("Resume successfully imported!")
    }
  }

  return (
    <div className="flex flex-col lg:flex-row gap-12 w-full animate-fade-in">
      {/* Sidebar Stepper */}
      <div className="w-full lg:w-[260px] flex-shrink-0">
        <div className="sticky top-24">
          
          <div className="mb-6 px-3">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-[20px] font-semibold text-[#111827]" style={{ fontFamily: 'var(--font-heading)' }}>Vault</h2>
              <button 
                onClick={() => setShowImport(true)}
                className="text-[12px] font-medium px-3 py-1.5 bg-[#EFF6FF] text-[#2563EB] hover:bg-[#DBEAFE] rounded-md transition-colors flex items-center gap-1.5"
              >
                <UploadCloud className="w-3.5 h-3.5" />
                Import
              </button>
            </div>
            <p className="text-[13px] text-[#64748B] leading-[1.5]">
              Update your master record. This factual data generates your tailored resumes.
            </p>
          </div>

          <nav className="space-y-0.5">
            {SECTIONS.map((sec) => {
              const isActive = active === sec.id
              const Icon = sec.icon
              return (
                <button
                  key={sec.id}
                  onClick={() => setActive(sec.id)}
                  className={`w-full flex items-center justify-between px-3 py-2 text-[14px] font-medium rounded-lg transition-all ${
                    isActive 
                      ? "bg-[#111827] text-white shadow-md" 
                      : "text-[#475569] hover:bg-[#F1F5F9] hover:text-[#111827]"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-[#94A3B8]'}`} />
                    {sec.id}
                  </div>
                  {/* Fake completion check for demo purposes, would be wired to actual validation */}
                  {(profile[sec.id.toLowerCase()] || profile[sec.id.toLowerCase()]?.length > 0) && (
                    <CheckCircle2 className={`w-3.5 h-3.5 ${isActive ? 'text-white/70' : 'text-[#10B981]'}`} />
                  )}
                </button>
              )
            })}
          </nav>
          
          <div className="mt-8 px-3">
            <div className="text-[12px] font-semibold mb-2 uppercase text-[#94A3B8] tracking-wider">
              Profile Completion
            </div>
            <div className="flex items-center gap-3">
              <div className="flex-1 h-1.5 bg-[#E2E8F0] rounded-full overflow-hidden">
                <div 
                  className="h-full bg-[#2563EB] transition-all duration-700 ease-out" 
                  style={{ width: `${completionPercent}%` }}
                />
              </div>
              <span className="text-[12px] font-bold font-mono text-[#111827]">{completionPercent}%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 bg-white border border-[#E2E8F0] rounded-2xl min-h-[600px] shadow-sm relative overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={active}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="p-8 lg:p-10"
          >
            {active === "Personal" && <PersonalSection profile={profile} />}
            {active === "Summary" && <SummarySection profile={profile} />}
            {active === "Experience" && <ExperienceSection profile={profile} />}
            {active === "Projects" && <ProjectsSection profile={profile} />}
            {active === "Skills" && <SkillsSection profile={profile} />}
            {active === "Certifications" && <CertificationsSection profile={profile} />}
            {active === "Education" && <EducationSection profile={profile} />}
            {active === "Awards" && <AwardsSection profile={profile} />}
            {active === "Languages" && <LanguagesSection profile={profile} />}
            {active === "Templates" && <TemplateSection />}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Import Modal */}
      <AnimatePresence>
        {showImport && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#111827]/40 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl shadow-xl border border-[#E2E8F0] w-full max-w-md overflow-hidden"
            >
              <div className="p-6 border-b border-[#E2E8F0] flex items-center justify-between">
                <h3 className="text-[18px] font-bold text-[#111827]" style={{ fontFamily: 'var(--font-heading)' }}>Import Resume</h3>
                <button onClick={() => setShowImport(false)} className="text-[#64748B] hover:text-[#111827] p-1 rounded-md hover:bg-[#F1F5F9] transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-6">
                <p className="text-[14px] text-[#64748B] mb-6">
                  Upload an existing resume (PDF or DOCX). Switch AI will automatically extract your experience, education, and skills to populate your Vault.
                  <br/><br/>
                  <span className="font-semibold text-[#F43F5E]">Warning:</span> This will overwrite your existing Vault data!
                </p>

                {importError && (
                  <div className="mb-4 p-3 rounded-lg text-[13px] bg-[#FEE2E2] text-[#DC2626] border border-[#FECACA]">
                    {importError}
                  </div>
                )}

                <div className="border-2 border-dashed border-[#E2E8F0] rounded-xl p-8 text-center bg-[#FAFAFA] hover:bg-[#F8FAFC] hover:border-[#CBD5E1] transition-colors relative cursor-pointer group">
                  <input 
                    type="file" 
                    accept=".pdf,.docx" 
                    onChange={(e) => setImportFile(e.target.files?.[0] || null)}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  <div className="w-12 h-12 bg-white shadow-sm border border-[#E2E8F0] rounded-xl flex items-center justify-center mx-auto mb-3 text-[#94A3B8] group-hover:text-[#2563EB] transition-colors">
                    <UploadCloud className="w-6 h-6" />
                  </div>
                  {importFile ? (
                    <div className="text-[14px] font-semibold text-[#111827]">{importFile.name}</div>
                  ) : (
                    <>
                      <div className="text-[14px] font-medium text-[#111827]">Click to upload</div>
                      <div className="text-[13px] text-[#64748B]">PDF or DOCX (Max 5MB)</div>
                    </>
                  )}
                </div>
              </div>
              <div className="p-4 bg-[#F8FAFC] border-t border-[#E2E8F0] flex justify-end gap-3">
                <button 
                  onClick={() => setShowImport(false)}
                  className="px-4 py-2 text-[14px] font-medium text-[#64748B] hover:text-[#111827] transition-colors"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleImport}
                  disabled={!importFile || importing}
                  className="btn-premium px-6 py-2 text-[14px] h-auto rounded-lg disabled:opacity-50 flex items-center gap-2"
                >
                  {importing ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                  {importing ? "Parsing..." : "Import"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
