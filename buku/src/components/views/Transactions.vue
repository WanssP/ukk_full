<template>
  <div>
    <!-- Navbar -->
    <nav class="navbar navbar-user navbar-expand-lg">
      <div class="container">
        <router-link to="/dashboard" class="navbar-brand d-flex align-items-center">
          <img src="/src/assets/logo.svg" alt="Logo" style="height: 60px;">
          <span class="ms-0">VokasiRead</span>
        </router-link>

        <button class="navbar-toggler border-0" type="button" @click="showNavbar = !showNavbar">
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
              <router-link to="/books" class="nav-link" :class="{ active: $route.path === '/books' }">
                <i class="bi bi-book"></i> Books
              </router-link>
            </li>
            <li class="nav-item">
              <router-link to="/transactions" class="nav-link" :class="{ active: $route.path === '/transactions' }">
                <i class="bi bi-arrow-left-right"></i> Transactions
              </router-link>
            </li>
            <li v-if="user && user.role === 'admin'" class="nav-item">
              <router-link to="/appdata" class="nav-link" :class="{ active: $route.path === '/appdata' }">
                <i class="bi bi-gear"></i> App Data
              </router-link>
            </li>
          </ul>

          <ul class="navbar-nav ms-auto" v-if="user">
            <li class="nav-item">
              <span class="nav-link user-badge">
                <i class="bi bi-person-circle me-1"></i> {{ user.username }}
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
      <div class="welcome-section mb-5">
        <div class="row align-items-center">
          <div class="col-lg-8">
            <h2 class="page-title">
              <i class="bi bi-arrow-left-right me-2"></i>
              {{ user.role === 'admin' ? 'Kelola Transaksi' : 'Riwayat Transaksi' }}
            </h2>
            <p class="welcome-subtitle">
              {{ user.role === 'admin' ? 'Kelola peminjaman dan pengembalian buku' : 'Lihat dan kelola transaksi peminjaman kamu' }}
            </p>
          </div>
        </div>
      </div>

      <!-- Stats -->
      <div class="row g-3 mb-5">
        <div class="col-6 col-md-3">
          <div class="stats-card card-user-borrowed">
            <div class="stats-icon"><i class="bi bi-hourglass-split"></i></div>
            <div class="stats-content">
              <p class="stats-label">Pending</p>
              <h2 class="stats-value">{{ countByStatus('pending') }}</h2>
            </div>
            <div class="stats-decoration"></div>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <div class="stats-card card-primary-gradient">
            <div class="stats-icon"><i class="bi bi-book-fill"></i></div>
            <div class="stats-content">
              <p class="stats-label">Dipinjam</p>
              <h2 class="stats-value">{{ countByStatus('borrowed') }}</h2>
            </div>
            <div class="stats-decoration"></div>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <div class="stats-card card-warning-gradient">
            <div class="stats-icon"><i class="bi bi-arrow-return-left"></i></div>
            <div class="stats-content">
              <p class="stats-label">Minta Kembali</p>
              <h2 class="stats-value">{{ countByStatus('return_requested') }}</h2>
            </div>
            <div class="stats-decoration"></div>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <div class="stats-card card-user-returned">
            <div class="stats-icon"><i class="bi bi-check-circle-fill"></i></div>
            <div class="stats-content">
              <p class="stats-label">Dikembalikan</p>
              <h2 class="stats-value">{{ countByStatus('returned') }}</h2>
            </div>
            <div class="stats-decoration"></div>
          </div>
        </div>
      </div>

      <!-- Filter -->
      <div class="modern-card mb-4">
        <div class="modern-card-body">
          <div class="row g-3 align-items-center">
            <div class="col-md-4">
              <div class="search-box">
                <i class="bi bi-search search-icon"></i>
                <input
                  type="text"
                  class="form-control search-input"
                  placeholder="Cari buku atau pengguna..."
                  v-model="searchQuery"
                >
              </div>
            </div>
            <div class="col-md-3">
              <select class="form-select filter-select" v-model="statusFilter">
                <option value="">Semua Status</option>
                <option value="pending">Pending</option>
                <option value="borrowed">Dipinjam</option>
                <option value="return_requested">Minta Dikembalikan</option>
                <option value="returned">Dikembalikan</option>
                <option value="rejected">Ditolak</option>
              </select>
            </div>
            <div class="col-md-3">
              <div class="results-info">
                <i class="bi bi-list-ul me-2"></i>
                {{ filteredTransactions.length }} transaksi
              </div>
            </div>
            <div class="col-md-2 text-end">
              <button class="btn btn-feature btn-sm" @click="fetchTransactions">
                <i class="bi bi-arrow-clockwise me-1"></i> Refresh
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Tabel -->
      <div class="modern-card">
        <div class="modern-card-header d-flex justify-content-between align-items-center">
          <h5 class="mb-0">
            <i class="bi bi-table me-2"></i>Daftar Transaksi
          </h5>
          <!-- Legend Status -->
          <div class="d-flex gap-2 flex-wrap">
            <span class="status-badge status-pending">Pending</span>
            <span class="status-badge status-borrowed">Dipinjam</span>
            <span class="status-badge status-return-req">Minta Kembali</span>
            <span class="status-badge status-returned">Dikembalikan</span>
            <span class="status-badge status-rejected">Ditolak</span>
          </div>
        </div>
        <div class="modern-card-body p-0">
          <!-- Loading -->
          <div v-if="loading" class="text-center py-5">
            <div class="spinner-border" style="color:#2D9966;"></div>
            <p class="mt-3 text-muted">Memuat transaksi...</p>
          </div>

          <!-- Empty -->
          <div v-else-if="filteredTransactions.length === 0" class="empty-state">
            <div class="empty-icon"><i class="bi bi-inbox"></i></div>
            <h5 class="empty-title">Tidak ada transaksi</h5>
            <p class="empty-text">Belum ada data transaksi yang sesuai filter.</p>
          </div>

          <!-- Table -->
          <div v-else class="table-responsive">
            <table class="modern-table">
              <thead>
                <tr>
                  <th>No</th>
                  <th>Buku</th>
                  <th v-if="user.role === 'admin'">Pengguna</th>
                  <th>Kelas</th>
                  <th>Tgl Pinjam</th>
                  <th>Batas Kembali</th>
                  <th>Tgl Kembali</th>
                  <th>Status</th>
                  <th>Denda</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(trx, index) in filteredTransactions" :key="trx.id">
                  <td>{{ index + 1 }}</td>
                  <td>
                    <div class="book-info">
                      <i class="bi bi-book-fill me-2" style="color:#4e411b;"></i>
                      <strong>{{ trx.book_title }}</strong>
                    </div>
                  </td>
                  <td v-if="user.role === 'admin'">
                    <div class="user-info">
                      <i class="bi bi-person-fill me-2" style="color:#2D9966;"></i>
                      {{ trx.username }}
                    </div>
                  </td>
                  <td>
                    <span class="kelas-badge">{{ trx.kelas || '-' }}</span>
                  </td>
                  <td>{{ formatDate(trx.borrow_date) }}</td>
                  <td>
                    <span :class="getDueDateClass(trx)">
                      {{ formatDate(trx.due_date) }}
                    </span>
                  </td>
                  <td>{{ trx.return_date ? formatDate(trx.return_date) : '-' }}</td>
                  <td>
                    <span class="status-badge" :class="getStatusClass(trx.status)">
                      {{ getStatusLabel(trx.status) }}
                    </span>
                  </td>
                  <td>
                    <span :class="trx.fine > 0 ? 'text-danger fw-bold' : 'text-muted'">
                      {{ trx.fine > 0 ? 'Rp ' + trx.fine.toLocaleString('id-ID') : '-' }}
                    </span>
                  </td>
                  <td>
                    <div class="d-flex gap-1 flex-wrap">

                      <!-- USER: Tombol Request Return (status borrowed) -->
                      <button
                        v-if="trx.status === 'borrowed' && user.role === 'user' && trx.user_id === user.id"
                        class="btn btn-sm btn-request-return"
                        @click="requestReturn(trx.id)"
                        :disabled="loadingAction === trx.id"
                      >
                        <span v-if="loadingAction === trx.id" class="spinner-border spinner-border-sm me-1"></span>
                        <i v-else class="bi bi-arrow-return-left me-1"></i>
                        Ajukan Kembali
                      </button>

                      <!-- USER: Status menunggu konfirmasi admin -->
                      <span
                        v-if="trx.status === 'return_requested' && user.role === 'user'"
                        class="btn btn-sm btn-waiting"
                        style="cursor:default;"
                      >
                        <i class="bi bi-hourglass-split me-1"></i>
                        Menunggu Admin
                      </span>

                      <!-- ADMIN: Approve pending -->
                      <button
                        v-if="trx.status === 'pending' && user.role === 'admin'"
                        class="btn btn-sm btn-approve"
                        @click="approveTransaction(trx.id)"
                        :disabled="loadingAction === trx.id"
                      >
                        <span v-if="loadingAction === trx.id" class="spinner-border spinner-border-sm me-1"></span>
                        <i v-else class="bi bi-check-circle me-1"></i>
                        Setujui
                      </button>

                      <!-- ADMIN: Reject pending -->
                      <button
                        v-if="trx.status === 'pending' && user.role === 'admin'"
                        class="btn btn-sm btn-reject"
                        @click="openRejectModal(trx)"
                        :disabled="loadingAction === trx.id"
                      >
                        <i class="bi bi-x-circle me-1"></i>
                        Tolak
                      </button>

                      <!-- ADMIN: Confirm Return (return_requested) -->
                      <button
                        v-if="trx.status === 'return_requested' && user.role === 'admin'"
                        class="btn btn-sm btn-confirm-return"
                        @click="confirmReturn(trx.id)"
                        :disabled="loadingAction === trx.id"
                      >
                        <span v-if="loadingAction === trx.id" class="spinner-border spinner-border-sm me-1"></span>
                        <i v-else class="bi bi-check2-all me-1"></i>
                        Konfirmasi Kembali
                      </button>

                      <!-- ADMIN: Delete -->
                      <button
                        v-if="user.role === 'admin'"
                        class="btn btn-sm btn-hapus"
                        @click="deleteTransaction(trx.id)"
                        :disabled="loadingAction === trx.id"
                      >
                        <i class="bi bi-trash me-1"></i>
                        Hapus
                      </button>

                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal Reject -->
    <div class="modal fade" id="rejectModal" tabindex="-1" ref="rejectModalRef">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content modern-modal">
          <div class="modal-header modern-modal-header">
            <div class="d-flex align-items-center gap-3">
              <div class="modal-buku-icon" style="background:rgba(255,255,255,0.2);">
                <i class="bi bi-x-circle-fill"></i>
              </div>
              <div>
                <h5 class="modal-title mb-0 fw-bold">Tolak Peminjaman</h5>
                <small style="opacity:0.75;">{{ rejectTarget?.book_title }}</small>
              </div>
            </div>
            <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
          </div>
          <div class="modal-body p-4">
            <label class="modern-label mb-2">
              <i class="bi bi-chat-left-text me-2"></i>Alasan Penolakan
            </label>
            <textarea
              class="form-control modern-input"
              rows="3"
              placeholder="Tuliskan alasan penolakan peminjaman..."
              v-model="rejectReason"
            ></textarea>
          </div>
          <div class="modal-footer modern-modal-footer">
            <button type="button" class="btn btn-outline-lp" data-bs-dismiss="modal">
              <i class="bi bi-x me-1"></i> Batal
            </button>
            <button
              type="button"
              class="btn btn-hapus px-4"
              @click="rejectTransaction"
              :disabled="!rejectReason.trim() || loadingAction"
            >
              <span v-if="loadingAction" class="spinner-border spinner-border-sm me-2"></span>
              <i v-else class="bi bi-x-circle me-1"></i>
              Tolak Peminjaman
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal Konfirmasi Denda -->
    <div class="modal fade" id="fineModal" tabindex="-1" ref="fineModalRef">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content modern-modal">
          <div class="modal-header" style="background:linear-gradient(135deg,#2D9966,#1a5f3f);color:#fff;border:none;">
            <div class="d-flex align-items-center gap-3">
              <div class="modal-buku-icon" style="background:rgba(255,255,255,0.2);">
                <i class="bi bi-check2-all"></i>
              </div>
              <div>
                <h5 class="modal-title mb-0 fw-bold">Pengembalian Berhasil</h5>
                <small style="opacity:0.75;">Buku telah dikonfirmasi kembali</small>
              </div>
            </div>
            <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
          </div>
          <div class="modal-body p-4 text-center">
            <div v-if="fineAmount > 0">
              <div class="fine-icon mb-3">
                <i class="bi bi-exclamation-triangle-fill text-warning" style="font-size:3rem;"></i>
              </div>
              <h5 class="fw-bold text-danger mb-2">Ada Denda Keterlambatan!</h5>
              <p class="text-muted mb-3">Buku dikembalikan melewati batas waktu.</p>
              <div class="fine-amount-box">
                <p class="fine-label">Total Denda</p>
                <h3 class="fine-value">Rp {{ fineAmount.toLocaleString('id-ID') }}</h3>
              </div>
              <p class="text-muted mt-3" style="font-size:0.85rem;">
                Pastikan pengguna membayar denda sebelum meminjam buku berikutnya.
              </p>
            </div>
            <div v-else>
              <div class="mb-3">
                <i class="bi bi-check-circle-fill text-success" style="font-size:3rem;"></i>
              </div>
              <h5 class="fw-bold text-success mb-2">Pengembalian Tepat Waktu!</h5>
              <p class="text-muted">Buku dikembalikan tanpa denda.</p>
            </div>
          </div>
          <div class="modal-footer modern-modal-footer justify-content-center">
            <button type="button" class="btn btn-feature px-5" data-bs-dismiss="modal">
              <i class="bi bi-check me-1"></i> Selesai
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Toast -->
    <div class="toast-container position-fixed bottom-0 end-0 p-3" style="z-index:9999;">
      <div ref="toastRef" class="toast align-items-center border-0" :class="toastClass" role="alert">
        <div class="d-flex">
          <div class="toast-body">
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
import { Modal, Toast } from 'bootstrap'

export default {
  name: 'Transactions',
  data() {
    return {
      user: JSON.parse(localStorage.getItem('user') || '{}'),
      transactions: [],
      statusFilter: '',
      searchQuery: '',
      showNavbar: false,
      loading: false,
      loadingAction: null,
      rejectModalInstance: null,
      fineModalInstance: null,
      toastInstance: null,
      rejectTarget: null,
      rejectReason: '',
      fineAmount: 0,
      toastMessage: '',
      toastClass: 'text-bg-success',
      toastIcon: 'bi bi-check-circle-fill'
    }
  },
  computed: {
    filteredTransactions() {
      let data = this.transactions
      if (this.statusFilter) {
        data = data.filter(t => t.status === this.statusFilter)
      }
      if (this.searchQuery) {
        const q = this.searchQuery.toLowerCase()
        data = data.filter(t =>
          t.book_title?.toLowerCase().includes(q) ||
          t.username?.toLowerCase().includes(q) ||
          t.kelas?.toLowerCase().includes(q)
        )
      }
      return data
    }
  },
  mounted() {
    this.fetchTransactions()
    this.rejectModalInstance = new Modal(this.$refs.rejectModalRef)
    this.fineModalInstance = new Modal(this.$refs.fineModalRef)
    this.toastInstance = new Toast(this.$refs.toastRef, { delay: 4000 })
  },
  methods: {
    fetchTransactions() {
      this.loading = true
      axios.get('http://localhost:3000/api/transactions', {
        headers: { Authorization: localStorage.getItem('token') }
      })
        .then(res => { this.transactions = res.data })
        .catch(() => { this.showToast('Gagal memuat transaksi', 'error') })
        .finally(() => { this.loading = false })
    },

    // USER: Ajukan pengembalian ke admin
    async requestReturn(id) {
      if (!confirm('Ajukan pengembalian buku ini ke admin?')) return
      this.loadingAction = id
      try {
        await axios.put(
          `http://localhost:3000/api/transactions/${id}/request-return`,
          {},
          { headers: { Authorization: localStorage.getItem('token') } }
        )
        this.showToast('Permintaan pengembalian berhasil dikirim! Menunggu konfirmasi admin.', 'success')
        this.fetchTransactions()
      } catch (err) {
        this.showToast(err.response?.data?.error || 'Gagal mengajukan pengembalian', 'error')
      } finally {
        this.loadingAction = null
      }
    },

    // ADMIN: Approve peminjaman pending
    async approveTransaction(id) {
      if (!confirm('Setujui peminjaman ini?')) return
      this.loadingAction = id
      try {
        await axios.put(
          `http://localhost:3000/api/transactions/${id}/approve`,
          {},
          { headers: { Authorization: localStorage.getItem('token') } }
        )
        this.showToast('Peminjaman berhasil disetujui!', 'success')
        this.fetchTransactions()
      } catch (err) {
        this.showToast(err.response?.data?.error || 'Gagal menyetujui peminjaman', 'error')
      } finally {
        this.loadingAction = null
      }
    },

    // ADMIN: Buka modal reject
    openRejectModal(trx) {
      this.rejectTarget = trx
      this.rejectReason = ''
      this.rejectModalInstance.show()
    },

    // ADMIN: Reject peminjaman
    async rejectTransaction() {
      if (!this.rejectReason.trim()) return
      this.loadingAction = this.rejectTarget.id
      try {
        await axios.put(
          `http://localhost:3000/api/transactions/${this.rejectTarget.id}/reject`,
          { reason: this.rejectReason },
          { headers: { Authorization: localStorage.getItem('token') } }
        )
        this.rejectModalInstance.hide()
        this.showToast('Peminjaman berhasil ditolak.', 'success')
        this.fetchTransactions()
      } catch (err) {
        this.showToast(err.response?.data?.error || 'Gagal menolak peminjaman', 'error')
      } finally {
        this.loadingAction = null
      }
    },

    // ADMIN: Konfirmasi pengembalian
    async confirmReturn(id) {
      if (!confirm('Konfirmasi pengembalian buku ini?')) return
      this.loadingAction = id
      try {
        const res = await axios.put(
          `http://localhost:3000/api/transactions/${id}/confirm-return`,
          {},
          { headers: { Authorization: localStorage.getItem('token') } }
        )
        this.fineAmount = res.data.fine || 0
        this.fetchTransactions()
        this.fineModalInstance.show()
      } catch (err) {
        this.showToast(err.response?.data?.error || 'Gagal mengkonfirmasi pengembalian', 'error')
      } finally {
        this.loadingAction = null
      }
    },

    // ADMIN: Hapus transaksi
    async deleteTransaction(id) {
      if (!confirm('Hapus transaksi ini secara permanen?')) return
      this.loadingAction = id
      try {
        await axios.delete(
          `http://localhost:3000/api/transactions/${id}`,
          { headers: { Authorization: localStorage.getItem('token') } }
        )
        this.showToast('Transaksi berhasil dihapus.', 'success')
        this.fetchTransactions()
      } catch (err) {
        this.showToast(err.response?.data?.error || 'Gagal menghapus transaksi', 'error')
      } finally {
        this.loadingAction = null
      }
    },

    countByStatus(status) {
      return this.transactions.filter(t => t.status === status).length
    },
    getStatusClass(status) {
      return {
        'status-pending': status === 'pending',
        'status-borrowed': status === 'borrowed',
        'status-return-req': status === 'return_requested',
        'status-returned': status === 'returned',
        'status-rejected': status === 'rejected'
      }
    },
    getStatusLabel(status) {
      const map = {
        pending: 'Menunggu',
        borrowed: 'Dipinjam',
        return_requested: 'Minta Kembali',
        returned: 'Dikembalikan',
        rejected: 'Ditolak'
      }
      return map[status] || status
    },
    getDueDateClass(trx) {
      if (trx.status === 'returned') return 'text-muted'
      const today = new Date()
      const due = new Date(trx.due_date)
      if (today > due) return 'text-danger fw-bold'
      const diff = Math.ceil((due - today) / (1000 * 60 * 60 * 24))
      if (diff <= 3) return 'text-warning fw-bold'
      return 'text-success'
    },
    formatDate(date) {
      return new Date(date).toLocaleDateString('id-ID', {
        day: 'numeric', month: 'short', year: 'numeric'
      })
    },
    showToast(message, type = 'success') {
      this.toastMessage = message
      this.toastClass = type === 'success' ? 'text-bg-success' : 'text-bg-danger'
      this.toastIcon = type === 'success' ? 'bi bi-check-circle-fill' : 'bi bi-x-circle-fill'
      this.toastInstance.show()
    },
    logout() {
      localStorage.removeItem('user')
      localStorage.removeItem('token')
      this.$router.push('/login')
    }
  }
}
</script>

<style scoped>
/* ===== STATUS BADGES ===== */
.status-pending   { background: #fff3cd; color: #856404; }
.status-borrowed  { background: #cfe2ff; color: #084298; }
.status-return-req { background: #fff0d6; color: #7c4a00; }
.status-returned  { background: #d1e7dd; color: #0a3622; }
.status-rejected  { background: #f8d7da; color: #721c24; }

/* ===== KELAS BADGE ===== */
.kelas-badge {
  display: inline-block;
  background: linear-gradient(135deg, #4e411b, #837a5f);
  color: #fff;
  font-size: 0.75rem;
  font-weight: 600;
  padding: 3px 10px;
  border-radius: 20px;
}

/* ===== ACTION BUTTONS ===== */
.btn-approve {
  background: linear-gradient(135deg, #2D9966, #1a5f3f);
  color: #fff;
  border: none;
  border-radius: 8px;
  font-size: 0.78rem;
  font-weight: 600;
  white-space: nowrap;
}
.btn-approve:hover { opacity: 0.85; color: #fff; }

.btn-reject {
  background: #f8d7da;
  color: #721c24;
  border: none;
  border-radius: 8px;
  font-size: 0.78rem;
  font-weight: 600;
  white-space: nowrap;
}
.btn-reject:hover { background: #f5c2c7; }

.btn-request-return {
  background: linear-gradient(135deg, #4e411b, #837a5f);
  color: #fff;
  border: none;
  border-radius: 8px;
  font-size: 0.78rem;
  font-weight: 600;
  white-space: nowrap;
}
.btn-request-return:hover { opacity: 0.85; color: #fff; }

.btn-confirm-return {
  background: linear-gradient(135deg, #0A7BC7, #075a91);
  color: #fff;
  border: none;
  border-radius: 8px;
  font-size: 0.78rem;
  font-weight: 600;
  white-space: nowrap;
}
.btn-confirm-return:hover { opacity: 0.85; color: #fff; }

.btn-waiting {
  background: #e9ecef;
  color: #6c757d;
  border: none;
  border-radius: 8px;
  font-size: 0.78rem;
  font-weight: 600;
  white-space: nowrap;
}

.btn-hapus {
  background: #f8d7da;
  color: #721c24;
  border: none;
  border-radius: 8px;
  font-size: 0.78rem;
  font-weight: 600;
  white-space: nowrap;
}
.btn-hapus:hover { background: #f5c2c7; }

/* ===== FINE MODAL ===== */
.fine-amount-box {
  background: #fff5f5;
  border: 2px solid #fca5a5;
  border-radius: 14px;
  padding: 16px 24px;
  display: inline-block;
  min-width: 200px;
}
.fine-label {
  font-size: 0.85rem;
  color: #6c757d;
  margin-bottom: 4px;
}
.fine-value {
  font-size: 1.8rem;
  font-weight: 800;
  color: #dc2626;
  margin: 0;
}

/* ===== MODAL ICON ===== */
.modal-buku-icon {
  width: 44px;
  height: 44px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.3rem;
  color: #fff;
  flex-shrink: 0;
}

/* ===== PAGE TITLE ===== */
.page-title {
  font-size: 2rem;
  font-weight: 700;
  color: #2D9966;
}
</style>