"use client"

import { useState } from "react"
import { Navigation } from "@/components/navigation"
import { ThemeToggle } from "@/components/theme-toggle"
import { ThemeProvider } from "next-themes"

// Import tab components (will be created in next tasks)
import { OverviewTab } from "@/components/tabs/overview-tab"
import { CitizenTab } from "@/components/tabs/citizen-tab"
import { OfficerTab } from "@/components/tabs/officer-tab"

export default function HomePage() {
  const [activeTab, setActiveTab] = useState("overview")

  const renderActiveTab = () => {
    switch (activeTab) {
      case "overview":
        return <OverviewTab />
      case "citizen":
        return <CitizenTab />
      case "officer":
        return <OfficerTab />
    }
  }

  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
      <div className="min-h-screen bg-background">
        <ThemeToggle />
        <Navigation activeTab={activeTab} onTabChange={setActiveTab} />
        <main className="container mx-auto px-4 py-8">{renderActiveTab()}</main>
        <footer className="border-t border-border bg-card mt-16">
          <div className="container mx-auto px-4 py-6 text-center text-sm text-muted-foreground">
            Ministry of Social Justice & Empowerment · Samajik Nyay Aur Shashaktikaran Vibhag
          </div>
        </footer>
      </div>
    </ThemeProvider>
  )
}
