// File Name : ./composables/useTabManager.js
 
 


import { ref, computed, markRaw } from 'vue'

export function useTabManager(initialTabs = []) {
  const tabs = ref(
    initialTabs.map((t) => ({
      ...t,
      component: markRaw(t.component)
    }))
  )

  const activeTabId = ref(tabs.value[0]?.id || null)

  const activeTab = computed(() =>
    tabs.value.find((t) => t.id === activeTabId.value) || null
  )

  function setActiveTab(id) {
    if (tabs.value.some((t) => t.id === id)) {
      activeTabId.value = id
    }
  }

  function addTab({ id, title, icon = 'mdi-table', component, closable = true, props = {} }) {
    const existing = tabs.value.find((t) => t.id === id)
    if (existing) {
      activeTabId.value = id
      return
    }
    tabs.value.push({
      id,
      title,
      icon,
      component: markRaw(component),
      closable,
      props
    })
    activeTabId.value = id
  }

  function removeTab(id) {
    const index = tabs.value.findIndex((t) => t.id === id)
    if (index === -1) return

    const wasActive = activeTabId.value === id
    tabs.value.splice(index, 1)

    if (wasActive && tabs.value.length > 0) {
      const nextTab = tabs.value[Math.max(0, index - 1)]
      activeTabId.value = nextTab.id
    }
  }

  return {
    tabs,
    activeTabId,
    activeTab,
    setActiveTab,
    addTab,
    removeTab
  }
}