import { useEffect } from 'react'
import { useUIStore } from '@/stores/ui-store'
import { useChatStore } from '@/stores/chat-store'
import { useSettingsStore } from '@/stores/settings-store'
import { Header } from './components/layout/header'
import { NavigationTabs } from './components/layout/navigation-tabs'
import { ChatView } from './views/chat-view'
import { SettingsView } from './views/settings-view'
import { OnboardingView } from './views/onboarding-view'
import { HistoryView } from './views/history-view'
import { Toaster } from '@/sidepanel/components/ui/sonner'

/** Root component — routes between onboarding, chat, and settings */
export function App() {
  const { activeView, onboardingCompleted, loadOnboardingState } = useUIStore()
  const loadConversations = useChatStore((s) => s.loadConversations)
  const loadSettings = useSettingsStore((s) => s.loadSettings)

  // Load persisted state on mount
  useEffect(() => {
    loadOnboardingState()
    loadConversations()
    loadSettings()
  }, [loadOnboardingState, loadConversations, loadSettings])

  if (!onboardingCompleted) {
    return (
      <>
        <OnboardingView />
        <Toaster />
      </>
    )
  }

  return (
    <div className="flex flex-col h-screen">
      <Header />
      <main className="flex-1 overflow-hidden">
        {activeView === 'chat' && <ChatView />}
        {activeView === 'history' && <HistoryView />}
        {activeView === 'settings' && <SettingsView />}
      </main>
      <NavigationTabs />
      <Toaster />
    </div>
  )
}
