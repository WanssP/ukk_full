<template>
  <div>
    <!-- Navbar -->
   <nav class="navbar navbar-expand-lg navbar-light bg-light">
      <div class="container">
        <router-link to="/dashboard" class="navbar-brand d-flex align-items-center">
          <img src="/src/assets/logo.svg" alt="Logo" style="height: 60px;">
          <span class="ms-0">VokasiRead</span>
        </router-link>
        
        <button class="navbar-toggler" type="button" @click="showNavbar = !showNavbar">
          <span class="navbar-toggler-icon"></span>
        </button>
        
        <div class="collapse navbar-collapse" :class="{ show: showNavbar }" id="navbarNav">
          <ul class="navbar-nav mx-auto">
            <li class="nav-item">
              <router-link to="/dashboard" class="nav-link" :class="{ active: $route.path === '/dashboard' }">
                <i class="bi bi-speedometer2"></i> Dashboard
              </router-link>
            </li>
            <li class="nav-item">
              <router-link to="/admin-books" class="nav-link" :class="{ active: $route.path === '/admin-books' }">
                <i class="bi bi-book"></i> Books
              </router-link>
            </li>
            <li class="nav-item">
              <router-link to="/admin-transactions" class="nav-link" :class="{ active: $route.path === '/admin-transactions' }">
                <i class="bi bi-arrow-left-right"></i> Transactions
              </router-link>
            </li>
            <li v-if="user && user.role === 'admin'" class="nav-item">
              <router-link to="/appdata" class="nav-link" :class="{ active: $route.path === '/appdata' }">
                <i class="bi bi-gear"></i> App Data
              </router-link>
            </li>
          </ul>
          
          <!-- User info dan Logout button -->
          <ul class="navbar-nav" v-if="user">
            <li class="nav-item">
              <span class="nav-link">
                <i class="bi bi-person-circle"></i> {{ user.username }}
              </span>
            </li>
            <li class="nav-item">
              <button class="btn btn-outline-danger btn-sm ms-2" @click="logout">
                <i class="bi bi-box-arrow-right"></i> Logout
              </button>
            </li>
          </ul>
        </div>
      </div>
    </nav>


    <div class="container py-5">
      <!-- Page Header -->
      <div class="page-header mb-5">
        <div class="row align-items-center">
          <div class="col-lg-8">
            <h1 class="page-title">
              <i class="bi bi-gear-fill me-3"></i>Application Settings
            </h1>
            <p class="page-subtitle">
              Manage system configuration and parameters
            </p>
          </div>
          <div class="col-lg-4 text-lg-end">
            <div class="settings-badge">
              <i class="bi bi-shield-check me-2"></i>
              Admin Access
            </div>
          </div>
        </div>
      </div>

      <!-- Loading State -->
      <div v-if="loading" class="text-center py-5">
        <div class="spinner-border" style="color: #2D9966;" role="status"></div>
        <p class="mt-3 text-muted">Loading settings...</p>
      </div>

      <!-- Settings Table -->
      <div v-else class="settings-card">
        <div class="settings-card-header">
          <h5 class="mb-0">
            <i class="bi bi-sliders me-2"></i>System Configuration
          </h5>
          <span class="badge bg-primary">{{ appData.length }} Settings</span>
        </div>
        
        <div class="table-responsive">
          <table class="table settings-table">
            <thead>
              <tr>
                <th width="25%">
                  <i class="bi bi-key me-2"></i>Setting Key
                </th>
                <th width="20%">
                  <i class="bi bi-input-cursor me-2"></i>Value
                </th>
                <th width="40%">
                  <i class="bi bi-info-circle me-2"></i>Description
                </th>
                <th width="15%" class="text-center">
                  <i class="bi bi-tools me-2"></i>Actions
                </th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="item in appData" :key="item.key_name" class="setting-row">
                <td>
                  <div class="setting-key">
                    <i class="bi bi-tag-fill me-2"></i>
                    <code>{{ item.key_name }}</code>
                  </div>
                </td>
                <td>
                  <input 
                    v-if="editingKey === item.key_name" 
                    type="text" 
                    class="form-control modern-input" 
                    v-model="editValue"
                    @keyup.enter="saveAppData(item.key_name)"
                    @keyup.esc="cancelEdit"
                    ref="editInput"
                  >
                  <div v-else class="setting-value">
                    <strong>{{ item.key_value }}</strong>
                  </div>
                </td>
                <td>
                  <span class="setting-description">{{ item.description }}</span>
                </td>
                <td class="text-center">
                  <div v-if="editingKey === item.key_name" class="btn-group-sm">
                    <button 
                      class="btn btn-sm btn-success me-2"
                      @click="saveAppData(item.key_name)"
                      :disabled="saving"
                    >
                      <span v-if="saving" class="spinner-border spinner-border-sm me-1"></span>
                      <i v-else class="bi bi-check-lg me-1"></i>
                      Save
                    </button>
                    <button 
                      class="btn btn-sm btn-outline-secondary"
                      @click="cancelEdit"
                      :disabled="saving"
                    >
                      <i class="bi bi-x-lg me-1"></i>
                      Cancel
                    </button>
                  </div>
                  <button 
                    v-else
                    class="btn btn-sm btn-warning"
                    @click="startEdit(item)"
                  >
                    <i class="bi bi-pencil-fill me-1"></i>
                    Edit
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Empty State -->
        <div v-if="appData.length === 0" class="empty-state p-5">
          <div class="empty-icon">
            <i class="bi bi-inbox"></i>
          </div>
          <h5 class="empty-title">No Settings Found</h5>
          <p class="empty-text">There are no application settings configured yet.</p>
        </div>
      </div>

      <!-- Info Panel -->
      <div class="info-panel mt-4">
        <div class="row g-3">
          <div class="col-md-4">
            <div class="info-card">
              <div class="info-icon bg-primary">
                <i class="bi bi-lightning-charge-fill"></i>
              </div>
              <div class="info-content">
                <h6>Quick Edit</h6>
                <p>Press Enter to save, Esc to cancel</p>
              </div>
            </div>
          </div>
          <div class="col-md-4">
            <div class="info-card">
              <div class="info-icon bg-warning">
                <i class="bi bi-exclamation-triangle-fill"></i>
              </div>
              <div class="info-content">
                <h6>Be Careful</h6>
                <p>Changes affect system behavior</p>
              </div>
            </div>
          </div>
          <div class="col-md-4">
            <div class="info-card">
              <div class="info-icon bg-success">
                <i class="bi bi-shield-check"></i>
              </div>
              <div class="info-content">
                <h6>Admin Only</h6>
                <p>Only admins can modify settings</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Toast Notification -->
    <div class="toast-container position-fixed bottom-0 end-0 p-3" style="z-index:9999;">
      <div ref="toastRef" class="toast align-items-center border-0" :class="toastClass" role="alert">
        <div class="d-flex">
          <div class="toast-body fw-500">
            <i :class="toastIcon" class="me-2"></i>{{ toastMessage }}
          </div>
          <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import axios from 'axios'
import { Toast } from 'bootstrap'

export default {
  name: 'AppData',
  data() {
    return {
      showNavbar: false,
      user: JSON.parse(localStorage.getItem('user') || '{}'),
      appData: [],
      editingKey: null,
      editValue: '',
      loading: true,
      saving: false,
      toastInstance: null,
      toastMessage: '',
      toastClass: 'text-bg-success',
      toastIcon: 'bi bi-check-circle-fill'
    }
  },
  mounted() {
    // Check if user is admin
    if (!this.user || this.user.role !== 'admin') {
      this.showToast('Unauthorized access. Admin only.', 'error')
      this.$router.push('/dashboard')
      return
    }
    
    this.fetchAppData()
    this.toastInstance = new Toast(this.$refs.toastRef, { delay: 4000 })
  },
  methods: {
    fetchAppData() {
      this.loading = true
      axios.get('http://localhost:3000/api/appdata')
        .then(response => {
          this.appData = response.data
        })
        .catch(error => {
          this.showToast('Failed to load settings: ' + error.message, 'error')
        })
        .finally(() => {
          this.loading = false
        })
    },
    startEdit(item) {
      this.editingKey = item.key_name
      this.editValue = item.key_value
      
      // Focus input setelah render
      this.$nextTick(() => {
        if (this.$refs.editInput && this.$refs.editInput[0]) {
          this.$refs.editInput[0].focus()
          this.$refs.editInput[0].select()
        }
      })
    },
    cancelEdit() {
      this.editingKey = null
      this.editValue = ''
    },
    saveAppData(key) {
      if (!this.editValue.trim()) {
        this.showToast('Value cannot be empty', 'error')
        return
      }

      this.saving = true
      const token = localStorage.getItem('token')
      
      axios.put(`http://localhost:3000/api/appdata/${key}`, {
        key_value: this.editValue
      }, {
        headers: { Authorization: token }
      })
        .then(() => {
          this.cancelEdit()
          this.fetchAppData()
          this.showToast('Setting updated successfully!', 'success')
        })
        .catch(error => {
          this.showToast('Error saving setting: ' + (error.response?.data?.error || error.message), 'error')
        })
        .finally(() => {
          this.saving = false
        })
    },
    showToast(message, type = 'success') {
      this.toastMessage = message
      this.toastClass = type === 'success' ? 'text-bg-success' : 'text-bg-danger'
      this.toastIcon = type === 'success' ? 'bi bi-check-circle-fill' : 'bi bi-x-circle-fill'
      this.toastInstance.show()
    },
    logout() {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      this.$router.push('/login')
    }
  }
}
</script>

<style scoped>
/* ===== SETTINGS BADGE ===== */
.settings-badge {
  display: inline-flex;
  align-items: center;
  padding: 10px 20px;
  background: linear-gradient(135deg, #2D9966 0%, #1f6b47 100%);
  color: white;
  border-radius: 12px;
  font-weight: 600;
  font-size: 0.9rem;
}

/* ===== SETTINGS CARD ===== */
.settings-card {
  background: white;
  border-radius: 16px;
  box-shadow: 0 2px 12px rgba(0,0,0,0.08);
  overflow: hidden;
}

.settings-card-header {
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
  padding: 20px 24px;
  border-bottom: 2px solid #dee2e6;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.settings-card-header h5 {
  color: #2c3e50;
  font-weight: 700;
  display: flex;
  align-items: center;
}

/* ===== SETTINGS TABLE ===== */
.settings-table {
  margin: 0;
}

.settings-table thead {
  background: #f8f9fa;
  border-bottom: 2px solid #dee2e6;
}

.settings-table thead th {
  padding: 16px 20px;
  font-weight: 700;
  color: #495057;
  font-size: 0.9rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  border: none;
}

.setting-row {
  transition: all 0.2s ease;
  border-bottom: 1px solid #f1f3f5;
}

.setting-row:hover {
  background: #f8f9fa;
}

.setting-row td {
  padding: 16px 20px;
  vertical-align: middle;
}

/* ===== SETTING KEY ===== */
.setting-key {
  display: flex;
  align-items: center;
  font-family: 'Courier New', monospace;
}

.setting-key code {
  background: linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%);
  color: #1565c0;
  padding: 6px 12px;
  border-radius: 6px;
  font-size: 0.85rem;
  font-weight: 600;
}

/* ===== SETTING VALUE ===== */
.setting-value {
  display: flex;
  align-items: center;
  gap: 8px;
}

.setting-value strong {
  color: #2D9966;
  font-size: 1.1rem;
  font-weight: 700;
}

/* ===== SETTING DESCRIPTION ===== */
.setting-description {
  color: #6c757d;
  font-size: 0.9rem;
  line-height: 1.5;
}

/* ===== INFO PANEL ===== */
.info-panel {
  margin-top: 30px;
}

.info-card {
  background: white;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.06);
  transition: all 0.3s ease;
}

.info-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
}

.info-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  color: white;
  flex-shrink: 0;
}

.info-icon.bg-primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.info-icon.bg-warning {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}

.info-icon.bg-success {
  background: linear-gradient(135deg, #2D9966 0%, #1f6b47 100%);
}

.info-content h6 {
  margin: 0;
  font-weight: 700;
  color: #2c3e50;
  font-size: 0.95rem;
}

.info-content p {
  margin: 0;
  color: #6c757d;
  font-size: 0.85rem;
}

/* ===== EMPTY STATE ===== */
.empty-state {
  text-align: center;
  padding: 60px 20px;
}

.empty-icon {
  font-size: 4rem;
  color: #dee2e6;
  margin-bottom: 20px;
}

.empty-title {
  color: #495057;
  font-weight: 700;
  margin-bottom: 8px;
}

.empty-text {
  color: #6c757d;
  margin: 0;
}

/* ===== RESPONSIVE ===== */
@media (max-width: 768px) {
  .settings-card-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .settings-table {
    font-size: 0.85rem;
  }
  
  .settings-table thead th,
  .setting-row td {
    padding: 12px 10px;
  }
  
  .info-card {
    padding: 16px;
  }
  
  .info-icon {
    width: 40px;
    height: 40px;
    font-size: 1.2rem;
  }
}
</style>