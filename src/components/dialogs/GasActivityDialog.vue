<!-- File Name : ./components/dialogs/GasActivityDialog.vue -->


<script setup>
import { computed, ref } from 'vue'
import { useGasActivity } from '../../stores/gasActivityStore.js'

const {
  isDialogVisible,
  isActive,
  activeList,
  runningCount,
  hasError,
  hasRetryableError,
  cancelActivity,
  retryActivity,
  retryAllFailedActivities,
  closeActivityDialog
} = useGasActivity()

const retryingIds = ref(new Set())
const isRetryingAll = ref(false)

const headerTitle = computed(() => {
  if (isActive.value) {
    return runningCount.value > 1
      ? `Sinkronisasi Data (${runningCount.value} proses aktif)`
      : 'Menghubungkan ke Server GAS...'
  }
  return hasError.value ? 'Beberapa Proses Gagal' : 'Sinkronisasi Selesai'
})

const headerIcon = computed(() => {
  if (isActive.value) return 'mdi-cloud-sync-outline'
  return hasError.value ? 'mdi-alert-circle-outline' : 'mdi-check-circle-outline'
})

const headerColor = computed(() => {
  if (isActive.value) return 'primary'
  return hasError.value ? 'error' : 'success'
})

function getStatusIcon(status) {
  if (status === 'loading') return 'mdi-loading'
  if (status === 'error') return 'mdi-close-circle'
  return 'mdi-check-circle'
}

function getStatusColor(status) {
  if (status === 'loading') return 'primary'
  if (status === 'error') return 'error'
  return 'success'
}

async function handleRetryItem(item) {
  if (!item?.id || typeof item.retryFn !== 'function') return

  const next = new Set(retryingIds.value)
  next.add(item.id)
  retryingIds.value = next

  try {
    await retryActivity(item.id)
  } finally {
    const after = new Set(retryingIds.value)
    after.delete(item.id)
    retryingIds.value = after
  }
}

async function handleRetryAll() {
  isRetryingAll.value = true
  try {
    await retryAllFailedActivities()
  } finally {
    isRetryingAll.value = false
  }
}
</script>

<template>
  <v-dialog
    :model-value="isDialogVisible"
    max-width="520"
    persistent
    scrim="rgba(15, 23, 42, 0.45)"
  >
    <v-card rounded="lg" elevation="12" class="gas-activity-card">
      <!-- Top Progress Bar -->
      <v-progress-linear
        :indeterminate="isActive"
        :model-value="isActive ? undefined : 100"
        :color="headerColor"
        height="4"
      />

      <v-card-text class="pa-5">
        <!-- Header Status -->
        <div class="d-flex align-center justify-space-between ga-2 mb-4">
          <div class="d-flex align-center ga-3 overflow-hidden">
            <div class="icon-wrapper" :class="`bg-${headerColor}-lighten-5`">
              <v-icon
                :icon="headerIcon"
                :color="headerColor"
                size="28"
                :class="{ 'pulse-animation': isActive }"
              />
            </div>

            <div class="overflow-hidden">
              <div class="text-subtitle-1 font-weight-bold text-truncate">
                {{ headerTitle }}
              </div>
              <div class="text-caption text-medium-emphasis">
                {{
                  isActive
                    ? 'Mohon tunggu sebentar, atau klik Cancel/Tutup jika nyangkut.'
                    : hasError
                      ? 'Ada permintaan yang gagal. Kamu bisa Retry manual atau Tutup.'
                      : 'Semua permintaan ke Google Apps Script telah selesai.'
                }}
              </div>
            </div>
          </div>

          <v-btn
            icon="mdi-close"
            size="x-small"
            variant="text"
            color="secondary"
            @click="closeActivityDialog"
          />
        </div>

        <!-- Activity List -->
        <div v-if="activeList.length > 0" class="activity-list d-flex flex-column ga-2">
          <div
            v-for="item in activeList"
            :key="item.id"
            class="activity-item d-flex align-start ga-2 pa-2 rounded border"
          >
            <v-icon
              :icon="getStatusIcon(item.status)"
              :color="getStatusColor(item.status)"
              size="18"
              class="mt-0.5 flex-shrink-0"
              :class="{ 'spin-animation': item.status === 'loading' }"
            />

            <div class="flex-grow-1 min-width-0">
              <div class="d-flex align-center justify-space-between ga-2">
                <span class="text-body-2 font-weight-medium text-truncate">
                  {{ item.label }}
                </span>

                <div class="d-flex align-center ga-1 flex-shrink-0">
                  <v-chip
                    v-if="item.maxRetries > 0 && (item.attempt > 0 || item.isRetrying)"
                    size="x-small"
                    :color="item.isRetrying ? 'warning' : 'secondary'"
                    variant="tonal"
                  >
                    Retry {{ item.attempt }}/{{ item.maxRetries }}
                  </v-chip>

                  <v-chip
                    size="x-small"
                    :color="item.method === 'POST' ? 'warning' : 'info'"
                    variant="tonal"
                  >
                    {{ item.method }}
                  </v-chip>
                </div>
              </div>

              <div v-if="item.detail" class="text-caption text-medium-emphasis text-break">
                {{ item.detail }}
              </div>

              <div
                class="activity-message text-caption mt-1 text-break"
                :class="item.status === 'error' ? 'text-error font-weight-medium' : 'text-success'"
              >
                {{ item.message || '\u00A0' }}
              </div>

              <!-- Tombol Cancel saat masih loading -->
              <div
                v-if="item.status === 'loading'"
                class="d-flex justify-end mt-2"
              >
                <v-btn
                  size="x-small"
                  color="error"
                  variant="text"
                  prepend-icon="mdi-cancel"
                  @click="cancelActivity(item.id)"
                >
                  Cancel
                </v-btn>
              </div>

              <!-- Tombol Retry Manual per Item -->
              <div
                v-if="item.status === 'error' && typeof item.retryFn === 'function'"
                class="d-flex justify-end mt-2"
              >
                <v-btn
                  size="x-small"
                  color="primary"
                  variant="tonal"
                  prepend-icon="mdi-refresh"
                  :loading="retryingIds.has(item.id)"
                  :disabled="isActive || isRetryingAll"
                  @click="handleRetryItem(item)"
                >
                  Retry
                </v-btn>
              </div>
            </div>
          </div>
        </div>

        <!-- Footer Actions: selalu tampil kalau ada error atau proses nyangkut -->
        <div v-if="hasError || isActive" class="d-flex justify-end ga-2 mt-4">
          <v-btn
            v-if="!isActive && hasRetryableError"
            size="small"
            color="primary"
            variant="tonal"
            prepend-icon="mdi-refresh"
            :loading="isRetryingAll"
            @click="handleRetryAll"
          >
            Retry Semua Gagal
          </v-btn>

          <v-btn
            size="small"
            color="secondary"
            variant="tonal"
            :disabled="isRetryingAll"
            @click="closeActivityDialog"
          >
            {{ isActive ? 'Tutup & Batalkan' : 'Tutup' }}
          </v-btn>
        </div>
      </v-card-text>
    </v-card>
  </v-dialog>
</template>

<style scoped>
.gas-activity-card {
  overflow: hidden;
  border: 1px solid rgba(0, 0, 0, 0.06);
}

.icon-wrapper {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.activity-list {
  max-height: 300px;
  overflow-y: auto;
}

.activity-item {
  background-color: #f8fafc;
  border-color: #e2e8f0 !important;
}

.activity-message {
  white-space: pre-line;
  line-height: 1.35;
  min-height: calc(1.35em * 3);
  max-height: calc(1.35em * 3);
  overflow-y: auto;
}

.min-width-0 {
  min-width: 0;
}

.spin-animation {
  animation: spin 1s linear infinite;
}

.pulse-animation {
  animation: pulse 1.5s ease-in-out infinite;
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

@keyframes pulse {
  0%,
  100% {
    transform: scale(1);
    opacity: 1;
  }
  50% {
    transform: scale(1.1);
    opacity: 0.75;
  }
}
</style>