import Link from "next/link"
import { ShieldCheck } from "lucide-react"

export default function GoodbyePage() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0A1635] flex flex-col items-center justify-center p-4">
      <div className="max-w-md w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm p-8 text-center">
        <div className="w-16 h-16 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-full flex items-center justify-center mx-auto mb-6">
          <ShieldCheck className="w-8 h-8" />
        </div>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white mb-3">Account Deleted</h1>
        <p className="text-slate-600 dark:text-slate-400 mb-8 leading-relaxed">
          Your account and all associated data have been permanently erased from our systems. We're sorry to see you go!
        </p>
        <Link 
          href="/" 
          className="inline-flex px-6 py-3 bg-[#0A1635] dark:bg-white text-white dark:text-black rounded-xl font-medium hover:bg-[#15244e] dark:hover:bg-slate-200 transition-colors shadow-sm"
        >
          Return to Homepage
        </Link>
      </div>
    </div>
  )
}
