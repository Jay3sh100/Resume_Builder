"use client"

import { useEffect, useRef, useState } from "react"
import { updateResumeContent, saveTrimmedResume } from "@/app/actions/resume"
import { ResumeOutput } from "@/lib/ai/schema"
import { Save, Check, Loader2, AlignLeft, Briefcase, GraduationCap, Wrench, FileText } from "lucide-react"
import { motion } from "framer-motion"

// US Letter at 96 DPI
const PAGE_HEIGHT_PX = 1056; 

export function ResumePreview({ 
  initialContent, 
  resumeId,
  fullName,
  email,
  phone,
  linkedinUrl
}: { 
  initialContent: ResumeOutput, 
  resumeId: string,
  fullName: string,
  email: string,
  phone?: string | null,
  linkedinUrl?: string | null
}) {
  const [content, setContent] = useState<ResumeOutput>(initialContent)
  const [isSaving, setIsSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  
  // Layout Enforcement State
  const containerRef = useRef<HTMLDivElement>(null)
  const [isEnforcing, setIsEnforcing] = useState(true)
  const [fontSizePt, setFontSizePt] = useState(10.5)
  const [bulletsDropped, setBulletsDropped] = useState(0)

  // One-Page Enforcement Engine
  useEffect(() => {
    if (!isEnforcing) return;

    const checkLayout = async () => {
      if (!containerRef.current) return;
      const height = containerRef.current.scrollHeight;
      
      if (height <= PAGE_HEIGHT_PX) {
        setIsEnforcing(false);
        if (fontSizePt < 10.5 || bulletsDropped > 0) {
          await saveTrimmedResume(resumeId, content, bulletsDropped);
        }
        return;
      }

      if (fontSizePt > 9.0) {
        setFontSizePt(prev => prev - 0.25);
        return;
      }

      const candidateContent = structuredClone(content);
      let lowestRankExpIdx = -1;
      let lowestRankBulletIdx = -1;
      let highestRankValue = -1;

      if (candidateContent.experience && Array.isArray(candidateContent.experience)) {
        candidateContent.experience.forEach((exp, eIdx) => {
          if (exp.responsibilities && exp.responsibilities.length > 2) {
            exp.responsibilities.forEach((resp, rIdx) => {
              const rank = (typeof resp === 'object' && resp !== null && 'relevanceRank' in resp) 
                ? (resp as any).relevanceRank 
                : 99; 
                
              if (rank > highestRankValue) {
                highestRankValue = rank;
                lowestRankExpIdx = eIdx;
                lowestRankBulletIdx = rIdx;
              }
            });
          }
        });
      }

      if (lowestRankExpIdx !== -1 && lowestRankBulletIdx !== -1 && candidateContent.experience) {
        const targetExp = candidateContent.experience[lowestRankExpIdx];
        if (targetExp && targetExp.responsibilities) {
          targetExp.responsibilities.splice(lowestRankBulletIdx, 1);
          setContent(candidateContent);
          setBulletsDropped(prev => prev + 1);
        } else {
          setIsEnforcing(false);
        }
      } else {
        setIsEnforcing(false);
        if (bulletsDropped > 0) {
          await saveTrimmedResume(resumeId, content, bulletsDropped);
        }
      }
    };

    const timer = setTimeout(checkLayout, 50);
    return () => clearTimeout(timer);
  }, [content, fontSizePt, isEnforcing, resumeId, bulletsDropped]);

  const handleSave = async () => {
    setIsSaving(true)
    const result = await updateResumeContent(resumeId, content)
    setIsSaving(false)
    if (result.success) {
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } else {
      alert(result.error)
    }
  }

  // Helper for generic text input
  const EditableText = ({ 
    value, 
    onChange, 
    className = "",
    multiline = false
  }: { 
    value: string, 
    onChange: (val: string) => void, 
    className?: string,
    multiline?: boolean
  }) => {
    if (multiline) {
      return (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`w-full bg-transparent hover:bg-slate-50 focus:bg-white border border-transparent hover:border-[#E2E8F0] focus:border-[#2563EB] rounded transition-colors resize-none outline-none ${className}`}
          rows={Math.max(1, value.split('\n').length)}
        />
      )
    }
    return (
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`w-full bg-transparent hover:bg-slate-50 focus:bg-white border border-transparent hover:border-[#E2E8F0] focus:border-[#2563EB] rounded transition-colors outline-none ${className}`}
      />
    )
  }

  const getBulletText = (resp: any) => {
    if (typeof resp === 'object' && resp !== null && 'text' in resp) return resp.text;
    return resp;
  }
  const updateBulletText = (idx: number, rIdx: number, val: string) => {
    if (!content.experience) return;
    const newExp = [...(content.experience || [])]
    if (!newExp[idx].responsibilities) return;
    const resp = newExp[idx].responsibilities![rIdx];
    if (typeof resp === 'object' && resp !== null) {
      (newExp[idx].responsibilities![rIdx] as any).text = val;
    } else {
      (newExp[idx].responsibilities![rIdx] as any) = val;
    }
    setContent({...content, experience: newExp})
  }

  return (
    <div className="flex h-[calc(100vh-200px)] border border-[#E2E8F0] rounded-2xl overflow-hidden bg-white shadow-sm">
      
      {/* Left Panel: Document Structure Outline */}
      <div className="w-[280px] bg-white border-r border-[#E2E8F0] p-6 flex-shrink-0 overflow-y-auto hidden lg:flex flex-col">
        <div className="flex items-center justify-between mb-8">
          <h3 className="text-[12px] font-bold text-[#111827] uppercase tracking-wider">Document Outline</h3>
        </div>
        
        <nav className="space-y-1">
          {content.summary && (
            <div className="flex items-center gap-3 px-3 py-2 text-[13px] font-medium text-[#64748B] hover:text-[#111827] hover:bg-[#F1F5F9] rounded-lg cursor-pointer transition-colors">
              <AlignLeft className="w-4 h-4" />
              Summary
            </div>
          )}
          {content.skills && content.skills.length > 0 && (
            <div className="flex items-center gap-3 px-3 py-2 text-[13px] font-medium text-[#64748B] hover:text-[#111827] hover:bg-[#F1F5F9] rounded-lg cursor-pointer transition-colors">
              <Wrench className="w-4 h-4" />
              Core Skills
            </div>
          )}
          {content.experience && content.experience.length > 0 && (
            <div className="flex flex-col">
              <div className="flex items-center gap-3 px-3 py-2 text-[13px] font-medium text-[#64748B] hover:text-[#111827] hover:bg-[#F1F5F9] rounded-lg cursor-pointer transition-colors">
                <Briefcase className="w-4 h-4" />
                Experience
              </div>
              <div className="pl-10 pr-3 py-1 space-y-1">
                {content.experience.map((exp, i) => (
                  <div key={i} className="text-[12px] text-[#94A3B8] truncate">{exp.company}</div>
                ))}
              </div>
            </div>
          )}
          {content.projects && content.projects.length > 0 && (
            <div className="flex items-center gap-3 px-3 py-2 text-[13px] font-medium text-[#64748B] hover:text-[#111827] hover:bg-[#F1F5F9] rounded-lg cursor-pointer transition-colors">
              <FileText className="w-4 h-4" />
              Projects
            </div>
          )}
          {content.education && content.education.length > 0 && (
            <div className="flex items-center gap-3 px-3 py-2 text-[13px] font-medium text-[#64748B] hover:text-[#111827] hover:bg-[#F1F5F9] rounded-lg cursor-pointer transition-colors">
              <GraduationCap className="w-4 h-4" />
              Education
            </div>
          )}
        </nav>

        <div className="mt-auto pt-6 border-t border-[#F1F5F9]">
          <div className="text-[12px] text-[#64748B] mb-4 space-y-2">
            <div className="flex justify-between">
              <span>Font Size</span>
              <span className="font-mono text-[#111827]">{fontSizePt}pt</span>
            </div>
            <div className="flex justify-between">
              <span>Bullets Trimmed</span>
              <span className="font-mono text-[#111827]">{bulletsDropped}</span>
            </div>
          </div>
          
          <button
            onClick={handleSave}
            disabled={isSaving || saved || isEnforcing}
            className="w-full btn-premium h-10 gap-2 text-[13px]"
          >
            {saved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
            {saved ? "Saved" : isSaving ? "Saving..." : "Save Edits"}
          </button>
        </div>
      </div>

      {/* Right Panel: Live Canvas */}
      <div className="flex-1 bg-[#F1F5F9] overflow-y-auto p-10 flex justify-center relative">
        
        {isEnforcing && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="absolute top-4 left-1/2 -translate-x-1/2 flex items-center gap-2 text-[12px] text-[#D97706] font-medium bg-[#FFFBEB] px-3 py-1.5 rounded-full border border-[#FDE68A] shadow-sm z-10"
          >
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            Optimizing layout...
          </motion.div>
        )}

        <div 
          ref={containerRef}
          className="bg-white shadow-xl relative overflow-hidden"
          style={{ 
            width: '816px', // US Letter Width at 96 DPI
            minHeight: '1056px', // US Letter Height
            padding: '40px',
            fontFamily: 'Helvetica, Arial, sans-serif',
            fontSize: `${fontSizePt}pt`,
            lineHeight: 1.3,
            color: '#000000'
          }}
        >
          {/* Header */}
          <div className="text-center mb-3">
            <h1 className="font-bold uppercase tracking-wide mb-1" style={{ fontSize: `${fontSizePt + 10}pt` }}>
              {fullName || "YOUR NAME"}
            </h1>
            <div className="flex flex-wrap items-center justify-center gap-x-2 text-center" style={{ fontSize: `${fontSizePt - 1}pt` }}>
              <span>{email}</span>
              {phone && <span>| {phone}</span>}
              {linkedinUrl && <span>| {linkedinUrl}</span>}
            </div>
          </div>

          {/* Professional Summary */}
          {content.summary && (
            <div className="mb-3">
              <h2 className="font-bold uppercase tracking-wider border-b border-black pb-0.5 mb-1.5" style={{ fontSize: `${fontSizePt + 1}pt` }}>
                Professional Summary
              </h2>
              <div className="text-justify">
                <EditableText 
                  value={content.summary} 
                  onChange={(val) => setContent({...content, summary: val})} 
                  multiline 
                />
              </div>
            </div>
          )}

          {/* Core Skills */}
          {content.skills && content.skills.length > 0 && (
            <div className="mb-3">
              <h2 className="font-bold uppercase tracking-wider border-b border-black pb-0.5 mb-1.5" style={{ fontSize: `${fontSizePt + 1}pt` }}>
                Core Skills
              </h2>
              <div className="flex flex-col gap-0.5">
                {content.skills.map((skillGroup, idx) => (
                  <div key={idx} className="flex">
                    <span className="font-bold mr-1 shrink-0">
                      {skillGroup.categoryLabel || (skillGroup as any).category}:
                    </span>
                    <span className="flex-1">
                      <EditableText 
                        value={skillGroup.items ? skillGroup.items.join(", ") : (skillGroup as any).skills.join(", ")} 
                        onChange={(val) => {
                          if (!content.skills) return;
                          const newSkills = [...content.skills]
                          if (newSkills[idx].items) {
                            newSkills[idx].items = val.split(",").map(s => s.trim())
                          } else {
                            (newSkills[idx] as any).skills = val.split(",").map(s => s.trim())
                          }
                          setContent({...content, skills: newSkills})
                        }} 
                      />
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Professional Experience */}
          {content.experience && content.experience.length > 0 && (
            <div className="mb-3">
              <h2 className="font-bold uppercase tracking-wider border-b border-black pb-0.5 mb-1.5" style={{ fontSize: `${fontSizePt + 1}pt` }}>
                Professional Experience
              </h2>
              <div className="flex flex-col gap-2.5">
                {content.experience.map((exp, idx) => (
                  <div key={idx}>
                    <div className="flex justify-between items-baseline mb-0.5">
                      <div className="font-bold">
                        <EditableText 
                          value={exp.company || ""} 
                          onChange={(val) => {
                            const newExp = [...(content.experience || [])]
                            newExp[idx].company = val
                            setContent({...content, experience: newExp})
                          }} 
                          className="font-bold inline-block w-auto" 
                        />
                        <span> - </span>
                        <EditableText 
                          value={exp.position || ""} 
                          onChange={(val) => {
                            const newExp = [...(content.experience || [])]
                            newExp[idx].position = val
                            setContent({...content, experience: newExp})
                          }} 
                          className="font-normal inline-block w-auto" 
                        />
                      </div>
                      <div className="whitespace-nowrap ml-4">
                        {exp.startDate || ""} – {exp.isCurrent ? 'Present' : (exp.endDate || '')}
                      </div>
                    </div>
                    <ul className="pl-4 space-y-0.5" style={{ listStyleType: 'disc' }}>
                      {(exp.responsibilities || []).map((resp, rIdx) => (
                        <li key={rIdx} className="pl-1">
                          <EditableText 
                            value={getBulletText(resp)} 
                            onChange={(val) => updateBulletText(idx, rIdx, val)} 
                            multiline
                          />
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Projects */}
          {content.projects && content.projects.length > 0 && (
            <div className="mb-3">
              <h2 className="font-bold uppercase tracking-wider border-b border-black pb-0.5 mb-1.5" style={{ fontSize: `${fontSizePt + 1}pt` }}>
                Projects
              </h2>
              <div className="flex flex-col gap-2.5">
                {content.projects.map((proj, idx) => (
                  <div key={idx}>
                    <div className="flex justify-between items-baseline mb-0.5">
                      <div className="font-bold">
                        <EditableText 
                          value={proj.name || ""} 
                          onChange={(val) => {
                            const newProj = [...(content.projects || [])]
                            newProj[idx].name = val
                            setContent({...content, projects: newProj})
                          }} 
                          className="font-bold inline-block w-auto" 
                        />
                        {proj.role && (
                          <>
                            {" — "}
                            <EditableText 
                              value={proj.role || ""} 
                              onChange={(val) => {
                                const newProj = [...(content.projects || [])]
                                newProj[idx].role = val
                                setContent({...content, projects: newProj})
                              }} 
                              className="font-normal inline-block w-auto" 
                            />
                          </>
                        )}
                      </div>
                    </div>
                    <div className="mb-1">
                      <EditableText 
                        value={proj.description || ""} 
                        onChange={(val) => {
                          const newProj = [...(content.projects || [])]
                          newProj[idx].description = val
                          setContent({...content, projects: newProj})
                        }} 
                        multiline
                      />
                    </div>
                    <ul className="pl-4 space-y-0.5" style={{ listStyleType: 'disc' }}>
                      {(proj.responsibilities || []).map((resp, rIdx) => (
                        <li key={rIdx} className="pl-1">
                          <EditableText 
                            value={getBulletText(resp)} 
                            onChange={(val) => {
                              const newProj = [...(content.projects || [])]
                              const target = newProj[idx].responsibilities![rIdx];
                              if (typeof target === 'object' && target !== null) {
                                (newProj[idx].responsibilities![rIdx] as any).text = val;
                              } else {
                                (newProj[idx].responsibilities![rIdx] as any) = val;
                              }
                              setContent({...content, projects: newProj})
                            }} 
                            multiline
                          />
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Education */}
          {content.education && content.education.length > 0 && (
            <div className="mb-3">
              <h2 className="font-bold uppercase tracking-wider border-b border-black pb-0.5 mb-1.5" style={{ fontSize: `${fontSizePt + 1}pt` }}>
                Education
              </h2>
              <div className="flex flex-col gap-1">
                {content.education.map((edu, idx) => (
                  <div key={idx} className="flex justify-between items-baseline">
                    <div>
                      <span className="font-bold">{edu.degree}</span>
                      {" — "}{edu.college}
                    </div>
                    <div>{edu.year}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Certifications (Optional) */}
          {content.certifications && content.certifications.length > 0 && (
            <div className="mb-3">
              <h2 className="font-bold uppercase tracking-wider border-b border-black pb-0.5 mb-1.5" style={{ fontSize: `${fontSizePt + 1}pt` }}>
                Certifications
              </h2>
              <div className="flex flex-wrap gap-2">
                {content.certifications.map((cert, idx) => (
                  <span key={idx}>
                    <span className="font-bold">{cert.title}</span>
                    {cert.issuer && <span> — {cert.issuer}</span>}
                    {idx < content.certifications!.length - 1 && <span className="mx-1">|</span>}
                  </span>
                ))}
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  )
}
