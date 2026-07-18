"use client"

import { useState } from "react"
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, RadialBarChart, RadialBar, Legend
} from 'recharts'
import {
  CheckCircle2, XCircle, TrendingUp, AlertTriangle, Info,
  ChevronDown, ChevronUp, Sparkles, Target, Zap, ShieldCheck, ArrowUpRight
} from 'lucide-react'
import { motion, AnimatePresence } from "framer-motion"

// ---------- Helpers ----------
function matchPercent(matchObj: Record<string, boolean> | null | undefined): number {
  if (!matchObj || Object.keys(matchObj).length === 0) return 0
  const total = Object.keys(matchObj).length
  const matched = Object.values(matchObj).filter(Boolean).length
  return Math.round((matched / total) * 100)
}

function matchCounts(matchObj: Record<string, boolean> | null | undefined): { matched: number; total: number } {
  if (!matchObj || Object.keys(matchObj).length === 0) return { matched: 0, total: 0 }
  const total = Object.keys(matchObj).length
  const matched = Object.values(matchObj).filter(Boolean).length
  return { matched, total }
}

function scoreColor(score: number) {
  if (score >= 80) return "#10B981"
  if (score >= 60) return "#F59E0B"
  return "#F43F5E"
}

function scoreLabel(score: number) {
  if (score >= 80) return "Excellent"
  if (score >= 60) return "Good"
  return "Needs Work"
}

// ---------- Component ----------
export function ATSClientDashboard({ resume }: { resume: any }) {
  const [expandedKeywords, setExpandedKeywords] = useState(false)

  const afterScore = resume.atsScore ?? 0
  const beforeScore = resume.originalAtsScore ?? afterScore
  const improvement = afterScore - beforeScore

  const overallMatch = matchCounts(resume.keywordMatch)
  const skillsData = matchCounts(resume.skillsMatch)
  const reqData = matchCounts(resume.reqMatch)

  const skillsPercent = matchPercent(resume.skillsMatch)
  const reqPercent = matchPercent(resume.reqMatch)
  const overallPercent = overallMatch.total > 0 ? Math.round((overallMatch.matched / overallMatch.total) * 100) : 0

  // Gauge data for main score
  const gaugeData = [
    { name: 'Score', value: afterScore, color: scoreColor(afterScore) },
    { name: 'Remaining', value: 100 - afterScore, color: '#F1F5F9' }
  ]

  // Before/After bar chart
  const comparisonData = [
    { name: 'Before', score: beforeScore, fill: '#94A3B8' },
    { name: 'After', score: afterScore, fill: scoreColor(afterScore) }
  ]

  // Radial bar for categories
  const categoryRadial = [
    { name: 'Skills', value: skillsPercent, fill: '#6366F1' },
    { name: 'Keywords', value: reqPercent, fill: '#2563EB' },
    { name: 'Overall', value: overallPercent, fill: '#10B981' },
  ]

  return (
    <div className="space-y-6 animate-fade-in">

      {/* ───────── ROW 1: Score + Before/After ───────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Main ATS Score Gauge */}
        <div className="bg-white rounded-2xl p-8 border border-[#E2E8F0] shadow-sm flex flex-col items-center justify-center relative overflow-hidden">
          <div className="absolute top-4 right-4">
            <div className="group relative">
              <Info className="w-4 h-4 text-[#94A3B8] cursor-help" />
              <div className="absolute right-0 top-6 w-60 bg-[#1E293B] text-white text-[11px] leading-relaxed p-3 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 shadow-xl">
                ATS score measures how well your resume matches the job description keywords and requirements. Most companies use Applicant Tracking Systems to filter resumes before human review.
              </div>
            </div>
          </div>

          <h3 className="text-[13px] text-[#64748B] font-semibold uppercase tracking-wider mb-4">ATS Match Score</h3>

          <div className="h-[130px] w-full flex items-center justify-center relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={gaugeData}
                  cx="50%"
                  cy="100%"
                  startAngle={180}
                  endAngle={0}
                  innerRadius={80}
                  outerRadius={100}
                  paddingAngle={0}
                  dataKey="value"
                  stroke="none"
                  cornerRadius={100}
                >
                  {gaugeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute bottom-0 flex flex-col items-center">
              <span className="text-[52px] font-bold text-[#111827] font-mono tracking-tighter leading-none">{afterScore}</span>
            </div>
          </div>

          <div className="mt-4 flex items-center gap-2">
            <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[12px] font-semibold ${
              afterScore >= 80 ? 'bg-emerald-50 text-emerald-700' : afterScore >= 60 ? 'bg-amber-50 text-amber-700' : 'bg-red-50 text-red-700'
            }`}>
              {scoreLabel(afterScore)}
            </span>
          </div>
          <p className="text-[12px] text-[#94A3B8] mt-3 text-center leading-relaxed max-w-[220px]">
            {afterScore >= 80 ? "Your resume is highly optimized for this role." : afterScore >= 60 ? "Good match. Review missing keywords below." : "Low match. Significant optimization recommended."}
          </p>
        </div>

        {/* Before / After Comparison */}
        <div className="bg-white rounded-2xl p-8 border border-[#E2E8F0] shadow-sm flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-[15px] font-semibold text-[#111827] flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#6366F1]" />
              Before vs After
            </h3>
            {improvement > 0 && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[12px] font-bold bg-emerald-50 text-emerald-700"
              >
                <ArrowUpRight className="w-3.5 h-3.5" />
                +{improvement} pts
              </motion.span>
            )}
          </div>

          <div className="flex-1 flex items-center">
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={comparisonData} barCategoryGap="40%" layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" horizontal={false} />
                <XAxis type="number" domain={[0, 100]} tick={{ fill: '#94A3B8', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="name" tick={{ fill: '#475569', fontSize: 13, fontWeight: 600 }} axisLine={false} tickLine={false} width={60} />
                <Tooltip
                  contentStyle={{ borderRadius: '12px', border: '1px solid #E2E8F0', boxShadow: '0 4px 12px rgba(17,24,39,0.06)', fontSize: '13px' }}
                  formatter={(value: any) => [`${value}/100`, 'Score']}
                />
                <Bar dataKey="score" radius={[0, 8, 8, 0]} barSize={28}>
                  {comparisonData.map((entry, index) => (
                    <Cell key={`bar-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 gap-4 mt-4 pt-4 border-t border-[#F1F5F9]">
            <div className="text-center">
              <span className="text-[24px] font-bold font-mono text-[#94A3B8]">{beforeScore}</span>
              <p className="text-[11px] font-medium text-[#94A3B8] uppercase tracking-wider mt-0.5">Original</p>
            </div>
            <div className="text-center">
              <span className={`text-[24px] font-bold font-mono`} style={{ color: scoreColor(afterScore) }}>{afterScore}</span>
              <p className="text-[11px] font-medium text-[#94A3B8] uppercase tracking-wider mt-0.5">Optimized</p>
            </div>
          </div>
        </div>

        {/* Category Breakdown */}
        <div className="bg-white rounded-2xl p-8 border border-[#E2E8F0] shadow-sm flex flex-col">
          <h3 className="text-[15px] font-semibold text-[#111827] mb-6 flex items-center gap-2">
            <Target className="w-4 h-4 text-[#2563EB]" />
            Match Breakdown
          </h3>

          <div className="space-y-5 flex-1">
            {/* Skills Match */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[13px] font-medium text-[#475569] flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-[#6366F1]" />
                  Skills Match
                </span>
                <span className="text-[13px] font-bold font-mono text-[#6366F1]">
                  {skillsData.matched}/{skillsData.total}
                </span>
              </div>
              <div className="h-3 bg-[#F1F5F9] rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${skillsPercent}%` }}
                  transition={{ duration: 1, ease: "easeOut" }}
                  className="h-full rounded-full"
                  style={{ background: 'linear-gradient(90deg, #818CF8, #6366F1)' }}
                />
              </div>
            </div>

            {/* Responsibilities Match */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[13px] font-medium text-[#475569] flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#2563EB]" />
                  Responsibilities
                </span>
                <span className="text-[13px] font-bold font-mono text-[#2563EB]">
                  {reqData.matched}/{reqData.total}
                </span>
              </div>
              <div className="h-3 bg-[#F1F5F9] rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${reqPercent}%` }}
                  transition={{ duration: 1, ease: "easeOut", delay: 0.15 }}
                  className="h-full rounded-full"
                  style={{ background: 'linear-gradient(90deg, #60A5FA, #2563EB)' }}
                />
              </div>
            </div>

            {/* Overall */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[13px] font-medium text-[#475569] flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#10B981]" />
                  Overall Keywords
                </span>
                <span className="text-[13px] font-bold font-mono text-[#10B981]">
                  {overallMatch.matched}/{overallMatch.total}
                </span>
              </div>
              <div className="h-3 bg-[#F1F5F9] rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${overallPercent}%` }}
                  transition={{ duration: 1, ease: "easeOut", delay: 0.3 }}
                  className="h-full rounded-full"
                  style={{ background: 'linear-gradient(90deg, #34D399, #10B981)' }}
                />
              </div>
            </div>
          </div>

          <p className="text-[11px] text-[#94A3B8] mt-5 leading-relaxed bg-[#F8FAFC] rounded-lg p-3 border border-[#F1F5F9]">
            <Info className="w-3 h-3 inline mr-1 -mt-0.5" />
            Skills Match covers hard skills/tools the JD requires. Responsibilities covers the general keywords, duties, and domain terms.
          </p>
        </div>
      </div>

      {/* ───────── ROW 2: Strengths + Weaknesses ───────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-8 border border-[#E2E8F0] shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-8 h-8 rounded-lg bg-[#F0FDF4] flex items-center justify-center text-[#10B981]">
              <TrendingUp className="w-4 h-4" />
            </div>
            <h3 className="text-[15px] font-semibold text-[#111827]">Strengths</h3>
          </div>
          <ul className="space-y-4">
            {(resume.strengths || []).map((str: string, i: number) => (
              <li key={i} className="flex gap-3 text-[#475569] text-[13px] leading-relaxed">
                <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" />
                {str}
              </li>
            ))}
            {(!resume.strengths || resume.strengths.length === 0) && <li className="text-[#94A3B8] text-[13px]">No specific strengths identified.</li>}
          </ul>
        </div>

        <div className="bg-white rounded-2xl p-8 border border-[#E2E8F0] shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-8 h-8 rounded-lg bg-[#FFFBEB] flex items-center justify-center text-[#F59E0B]">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <h3 className="text-[15px] font-semibold text-[#111827]">Weaknesses</h3>
          </div>
          <ul className="space-y-4">
            {(resume.weaknesses || []).map((wk: string, i: number) => (
              <li key={i} className="flex gap-3 text-[#475569] text-[13px] leading-relaxed">
                <XCircle className="w-4 h-4 text-[#F59E0B] shrink-0 mt-0.5" />
                {wk}
              </li>
            ))}
            {(!resume.weaknesses || resume.weaknesses.length === 0) && <li className="text-[#94A3B8] text-[13px]">No specific weaknesses identified!</li>}
          </ul>
        </div>
      </div>

      {/* ───────── ROW 3: Keyword Details + Suggestions ───────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Interactive Keyword Map */}
        <div className="bg-white rounded-2xl p-8 border border-[#E2E8F0] shadow-sm flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-[15px] font-semibold text-[#111827]">Keyword Map</h3>
            <button
              onClick={() => setExpandedKeywords(!expandedKeywords)}
              className="text-[12px] text-[#2563EB] font-medium flex items-center gap-1 hover:underline"
            >
              {expandedKeywords ? "Collapse" : "Show All"}
              {expandedKeywords ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {Object.entries(resume.keywordMatch || {})
              .slice(0, expandedKeywords ? undefined : 15)
              .map(([keyword, matched], i) => (
                <motion.span
                  key={keyword}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.02 }}
                  className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-[12px] font-medium border transition-all ${
                    matched
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-red-50 text-red-600 border-red-200'
                  }`}
                >
                  {matched ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                  {keyword}
                </motion.span>
              ))
            }
          </div>

          {!expandedKeywords && Object.keys(resume.keywordMatch || {}).length > 15 && (
            <p className="text-[11px] text-[#94A3B8] mt-3">
              + {Object.keys(resume.keywordMatch).length - 15} more keywords
            </p>
          )}
        </div>

        {/* Suggestions + Missing Keywords */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-8 border border-[#E2E8F0] shadow-sm flex flex-col">
          <h3 className="text-[15px] font-semibold text-[#111827] mb-6 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#F59E0B]" />
            Recommendations
          </h3>

          <div className="space-y-3 flex-1">
            {(resume.suggestions || []).map((sug: string, i: number) => (
              <div key={i} className="bg-[#FAFAFA] rounded-xl p-5 border border-[#F1F5F9] flex gap-4 transition-colors hover:border-[#E2E8F0]">
                <div className="w-6 h-6 rounded-md bg-white border border-[#E2E8F0] flex items-center justify-center text-[#64748B] shrink-0 mt-0.5 shadow-sm">
                  <span className="font-semibold text-[11px] font-mono">{i + 1}</span>
                </div>
                <p className="text-[#475569] text-[13px] leading-relaxed">{sug}</p>
              </div>
            ))}

            {(!resume.suggestions || resume.suggestions.length === 0) && (
              <div className="bg-[#FAFAFA] rounded-xl p-6 text-center text-[#94A3B8] border border-[#F1F5F9] text-[13px]">
                Your resume is highly optimized! No further suggestions.
              </div>
            )}
          </div>

          {resume.missingKeywords && resume.missingKeywords.length > 0 && (
            <div className="mt-6 pt-6 border-t border-[#F1F5F9]">
              <h4 className="text-[12px] font-semibold text-[#64748B] uppercase tracking-wider mb-4 flex items-center gap-1.5">
                <XCircle className="w-3.5 h-3.5 text-red-400" />
                Missing Keywords ({resume.missingKeywords.length})
              </h4>
              <div className="flex flex-wrap gap-2">
                {resume.missingKeywords.map((kw: string, i: number) => (
                  <span key={i} className="px-3 py-1.5 bg-[#FFF1F2] text-[#E11D48] text-[12px] font-medium rounded-lg border border-[#FFE4E6]">
                    {kw}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ───────── ROW 4: Visual Explanation ───────── */}
      <div className="bg-gradient-to-br from-[#F8FAFC] to-white rounded-2xl p-8 border border-[#E2E8F0] shadow-sm">
        <h3 className="text-[15px] font-semibold text-[#111827] mb-5 flex items-center gap-2">
          <Info className="w-4 h-4 text-[#6366F1]" />
          How ATS Scoring Works
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center mb-3">
              <Target className="w-5 h-5 text-indigo-600" />
            </div>
            <h4 className="text-[14px] font-semibold text-[#111827]">1. Keyword Extraction</h4>
            <p className="text-[12px] text-[#64748B] leading-relaxed">
              We parse the job description to identify required skills, technologies, responsibilities, and domain keywords that ATS systems scan for.
            </p>
          </div>
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center mb-3">
              <Zap className="w-5 h-5 text-blue-600" />
            </div>
            <h4 className="text-[14px] font-semibold text-[#111827]">2. Deterministic Matching</h4>
            <p className="text-[12px] text-[#64748B] leading-relaxed">
              Each keyword is matched against your resume content using exact substring matching. No AI guessing — purely deterministic scoring.
            </p>
          </div>
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center mb-3">
              <ShieldCheck className="w-5 h-5 text-emerald-600" />
            </div>
            <h4 className="text-[14px] font-semibold text-[#111827]">3. Score Calculation</h4>
            <p className="text-[12px] text-[#64748B] leading-relaxed">
              Your base score starts at 40 points. Up to 60 additional points are earned based on keyword coverage. Length and structure adjustments are then applied.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
