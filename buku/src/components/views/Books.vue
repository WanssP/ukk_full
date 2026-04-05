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
      <!-- Header Section -->
      <div class="page-header mb-5">
        <div class="row align-items-center">
          <div class="col-lg-6">
            <h1 class="page-title">
              <i class="bi bi-book-fill me-3"></i>Book Collection
            </h1>
            <p class="page-subtitle">
              {{ user.role === 'admin' ? 'Manage your library collection' : 'Browse and borrow from our collection' }}
            </p>
          </div>
          <div class="col-lg-6 text-lg-end">
            <button v-if="user.role === 'admin'" class="btn btn-feature btn-lg" @click="openBookModal()">
              <i class="bi bi-plus-circle me-2"></i> Add New Book
            </button>
          </div>
        </div>
      </div>

      <!-- Search & Filter Section -->
      <div class="filter-section mb-5">
        <div class="row g-3">
          <div class="col-md-6">
            <div class="search-box">
              <i class="bi bi-search search-icon"></i>
              <input 
                type="text" 
                class="form-control search-input" 
                v-model="searchQuery" 
                placeholder="Search by title or author..."
              >
              <button v-if="searchQuery" class="clear-search" @click="searchQuery = ''">
                <i class="bi bi-x-circle"></i>
              </button>
            </div>
          </div>
          <div class="col-md-3">
            <select class="form-select filter-select" v-model="categoryFilter">
              <option value="">All Categories</option>
              <option v-for="category in categories" :key="category">{{ category }}</option>
            </select>
          </div>
          <div class="col-md-3">
            <div class="results-info">
              <i class="bi bi-collection me-2"></i>
              <strong>{{ filteredBooks.length }}</strong> Books Found
            </div>
          </div>
        </div>
      </div>

      <!-- Books Grid -->
      <div class="books-grid">
        <div class="row g-4">
          <div v-for="book in filteredBooks" :key="book.id" class="col-lg-4 col-md-6">
            <div class="book-card-modern">
              <!-- Book Cover -->
              <div class="book-cover-wrapper">
                <img 
                  :src="getProxiedImage(book.cover_image)"
                  class="book-cover-image" 
                  alt="Book Cover"
                  referrerpolicy="no-referrer"
                  @error="handleImageError($event)"
                >
                <div class="book-overlay">
                  <button 
                    v-if="book.stock > 0 && user.role === 'user'" 
                    class="btn btn-feature btn-overlay"
                    @click="openBorrowModal(book)"
                  >
                    <i class="bi bi-plus-circle me-2"></i>Borrow Now
                  </button>
                  <div v-if="user.role === 'admin'" class="admin-actions">
                    <button class="btn btn-warning btn-sm me-2" @click="openBookModal(book)">
                      <i class="bi bi-pencil-fill"></i>
                    </button>
                    <button class="btn btn-danger btn-sm" @click="deleteBook(book.id)">
                      <i class="bi bi-trash-fill"></i>
                    </button>
                  </div>
                </div>
                <div class="stock-badge" :class="book.stock > 0 ? 'available' : 'unavailable'">
                  <i class="bi" :class="book.stock > 0 ? 'bi-check-circle-fill' : 'bi-x-circle-fill'"></i>
                  {{ book.stock > 0 ? 'Available' : 'Out of Stock' }}
                </div>
              </div>

              <!-- Book Details -->
              <div class="book-details">
                <div class="book-category">
                  <i class="bi bi-bookmark-fill me-1"></i>{{ book.category || 'Uncategorized' }}
                </div>
                <h5 class="book-title-modern">{{ book.title }}</h5>
                <p class="book-author-modern">
                  <i class="bi bi-person-fill me-1"></i>{{ book.author }}
                </p>
                <p class="book-description">
                  {{ book.description ? book.description.substring(0, 100) + '...' : 'No description available' }}
                </p>

                <!-- Book Metadata -->
                <div class="book-metadata">
                  <div class="metadata-item" v-if="book.publisher">
                    <i class="bi bi-building"></i>
                    <span>{{ book.publisher }}</span>
                  </div>
                  <div class="metadata-item" v-if="book.year">
                    <i class="bi bi-calendar"></i>
                    <span>{{ book.year }}</span>
                  </div>
                  <div class="metadata-item">
                    <i class="bi bi-box"></i>
                    <span>Stock: {{ book.stock }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Empty State -->
        <div v-if="filteredBooks.length === 0" class="empty-state-books">
          <div class="empty-icon">
            <i class="bi bi-inbox"></i>
          </div>
          <h5 class="empty-title">No Books Found</h5>
          <p class="empty-text">Try adjusting your search or filter criteria</p>
          <button class="btn btn-feature" @click="searchQuery = ''; categoryFilter = ''">
            <i class="bi bi-arrow-clockwise me-2"></i>Reset Filters
          </button>
        </div>
      </div>

      <!-- Book Management Modal (Admin) -->
      <div class="modal fade" id="bookModal" tabindex="-1">
        <div class="modal-dialog modal-lg modal-dialog-centered">
          <div class="modal-content modern-modal">
            <div class="modal-header modern-modal-header">
              <h5 class="modal-title">
                <i class="bi" :class="editingBook ? 'bi-pencil-square' : 'bi-plus-circle'"></i>
                {{ editingBook ? 'Edit Book' : 'Add New Book' }}
              </h5>
              <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body p-4">
              <form @submit.prevent="saveBook">
                <div class="row g-3">
                  <div class="col-md-6">
                    <label class="form-label modern-label">
                      <i class="bi bi-book me-2"></i>Title *
                    </label>
                    <input type="text" class="form-control modern-input" v-model="bookForm.title" required>
                  </div>
                  <div class="col-md-6">
                    <label class="form-label modern-label">
                      <i class="bi bi-person me-2"></i>Author *
                    </label>
                    <input type="text" class="form-control modern-input" v-model="bookForm.author" required>
                  </div>
                </div>
                
                <div class="row g-3 mt-2">
                  <div class="col-md-6">
                    <label class="form-label modern-label">
                      <i class="bi bi-building me-2"></i>Publisher
                    </label>
                    <input type="text" class="form-control modern-input" v-model="bookForm.publisher">
                  </div>
                  <div class="col-md-3">
                    <label class="form-label modern-label">
                      <i class="bi bi-calendar me-2"></i>Year
                    </label>
                    <input type="number" class="form-control modern-input" v-model="bookForm.year">
                  </div>
                  <div class="col-md-3">
                    <label class="form-label modern-label">
                      <i class="bi bi-upc me-2"></i>ISBN
                    </label>
                    <input type="text" class="form-control modern-input" v-model="bookForm.isbn">
                  </div>
                </div>
                
                <div class="row g-3 mt-2">
                  <div class="col-md-6">
                    <label class="form-label modern-label">
                      <i class="bi bi-bookmark me-2"></i>Category
                    </label>
                    <input type="text" class="form-control modern-input" v-model="bookForm.category">
                  </div>
                  <div class="col-md-6">
                    <label class="form-label modern-label">
                      <i class="bi bi-box me-2"></i>Stock *
                    </label>
                    <input type="number" class="form-control modern-input" v-model="bookForm.stock" min="0" required>
                  </div>
                </div>
                
                <div class="mt-3">
                  <label class="form-label modern-label">
                    <i class="bi bi-text-paragraph me-2"></i>Description
                  </label>
                  <textarea class="form-control modern-input" rows="3" v-model="bookForm.description"></textarea>
                </div>
                
                <div class="mt-3">
                  <label class="form-label modern-label">
                    <i class="bi bi-image me-2"></i>Cover Image URL
                  </label>
                  <input type="url" class="form-control modern-input" v-model="bookForm.cover_image">
                  <small class="text-muted">Enter any image URL (from Blibli, Tokopedia, Google, etc.)</small>
                </div>

                <!-- Preview Cover -->
                <div class="mt-3" v-if="bookForm.cover_image">
                  <label class="form-label modern-label">
                    <i class="bi bi-eye me-2"></i>Cover Preview
                  </label>
                  <div class="cover-preview-wrapper">
                    <img
                      :src="getProxiedImage(bookForm.cover_image)"
                      referrerpolicy="no-referrer"
                      @error="handlePreviewError($event)"
                      class="cover-preview-img"
                      alt="Cover Preview"
                    >
                  </div>
                </div>
              </form>
            </div>
            <div class="modal-footer modern-modal-footer">
              <button type="button" class="btn btn-outline-lp" data-bs-dismiss="modal">
                <i class="bi bi-x-circle me-2"></i>Cancel
              </button>
              <button type="button" class="btn btn-feature" @click="saveBook">
                <i class="bi bi-save me-2"></i>Save Book
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Borrow Modal (User) -->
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
                  <h5 class="modal-title mb-0 fw-bold">Borrow Book Form</h5>
                  <small style="opacity:0.75;">{{ selectedBook?.title }}</small>
                </div>
              </div>
              <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
            </div>

            <!-- Body -->
            <div class="modal-body p-4">

              <!-- Terms & Conditions Alert -->
              <div class="alert-pinjam mb-4">
                <div class="alert-pinjam-header">
                  <i class="bi bi-shield-exclamation"></i>
                  <strong>Terms, Conditions & Penalties</strong>
                </div>
                <div class="alert-pinjam-body">
                  <div class="mb-3">
                    <p class="alert-section-title">
                      <i class="bi bi-check2-all text-success"></i> General Terms
                    </p>
                    <ul class="alert-list">
                      <li>Books must be returned according to the selected due date.</li>
                      <li>Books must be kept in good condition and returned complete.</li>
                      <li>One account can borrow a maximum of <strong>3 books</strong> simultaneously.</li>
                      <li>Borrowing requests require <strong>admin approval</strong> before books can be picked up.</li>
                    </ul>
                  </div>
                  <div>
                    <p class="alert-section-title">
                      <i class="bi bi-exclamation-triangle-fill text-warning"></i> Penalties & Sanctions
                    </p>
                    <ul class="alert-list">
                      <li>
                        <strong>Late returns:</strong>
                        Fine of <strong class="text-danger">Rp 1,000 / day</strong> of delay.
                      </li>
                      <li>
                        <strong>Book damage:</strong>
                        Must pay for repair costs or book replacement.
                      </li>
                      <li>
                        <strong>Book loss:</strong>
                        Must replace with the same book or pay <strong class="text-danger">book price × 2</strong>.
                      </li>
                      <li>
                        <strong>Outstanding fines:</strong>
                        Borrowers with unpaid fines <strong>cannot borrow</strong> new books.
                      </li>
                    </ul>
                  </div>
                </div>
              </div>

              <!-- Form -->
              <div class="row g-3">
                <!-- Class -->
                <div class="col-md-6">
                  <label class="modern-label">
                    <i class="bi bi-person-badge me-2"></i>Class <span class="text-danger ms-1">*</span>
                  </label>
                  <select class="form-select modern-input" v-model="borrowForm.kelas">
                    <option value="" disabled>-- Select Class --</option>
                    <optgroup label="Class X">
                      <option v-for="n in 6" :key="'X-'+n" :value="'X-'+n">X-{{ n }}</option>
                    </optgroup>
                    <optgroup label="Class XI">
                      <option v-for="n in 6" :key="'XI-'+n" :value="'XI-'+n">XI-{{ n }}</option>
                    </optgroup>
                    <optgroup label="Class XII">
                      <option v-for="n in 6" :key="'XII-'+n" :value="'XII-'+n">XII-{{ n }}</option>
                    </optgroup>
                  </select>
                </div>

                <!-- Start Date -->
                <div class="col-md-6">
                  <label class="modern-label">
                    <i class="bi bi-calendar-event me-2"></i>Borrow Start Date
                  </label>
                  <input
                    type="text"
                    class="form-control modern-input"
                    :value="formatDateDisplay(today)"
                    disabled
                    style="background:#f8f9fa;"
                  >
                </div>

                <!-- Borrow Duration -->
                <div class="col-12">
                  <label class="modern-label">
                    <i class="bi bi-calendar-range me-2"></i>Borrow Duration <span class="text-danger ms-1">*</span>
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
                      <span class="duration-sub">{{ opt.value }} days</span>
                    </div>
                  </div>
                </div>

                <!-- Due Date Info -->
                <div class="col-12" v-if="borrowForm.duration">
                  <div class="due-date-box">
                    <i class="bi bi-calendar-check-fill me-2"></i>
                    Return deadline:
                    <strong class="ms-1">{{ getDueDateDisplay(borrowForm.duration) }}</strong>
                    <span class="ms-2 text-muted">({{ borrowForm.duration }} days from now)</span>
                  </div>
                </div>

                <!-- Notes -->
                <div class="col-12">
                  <label class="modern-label">
                    <i class="bi bi-chat-left-text me-2"></i>Notes <span class="text-muted fw-normal">(optional)</span>
                  </label>
                  <textarea
                    class="form-control modern-input"
                    rows="2"
                    placeholder="Add notes if needed..."
                    v-model="borrowForm.notes"
                  ></textarea>
                </div>
              </div>

              <!-- Agreement Checkbox -->
              <div class="agree-box mt-4">
                <div class="form-check">
                  <input
                    class="form-check-input"
                    type="checkbox"
                    id="agreeCheck"
                    v-model="borrowForm.agreed"
                  >
                  <label class="form-check-label" for="agreeCheck">
                    I have read and <strong>agree</strong> to all the terms above,
                    including penalties for late returns, damage, and book loss.
                  </label>
                </div>
              </div>

            </div>

            <!-- Footer -->
            <div class="modal-footer modern-modal-footer">
              <button type="button" class="btn btn-outline-lp" data-bs-dismiss="modal">
                <i class="bi bi-x-circle me-1"></i> Cancel
              </button>
              <button
                type="button"
                class="btn btn-feature px-4"
                @click="confirmBorrow"
                :disabled="!borrowForm.agreed || !borrowForm.kelas || !borrowForm.duration || borrowing"
              >
                <span v-if="borrowing" class="spinner-border spinner-border-sm me-2"></span>
                <i v-else class="bi bi-send-check me-1"></i>
                {{ borrowing ? 'Sending...' : 'Submit Borrow Request' }}
              </button>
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
import { Modal, Toast } from 'bootstrap'

const API_BASE = 'http://localhost:3000'

export default {
  name: 'Books',
  data() {
    return {
      showNavbar: false,
      user: JSON.parse(localStorage.getItem('user') || '{}'),
      books: [],
      searchQuery: '',
      categoryFilter: '',
      categories: [],
      editingBook: null,
      bookForm: {
        title: '',
        author: '',
        publisher: '',
        year: new Date().getFullYear(),
        isbn: '',
        category: '',
        stock: 1,
        description: '',
        cover_image: ''
      },
      selectedBook: null,
      borrowing: false,
      today: new Date().toISOString().split('T')[0],
      borrowForm: {
        kelas: '',
        duration: null,
        notes: '',
        agreed: false
      },
      durationOptions: [
        { value: 3,  label: '3 Days',  icon: 'bi bi-lightning-charge-fill' },
        { value: 7,  label: '1 Week',  icon: 'bi bi-calendar-week-fill' },
        { value: 14, label: '2 Weeks', icon: 'bi bi-calendar2-range-fill' },
        { value: 30, label: '1 Month', icon: 'bi bi-calendar-month-fill' }
      ],
      bookModal: null,
      borrowModal: null,
      toastInstance: null,
      toastMessage: '',
      toastClass: 'text-bg-success',
      toastIcon: 'bi bi-check-circle-fill'
    }
  },
  computed: {
    filteredBooks() {
      return this.books.filter(book => {
        const matchesSearch =
          book.title.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
          book.author.toLowerCase().includes(this.searchQuery.toLowerCase())
        const matchesCategory = !this.categoryFilter || book.category === this.categoryFilter
        return matchesSearch && matchesCategory
      })
    }
  },
  mounted() {
    this.fetchBooks()
    this.bookModal = new Modal(document.getElementById('bookModal'))
    this.borrowModal = new Modal(this.$refs.borrowModalRef)
    this.toastInstance = new Toast(this.$refs.toastRef, { delay: 4000 })
  },
  methods: {
    // ✅ Proxy semua gambar dari URL eksternal melalui backend
    getProxiedImage(url) {
      if (!url) return '/src/assets/book-cover.jpg'
      if (url.startsWith('/') || url.startsWith(window.location.origin)) return url
      return `${API_BASE}/api/proxy-image?url=${encodeURIComponent(url)}`
    },

    fetchBooks() {
      axios.get(`${API_BASE}/api/books`)
        .then(response => {
          this.books = response.data
          this.extractCategories()
        })
        .catch(() => {
          this.showToast('Failed to load books', 'error')
        })
    },

    extractCategories() {
      const cats = new Set(this.books.map(b => b.category).filter(c => c))
      this.categories = Array.from(cats)
    },

    openBookModal(book = null) {
      if (book) {
        this.editingBook = book
        this.bookForm = { ...book }
      } else {
        this.editingBook = null
        this.bookForm = {
          title: '',
          author: '',
          publisher: '',
          year: new Date().getFullYear(),
          isbn: '',
          category: '',
          stock: 1,
          description: '',
          cover_image: ''
        }
      }
      this.bookModal.show()
    },

    saveBook() {
      const headers = { Authorization: `Bearer ${localStorage.getItem('token')}` }
      const request = this.editingBook
        ? axios.put(`${API_BASE}/api/books/${this.editingBook.id}`, this.bookForm, { headers })
        : axios.post(`${API_BASE}/api/books`, this.bookForm, { headers })

      request
        .then(() => {
          this.bookModal.hide()
          this.fetchBooks()
          this.showToast(this.editingBook ? 'Book updated successfully!' : 'Book added successfully!', 'success')
        })
        .catch(error => {
          this.showToast('Error saving book: ' + error.response?.data?.error, 'error')
        })
    },

    deleteBook(id) {
      if (confirm('Are you sure you want to delete this book?')) {
        axios.delete(`${API_BASE}/api/books/${id}`, {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        })
          .then(() => {
            this.fetchBooks()
            this.showToast('Book deleted successfully!', 'success')
          })
          .catch(error => {
            this.showToast('Error deleting book: ' + error.response?.data?.error, 'error')
          })
      }
    },

    openBorrowModal(book) {
      this.selectedBook = book
      this.borrowForm = { kelas: '', duration: null, notes: '', agreed: false }
      this.borrowModal.show()
    },

    async confirmBorrow() {
      if (!this.borrowForm.agreed || !this.borrowForm.kelas || !this.borrowForm.duration) return
      this.borrowing = true
      try {
        const response = await axios.post(
          `${API_BASE}/api/transactions`,
          {
            book_id: this.selectedBook.id,
            borrow_date: this.today,
            due_date: this.getDueDateISO(this.borrowForm.duration),
            kelas: this.borrowForm.kelas,
            notes: this.borrowForm.notes || null
          },
          {
            headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
          }
        )
        if (response.data.success) {
          this.borrowModal.hide()
          this.showToast(
            `Borrow request for "${this.selectedBook.title}" submitted successfully! Waiting for admin approval.`,
            'success'
          )
          this.fetchBooks()
        }
      } catch (error) {
        this.showToast(error.response?.data?.error || 'Failed to submit borrow request', 'error')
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
      return d.toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
    },

    formatDateDisplay(dateStr) {
      return new Date(dateStr).toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
    },

    // ✅ Hindari infinite loop jika fallback juga gagal
    handleImageError(e) {
      e.target.onerror = null
      e.target.src = '/src/assets/book-cover.jpg'
    },

    // ✅ Handler khusus untuk preview di modal
    handlePreviewError(e) {
      e.target.onerror = null
      e.target.src = '/src/assets/book-cover.jpg'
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

/* ===== COVER PREVIEW ===== */
.cover-preview-wrapper {
  width: 120px;
  height: 170px;
  border-radius: 10px;
  overflow: hidden;
  border: 2px solid #e9ecef;
  background: #f8f9fa;
}
.cover-preview-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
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