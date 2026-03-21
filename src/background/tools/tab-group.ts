/** Gecko Agent tab group ID — persisted across tool calls within a session */
let geckoGroupId: number | null = null

/** Add a tab to the Gecko Agent tab group, creating it if needed */
export async function addTabToGeckoGroup(tabId: number): Promise<void> {
  try {
    // Check if the group still exists
    if (geckoGroupId !== null) {
      try {
        await chrome.tabGroups.get(geckoGroupId)
      } catch {
        geckoGroupId = null // Group was closed, reset
      }
    }

    // Create group or add to existing
    if (geckoGroupId === null) {
      geckoGroupId = await chrome.tabs.group({ tabIds: [tabId] })
      await chrome.tabGroups.update(geckoGroupId, {
        title: 'Gecko Agent',
        color: 'green',
        collapsed: false,
      })
    } else {
      await chrome.tabs.group({ tabIds: [tabId], groupId: geckoGroupId })
    }
  } catch {
    // Tab grouping failed — non-critical, ignore
  }
}

/** Close all tabs in the Gecko Agent tab group */
export async function closeGeckoGroupTabs(): Promise<void> {
  if (geckoGroupId === null) return
  try {
    await chrome.tabGroups.get(geckoGroupId)
    // Get all tabs in this group
    const tabs = await chrome.tabs.query({ groupId: geckoGroupId })
    const tabIds = tabs.map((t) => t.id).filter((id): id is number => id !== undefined)
    if (tabIds.length > 0) {
      await chrome.tabs.remove(tabIds)
    }
  } catch {
    // Group doesn't exist or tabs already closed
  }
  geckoGroupId = null
}
