"use client"

import { LogOut } from "lucide-react"
import { logout } from "@/app/actions/auth"

export function LogoutButton() {
  return (
    <form action={logout}>
      <button 
        type="submit" 
        className="p-2 text-[#64748B] hover:text-[#EF4444] transition-colors rounded-md hover:bg-[#FEE2E2]"
        title="Log out"
      >
        <LogOut className="w-4 h-4" />
      </button>
    </form>
  )
}
