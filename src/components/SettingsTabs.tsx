"use client"

import { useState } from "react"
import { updateProfile, updatePassword, deleteAccount } from "@/app/actions/settings"
import { createClient } from "@/utils/supabase/client"
import { useRouter } from "next/navigation"
import { User, Lock, Bell, ShieldAlert, BarChart3, Loader2 } from "lucide-react"

export function SettingsTabs({ 
  user, 
  careerProfile,
  apiUsage: initialApiUsage
}: { 
  user: any, 
  careerProfile: any,
  apiUsage: any[]
}) {
  const [activeTab, setActiveTab] = useState<"profile" | "security" | "notifications" | "api" | "danger">("profile")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [message, setMessage] = useState<{type: 'success'|'error', text: string} | null>(null)
  
  const router = useRouter()
  const supabase = createClient()

  const handleProfileSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsSubmitting(true)
    setMessage(null)
    const formData = new FormData(e.currentTarget)
    const res = await updateProfile(formData)
    if (res.error) setMessage({ type: 'error', text: res.error })
    else setMessage({ type: 'success', text: "Profile updated successfully." })
    setIsSubmitting(false)
  }

  const handlePasswordSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsSubmitting(true)
    setMessage(null)
    const formData = new FormData(e.currentTarget)
    const newPass = formData.get("password") as string
    const confirmPass = formData.get("confirmPassword") as string
    if (newPass !== confirmPass) {
      setMessage({ type: 'error', text: "Passwords do not match." })
      setIsSubmitting(false)
      return
    }
    const res = await updatePassword(formData)
    if (res.error) setMessage({ type: 'error', text: res.error })
    else {
      setMessage({ type: 'success', text: "Password updated successfully." })
      e.currentTarget.reset()
    }
    setIsSubmitting(false)
  }

  const handleDeleteAccount = async () => {
    const confirmInput = window.prompt("To permanently delete your account and all data, type 'DELETE' below:")
    if (confirmInput !== 'DELETE') {
      return
    }
    
    setIsSubmitting(true)
    const res = await deleteAccount()
    if (res?.error) {
      alert(res.error)
      setIsSubmitting(false)
    } else {
      await supabase.auth.signOut()
      router.push("/goodbye")
    }
  }

  const tabs: { id: "profile" | "security" | "notifications" | "api" | "danger", label: string, icon: any, danger?: boolean }[] = [
    { id: "profile", label: "Profile", icon: User },
    { id: "security", label: "Security", icon: Lock },
    { id: "notifications", label: "Notifications", icon: Bell },
    { id: "api", label: "API Usage", icon: BarChart3 },
    { id: "danger", label: "Danger Zone", icon: ShieldAlert, danger: true }
  ]

  return (
    <div className="flex flex-col lg:flex-row gap-12 w-full animate-fade-in">
      {/* Sidebar Navigation */}
      <div className="w-full lg:w-[240px] flex-shrink-0">
        <div className="sticky top-24">
          
          <div className="mb-6 px-3">
            <h2 className="text-[20px] font-semibold text-[#111827] mb-2" style={{ fontFamily: 'var(--font-heading)' }}>Settings</h2>
          </div>

          <nav className="space-y-0.5">
            {tabs.map(tab => {
              const Icon = tab.icon
              const isActive = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  onClick={() => { setActiveTab(tab.id); setMessage(null); }}
                  className={`w-full flex items-center justify-between px-3 py-2 text-[14px] font-medium rounded-lg transition-all ${
                    isActive 
                      ? tab.danger 
                        ? "bg-[#FFF1F2] text-[#E11D48] shadow-sm" 
                        : "bg-[#111827] text-white shadow-md"
                      : tab.danger 
                        ? "text-[#E11D48] hover:bg-[#FFF1F2]" 
                        : "text-[#475569] hover:bg-[#F1F5F9] hover:text-[#111827]"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className={`w-4 h-4 ${isActive && !tab.danger ? 'text-white' : ''}`} />
                    {tab.label}
                  </div>
                </button>
              )
            })}
          </nav>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 bg-white border border-[#E2E8F0] rounded-2xl p-8 lg:p-10 min-h-[500px] shadow-sm">
        
        {message && (
          <div className={`p-4 rounded-xl mb-8 text-[13px] font-medium flex items-center gap-2 ${message.type === 'success' ? 'bg-[#F0FDF4] text-[#15803D] border border-[#DCFCE7]' : 'bg-[#FEE2E2] text-[#DC2626] border border-[#FECACA]'}`}>
            <div className={`w-1.5 h-1.5 rounded-full ${message.type === 'success' ? 'bg-[#15803D]' : 'bg-[#DC2626]'}`} />
            {message.text}
          </div>
        )}

        {/* PROFILE TAB */}
        {activeTab === "profile" && (
          <div className="animate-fade-in">
            <h2 className="text-[18px] font-semibold mb-6 text-[#111827]" style={{ fontFamily: 'var(--font-heading)' }}>Profile Information</h2>
            <form onSubmit={handleProfileSubmit} className="space-y-6 max-w-md">
              <div>
                <label className="block text-[13px] font-medium text-[#111827] mb-1.5">Email Address</label>
                <input type="email" disabled value={user.email} className="input-premium bg-[#F1F5F9] text-[#94A3B8] cursor-not-allowed" />
                <p className="text-[12px] text-[#94A3B8] mt-2">Your email is managed by your authentication provider.</p>
              </div>
              <div>
                <label className="block text-[13px] font-medium text-[#111827] mb-1.5">Full Name</label>
                <input type="text" name="fullName" defaultValue={careerProfile?.fullName || ""} required className="input-premium" />
              </div>
              <div className="pt-2">
                <button type="submit" disabled={isSubmitting} className="btn-premium h-10 px-6 text-[13px] gap-2">
                  {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        )}

        {/* SECURITY TAB */}
        {activeTab === "security" && (
          <div className="animate-fade-in">
            <h2 className="text-[18px] font-semibold mb-6 text-[#111827]" style={{ fontFamily: 'var(--font-heading)' }}>Change Password</h2>
            <form onSubmit={handlePasswordSubmit} className="space-y-6 max-w-md">
              <div>
                <label className="block text-[13px] font-medium text-[#111827] mb-1.5">New Password</label>
                <input type="password" name="password" required minLength={6} className="input-premium" />
              </div>
              <div>
                <label className="block text-[13px] font-medium text-[#111827] mb-1.5">Confirm New Password</label>
                <input type="password" name="confirmPassword" required minLength={6} className="input-premium" />
              </div>
              <div className="pt-2">
                <button type="submit" disabled={isSubmitting} className="btn-premium h-10 px-6 text-[13px] gap-2">
                  {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  Update Password
                </button>
              </div>
            </form>
          </div>
        )}

        {/* NOTIFICATIONS TAB */}
        {activeTab === "notifications" && (
          <div className="animate-fade-in max-w-xl">
            <h2 className="text-[18px] font-semibold mb-6 text-[#111827]" style={{ fontFamily: 'var(--font-heading)' }}>Notification Preferences</h2>
            <div className="flex items-center justify-between p-5 border border-[#E2E8F0] rounded-xl bg-white shadow-sm">
              <div>
                <h3 className="font-semibold text-[14px] text-[#111827]">Marketing Emails</h3>
                <p className="text-[13px] text-[#64748B] mt-0.5">Receive emails about new features and updates.</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" className="sr-only peer" />
                <div className="w-11 h-6 bg-[#E2E8F0] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-[#CBD5E1] after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#111827]"></div>
              </label>
            </div>
            <p className="text-[12px] text-[#94A3B8] mt-4">* Note: Currently stubbed for MVP.</p>
          </div>
        )}

        {/* API USAGE TAB */}
        {activeTab === "api" && (
          <div className="animate-fade-in">
            <h2 className="text-[18px] font-semibold mb-6 text-[#111827]" style={{ fontFamily: 'var(--font-heading)' }}>API Usage</h2>
            <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden shadow-sm">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E2E8F0] bg-[#FAFAFA] text-[#64748B] uppercase tracking-wider text-[11px] font-semibold">
                    <th className="px-6 py-4">Month</th>
                    <th className="px-6 py-4 text-right">AI Generations</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9]">
                  {initialApiUsage.length === 0 ? (
                    <tr><td colSpan={2} className="px-6 py-8 text-center text-[#94A3B8] text-[13px]">No API usage recorded yet.</td></tr>
                  ) : initialApiUsage.map((usage: any, i: number) => (
                    <tr key={i} className="hover:bg-[#FAFAFA] transition-colors">
                      <td className="px-6 py-4 font-medium text-[#111827] text-[13px]">{usage.month}</td>
                      <td className="px-6 py-4 text-right font-bold text-[#2563EB] font-mono text-[14px]">{usage.count}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* DANGER ZONE TAB */}
        {activeTab === "danger" && (
          <div className="animate-fade-in">
            <h2 className="text-[18px] font-semibold mb-2 text-[#E11D48]" style={{ fontFamily: 'var(--font-heading)' }}>Danger Zone</h2>
            <p className="text-[#64748B] text-[13px] mb-8 max-w-lg leading-relaxed">
              Permanently delete your account and all associated data. This action cannot be undone. 
              All your generated resumes, parsed job descriptions, and career vault data will be wiped immediately.
            </p>
            <div className="p-6 border border-[#FECACA] bg-[#FFF1F2] rounded-xl flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-[14px] text-[#9F1239]">Delete Account</h3>
                <p className="text-[13px] text-[#E11D48] mt-0.5">Permanently erase your data.</p>
              </div>
              <button onClick={handleDeleteAccount} disabled={isSubmitting} className="h-10 px-6 bg-[#E11D48] text-white rounded-lg text-[13px] font-medium hover:bg-[#BE123C] transition-colors shadow-sm disabled:opacity-50">
                {isSubmitting ? "Deleting..." : "Delete Account"}
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  )
}
