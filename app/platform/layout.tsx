import type { ReactNode } from 'react'
import { PlatformNavbar } from '@/components/platform/platform-navbar'

export default function PlatformLayout({
  children,
}: {
  children: ReactNode
}) {
  return (
    <div dir="rtl" className="min-h-screen">
      <PlatformNavbar />

      <div className="min-h-[calc(100vh-4rem)]">
        {children}
      </div>
    </div>
  )
}
