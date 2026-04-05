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

    <!-- Main Content -->
    <div class="container py-5">
      <!-- Page Header -->
      <div class="page-header mb-4">
        <div class="row align-items-center">
          <div class="col-lg-6">
            <h2 class="page-title">
              <i class="bi bi-book-fill me-2"></i>Koleksi Buku
            </h2>
            <p class="page-subtitle">Temukan dan pinjam buku dari koleksi kami</p>
          </div>
          <div class="col-lg-6 mt-3 mt-lg-0">
            <div class="search-box">
              <i class="bi bi-search search-icon"></i>
              <input
                type="text"
                class="form-control search-input"
                placeholder="Cari judul, penulis, atau kategori..."
                v-model="searchQuery"
              >
              <button v-if="searchQuery" class="clear-search" @click="searchQuery = ''">
                <i class="bi bi-x-circle"></i>
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Loading -->
      <div v-if="loading" class="text-center py-5">
        <div class="spinner-border" style="color: #2D9966;" role="status"></div>
        <p class="mt-3 text-muted">Memuat buku...</p>
      </div>

      <!-- Empty -->
      <div v-else-if="filteredBooks.length === 0" class="empty-state-books">
        <div class="empty-icon"><i class="bi bi-search"></i></div>
        <h5 class="empty-title">Buku tidak ditemukan</h5>
        <p class="empty-text">Coba kata kunci lain atau hapus filter pencarian</p>
        <button class="btn btn-feature" @click="searchQuery = ''">
          <i class="bi bi-arrow-counterclockwise me-2"></i>Reset Pencarian
        </button>
      </div>

      <!-- Books Grid -->
      <div v-else class="row g-4">
        <div v-for="book in filteredBooks" :key="book.id" class="col-md-6 col-lg-4">
          <div class="book-card-modern" :class="{ 'opacity-75': book.stock <= 0 }">
            <!-- Cover -->
            <div class="book-cover-wrapper">
              <img
                v-if="book.cover_image"
                :src="book.cover_image"
                :alt="book.title"
                class="book-cover-image"
                @error="handleImageError($event)"
              >
              <div v-else class="book-cover-fallback">
                <i class="bi bi-book-fill"></i>
              </div>

              <!-- Stock Badge -->
              <div class="stock-badge" :class="book.stock > 0 ? 'available' : 'unavailable'">
                <i class="bi" :class="book.stock > 0 ? 'bi-check-circle-fill' : 'bi-x-circle-fill'"></i>
                {{ book.stock > 0 ? 'Tersedia' : 'Stok Habis' }}
              </div>

              <!-- Hover Overlay -->
              <div class="book-overlay" v-if="book.stock > 0">
                <button class="btn btn-feature btn-overlay" @click="openBorrowModal(book)">
                  <i class="bi bi-plus-circle me-2"></i>Pinjam Sekarang
                </button>
              </div>
              <div class="book-overlay" v-else>
                <span class="btn btn-overlay" style="background:rgba(255,255,255,0.2); color:#fff; border-radius:10px; padding:10px 20px; font-weight:600;">
                  <i class="bi bi-x-circle me-2"></i>Stok Habis
                </span>
              </div>
            </div>

            <!-- Details -->
            <div class="book-details">
              <span class="book-category">
                <i class="bi bi-bookmark-fill me-1"></i>{{ book.category }}
              </span>
              <h5 class="book-title-modern">{{ book.title }}</h5>
              <p class="book-author-modern">
                <i class="bi bi-person-fill me-2"></i>{{ book.author }}
              </p>
              <p class="book-description">{{ truncateDesc(book.description) }}</p>

              <div class="book-metadata">
                <span class="metadata-item">
                  <i class="bi bi-building"></i> {{ book.publisher }}
                </span>
                <span class="metadata-item">
                  <i class="bi bi-calendar3"></i> {{ book.year }}
                </span>
                <span class="metadata-item">
                  <i class="bi bi-stack"></i> Stok: {{ book.stock }}
                </span>
              </div>

              <button
                class="btn w-100 mt-3 btn-pinjam"
                :disabled="book.stock <= 0"
                @click="openBorrowModal(book)"
              >
                <i class="bi" :class="book.stock > 0 ? 'bi-plus-circle' : 'bi-x-circle'" ></i>
                {{ book.stock > 0 ? 'Pinjam Sekarang' : 'Stok Habis' }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- ===== MODAL PEMINJAMAN ===== -->
    <div class="modal fade" id="borrowModal" tabindex="-1" aria-hidden="true" ref="borrowModalRef">
      <div class="modal-dialog modal-dialog-centered modal-lg modal-dialog-scrollable">
        <div class="modal-content modern-modal">

          <!-- Header -->
          <div class="modal-header modern-modal-header">
            <div class="d-flex align-items-center gap-3">
              <div class="modal-buku-icon">
                <i class="bi bi-book-fill"></i>
              </div>
              <div>
                <h5 class="modal-title mb-0 fw-bold">Form Peminjaman Buku</h5>
                <small style="opacity:0.75;">{{ selectedBook?.title }}</small>
              </div>
            </div>
            <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
          </div>

          <!-- Body -->
          <div class="modal-body p-4">

            <!-- Alert Persetujuan -->
            <div class="alert-pinjam mb-4">
              <div class="alert-pinjam-header">
                <i class="bi bi-shield-exclamation"></i>
                <strong>Syarat, Ketentuan & Sanksi Peminjaman</strong>
              </div>
              <div class="alert-pinjam-body">
                <div class="mb-3">
                  <p class="alert-section-title">
                    <i class="bi bi-check2-all text-success"></i> Ketentuan Umum
                  </p>
                  <ul class="alert-list">
                    <li>Buku wajib dikembalikan sesuai batas waktu yang dipilih.</li>
                    <li>Buku harus dijaga dan dikembalikan dalam kondisi baik dan lengkap.</li>
                    <li>Satu akun hanya dapat meminjam maksimal <strong>3 buku</strong> secara bersamaan.</li>
                    <li>Peminjaman perlu menunggu <strong>persetujuan admin</strong> sebelum buku dapat diambil.</li>
                  </ul>
                </div>
                <div>
                  <p class="alert-section-title">
                    <i class="bi bi-exclamation-triangle-fill text-warning"></i> Sanksi & Hukuman
                  </p>
                  <ul class="alert-list">
                    <li>
                      <strong>Keterlambatan:</strong>
                      Denda <strong class="text-danger">Rp 1.000 / hari</strong> keterlambatan.
                    </li>
                    <li>
                      <strong>Kerusakan buku:</strong>
                      Wajib membayar biaya perbaikan atau penggantian buku.
                    </li>
                    <li>
                      <strong>Kehilangan buku:</strong>
                      Wajib mengganti buku yang sama atau membayar <strong class="text-danger">harga buku × 2</strong>.
                    </li>
                    <li>
                      <strong>Tunggakan:</strong>
                      Peminjam yang masih memiliki denda <strong>tidak dapat meminjam</strong> buku baru.
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            <!-- Form -->
            <div class="row g-3">
              <!-- Kelas -->
              <div class="col-md-6">
                <label class="modern-label">
                  <i class="bi bi-person-badge me-2"></i>Kelas <span class="text-danger ms-1">*</span>
                </label>
                <select class="form-select modern-input" v-model="borrowForm.kelas">
                  <option value="" disabled>-- Pilih Kelas --</option>
                  <optgroup label="Kelas X">
                    <option v-for="n in 6" :key="'X-'+n" :value="'X-'+n">X-{{ n }}</option>
                  </optgroup>
                  <optgroup label="Kelas XI">
                    <option v-for="n in 6" :key="'XI-'+n" :value="'XI-'+n">XI-{{ n }}</option>
                  </optgroup>
                  <optgroup label="Kelas XII">
                    <option v-for="n in 6" :key="'XII-'+n" :value="'XII-'+n">XII-{{ n }}</option>
                  </optgroup>
                </select>
              </div>

              <!-- Tanggal Mulai -->
              <div class="col-md-6">
                <label class="modern-label">
                  <i class="bi bi-calendar-event me-2"></i>Tanggal Mulai Pinjam
                </label>
                <input
                  type="text"
                  class="form-control modern-input"
                  :value="formatDateDisplay(today)"
                  disabled
                  style="background:#f8f9fa;"
                >
              </div>

              <!-- Lama Peminjaman -->
              <div class="col-12">
                <label class="modern-label">
                  <i class="bi bi-calendar-range me-2"></i>Lama Peminjaman <span class="text-danger ms-1">*</span>
                </label>
                <div class="duration-grid">
                  <div
                    v-for="opt in durationOptions"
                    :key="opt.value"
                    class="duration-card"
                    :class="{ selected: borrowForm.duration === opt.value }"
                    @click="borrowForm.duration = opt.value"
                  >
                    <i :class="opt.icon"></i>
                    <span class="duration-label">{{ opt.label }}</span>
                    <span class="duration-sub">{{ opt.value }} hari</span>
                  </div>
                </div>
              </div>

              <!-- Info Due Date -->
              <div class="col-12" v-if="borrowForm.duration">
                <div class="due-date-box">
                  <i class="bi bi-calendar-check-fill me-2"></i>
                  Batas pengembalian:
                  <strong class="ms-1">{{ getDueDateDisplay(borrowForm.duration) }}</strong>
                  <span class="ms-2 text-muted">({{ borrowForm.duration }} hari dari sekarang)</span>
                </div>
              </div>

              <!-- Catatan -->
              <div class="col-12">
                <label class="modern-label">
                  <i class="bi bi-chat-left-text me-2"></i>Catatan <span class="text-muted fw-normal">(opsional)</span>
                </label>
                <textarea
                  class="form-control modern-input"
                  rows="2"
                  placeholder="Tambahkan catatan jika diperlukan..."
                  v-model="borrowForm.notes"
                ></textarea>
              </div>
            </div>

            <!-- Checkbox Persetujuan -->
            <div class="agree-box mt-4">
              <div class="form-check">
                <input
                  class="form-check-input"
                  type="checkbox"
                  id="agreeCheck"
                  v-model="borrowForm.agreed"
                >
                <label class="form-check-label" for="agreeCheck">
                  Saya telah membaca dan <strong>menyetujui</strong> semua ketentuan di atas,
                  termasuk sanksi keterlambatan, kerusakan, dan kehilangan buku.
                </label>
              </div>
            </div>

          </div>

          <!-- Footer -->
          <div class="modal-footer modern-modal-footer">
            <button type="button" class="btn btn-outline-lp" data-bs-dismiss="modal">
              <i class="bi bi-x-circle me-1"></i> Batal
            </button>
            <button
              type="button"
              class="btn btn-feature px-4"
              @click="confirmBorrow"
              :disabled="!borrowForm.agreed || !borrowForm.kelas || !borrowForm.duration || borrowing"
            >
              <span v-if="borrowing" class="spinner-border spinner-border-sm me-2"></span>
              <i v-else class="bi bi-send-check me-1"></i>
              {{ borrowing ? 'Mengirim...' : 'Kirim Permintaan Pinjam' }}
            </button>
          </div>

        </div>
      </div>
    </div>

    <!-- Toast -->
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
import { Modal, Toast } from 'bootstrap'

export default {
  name: 'Books',
  data() {
    return {
      user: JSON.parse(localStorage.getItem('user') || '{}'),
      showNavbar: false,
      books: [],
      loading: true,
      searchQuery: '',
      selectedBook: null,
      borrowing: false,
      borrowModalInstance: null,
      toastInstance: null,
      toastMessage: '',
      toastClass: 'text-bg-success',
      toastIcon: 'bi bi-check-circle-fill',
      today: new Date().toISOString().split('T')[0],
      borrowForm: {
        kelas: '',
        duration: null,
        notes: '',
        agreed: false
      },
      durationOptions: [
        { value: 3,  label: '3 Hari',   icon: 'bi bi-lightning-charge-fill' },
        { value: 7,  label: '1 Minggu', icon: 'bi bi-calendar-week-fill' },
        { value: 14, label: '2 Minggu', icon: 'bi bi-calendar2-range-fill' },
        { value: 30, label: '1 Bulan',  icon: 'bi bi-calendar-month-fill' }
      ]
    }
  },
  computed: {
    filteredBooks() {
      const q = this.searchQuery.toLowerCase()
      if (!q) return this.books
      return this.books.filter(b =>
        b.title?.toLowerCase().includes(q) ||
        b.author?.toLowerCase().includes(q) ||
        b.category?.toLowerCase().includes(q)
      )
    }
  },
  mounted() {
    this.fetchBooks()
    this.borrowModalInstance = new Modal(this.$refs.borrowModalRef)
    this.toastInstance = new Toast(this.$refs.toastRef, { delay: 4000 })
  },
  methods: {
    fetchBooks() {
      this.loading = true
      axios.get('http://localhost:3000/api/books')
        .then(res => { this.books = res.data })
        .catch(() => { this.showToast('Gagal memuat data buku', 'error') })
        .finally(() => { this.loading = false })
    },
    openBorrowModal(book) {
      this.selectedBook = book
      this.borrowForm = { kelas: '', duration: null, notes: '', agreed: false }
      this.borrowModalInstance.show()
    },
    async confirmBorrow() {
      if (!this.borrowForm.agreed || !this.borrowForm.kelas || !this.borrowForm.duration) return
      this.borrowing = true
      try {
        // ✅ FIX 1: kirim 'kelas' sebagai field terpisah (bukan digabung ke notes)
        // ✅ FIX 2: tambah prefix "Bearer " pada token
        const response = await axios.post(
          'http://localhost:3000/api/transactions',
          {
            book_id: this.selectedBook.id,
            borrow_date: this.today,
            due_date: this.getDueDateISO(this.borrowForm.duration),
            kelas: this.borrowForm.kelas,
            notes: this.borrowForm.notes || null
          },
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem('token')}`
            }
          }
        )
        if (response.data.success) {
          this.borrowModalInstance.hide()
          this.showToast(
            `Permintaan peminjaman "${this.selectedBook.title}" berhasil dikirim! Menunggu persetujuan admin.`,
            'success'
          )
          this.fetchBooks()
        }
      } catch (error) {
        this.showToast(error.response?.data?.error || 'Gagal mengirim permintaan peminjaman', 'error')
      } finally {
        this.borrowing = false
      }
    },
    getDueDateISO(days) {
      const d = new Date()
      d.setDate(d.getDate() + days)
      return d.toISOString().split('T')[0]
    },
    getDueDateDisplay(days) {
      const d = new Date()
      d.setDate(d.getDate() + days)
      return d.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
    },
    formatDateDisplay(dateStr) {
      return new Date(dateStr).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
    },
    truncateDesc(desc) {
      if (!desc) return '-'
      return desc.length > 100 ? desc.substring(0, 100) + '...' : desc
    },
    handleImageError(e) {
      e.target.style.display = 'none'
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
/* ===== BOOK COVER FALLBACK ===== */
.book-cover-fallback {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #4e411b 0%, #837a5f 100%);
  font-size: 5rem;
  color: rgba(255,255,255,0.4);
}

/* ===== BTN PINJAM ===== */
.btn-pinjam {
  background: linear-gradient(135deg, #4e411b 0%, #837a5f 100%);
  color: #fff;
  border: none;
  border-radius: 10px;
  font-weight: 600;
  padding: 10px;
  transition: all 0.3s ease;
}
.btn-pinjam:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(78,65,27,0.3);
  color: #fff;
}
.btn-pinjam:disabled {
  background: #e2e8f0;
  color: #94a3b8;
  cursor: not-allowed;
}

/* ===== MODAL ICON ===== */
.modal-buku-icon {
  width: 48px;
  height: 48px;
  background: rgba(255,255,255,0.2);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.4rem;
  color: #fff;
  flex-shrink: 0;
}

/* ===== ALERT PINJAM ===== */
.alert-pinjam {
  border-radius: 14px;
  overflow: hidden;
  border: 1px solid #c8a86933;
}
.alert-pinjam-header {
  background: linear-gradient(135deg, #C8A809 0%, #9C6007 100%);
  color: #fff;
  padding: 12px 16px;
  font-size: 0.92rem;
  display: flex;
  align-items: center;
  gap: 8px;
}
.alert-pinjam-body {
  background: #fffbeb;
  padding: 16px;
}
.alert-section-title {
  font-weight: 700;
  font-size: 0.88rem;
  color: #374151;
  margin-bottom: 6px;
  display: flex;
  align-items: center;
  gap: 6px;
}
.alert-list {
  margin: 0;
  padding-left: 18px;
  font-size: 0.83rem;
  color: #4b5563;
}
.alert-list li {
  margin-bottom: 5px;
  line-height: 1.5;
}

/* ===== DURATION GRID ===== */
.duration-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;
}
.duration-card {
  border: 2px solid #e9ecef;
  border-radius: 12px;
  padding: 14px 8px;
  text-align: center;
  cursor: pointer;
  transition: all 0.25s ease;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
  background: #fff;
}
.duration-card:hover {
  border-color: #4e411b;
  background: #faf6ee;
  transform: translateY(-2px);
}
.duration-card.selected {
  border-color: #2D9966;
  background: linear-gradient(135deg, #2D996615, #4e411b10);
}
.duration-card i {
  font-size: 1.4rem;
  color: #2D9966;
}
.duration-card.selected i {
  color: #2D9966;
}
.duration-label {
  font-weight: 700;
  font-size: 0.85rem;
  color: #374151;
}
.duration-sub {
  font-size: 0.75rem;
  color: #94a3b8;
}
@media (max-width: 576px) {
  .duration-grid { grid-template-columns: repeat(2, 1fr); }
}

/* ===== DUE DATE BOX ===== */
.due-date-box {
  background: #f0fdf4;
  border: 1px solid #86efac;
  border-radius: 10px;
  padding: 10px 16px;
  font-size: 0.88rem;
  color: #166534;
}

/* ===== AGREE BOX ===== */
.agree-box {
  background: #f8f9fa;
  border: 1px solid #e9ecef;
  border-radius: 12px;
  padding: 14px 16px;
}
.agree-box .form-check-input:checked {
  background-color: #2D9966;
  border-color: #2D9966;
}
.agree-box .form-check-label {
  font-size: 0.88rem;
  color: #374151;
  line-height: 1.5;
}
</style>