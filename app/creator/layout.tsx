import CreatorNav from './creator-nav'

export default function CreatorLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-background">
      <CreatorNav />
      {children}
    </div>
  )
}
