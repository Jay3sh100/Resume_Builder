import { redirect } from "next/navigation"
import { analyzeVaultAgainstJD } from "@/app/actions/ats"
import { AtsScoreDisplay } from "@/components/ats/AtsScoreDisplay"
import { KeywordPills } from "@/components/ats/KeywordPills"
import { AtsAnalysisReport } from "@/components/ats/AtsAnalysisReport"
import { GenerateResumeButton } from "@/components/ats/GenerateResumeButton"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"

export default async function AtsAnalysisPage({ params }: { params: Promise<{ jdId: string }> }) {
  const { jdId } = await params
  const analysis = await analyzeVaultAgainstJD(jdId)

  if (analysis.error || !analysis.result) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] p-8 text-center">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Analysis Failed</h1>
        <p className="text-red-500 mb-6">{analysis.error}</p>
        <Link href="/dashboard/jd" className="btn-secondary">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Go Back
        </Link>
      </div>
    )
  }

  const { result, jobTitle, jobCompany } = analysis
  const matchedKeywords = Object.entries(result.keywordMatch)
    .filter(([_, matched]) => matched)
    .map(([keyword]) => keyword)

  return (
    <div className="max-w-5xl mx-auto py-8 px-4 sm:px-6">
      {/* Header */}
      <div className="mb-10 text-center space-y-3">
        <h1 className="text-3xl font-black text-gray-900 dark:text-white">
          ATS Match Analysis
        </h1>
        <p className="text-gray-500 max-w-2xl mx-auto">
          We compared your core Career Profile to the Job Description for{" "}
          <span className="font-semibold text-gray-700 dark:text-gray-300">
            {jobTitle || "the role"} {jobCompany ? `at ${jobCompany}` : ""}
          </span>
          .
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Left Column: Score & Actions */}
        <div className="lg:col-span-1 space-y-8 flex flex-col items-center lg:items-start">
          <div className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-2xl p-6 w-full shadow-sm">
            <AtsScoreDisplay score={result.atsScore} />
            <p className="text-center text-sm text-gray-500 mt-6">
              This score represents how well your existing profile matches the job requirements before AI optimization.
            </p>
          </div>

          <GenerateResumeButton jdId={jdId} />
          <p className="text-xs text-center text-gray-400 mt-3 w-full">
            SWITCH AI will rewrite your bullets, reorganize sections, and inject missing keywords naturally without inventing facts.
          </p>
        </div>

        {/* Right Column: Breakdown */}
        <div className="lg:col-span-2 space-y-10">
          
          <AtsAnalysisReport 
            strengths={result.strengths}
            weaknesses={result.weaknesses}
            suggestions={result.suggestions}
          />

          <div className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-xl p-6 shadow-sm">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Keyword Analysis</h2>
            
            <KeywordPills 
              title="Matched Requirements" 
              keywords={matchedKeywords} 
              isMatched={true} 
            />
            
            <KeywordPills 
              title="Missing Requirements (AI Will Optimize)" 
              keywords={result.missingKeywords} 
              isMatched={false} 
            />
          </div>

        </div>
      </div>
    </div>
  )
}
