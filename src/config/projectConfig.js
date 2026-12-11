// File Name : ./config/projectConfig.js

// File Name : ./config/projectConfig.js

import { ref } from 'vue'

export const activeProjectID = ref('25-1808')

export const projectOptions = [
  '25-1808',
  '25-1812'
]

export function setActiveProjectID(projectID) {
  if (!projectID) {
    throw new Error('ProjectID tidak boleh kosong')
  }

  activeProjectID.value = projectID
}
