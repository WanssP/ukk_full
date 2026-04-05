<template>
  <div>
    <!-- Navbar -->
  <nav class="navbar navbar-expand-lg navbar-light bg-light">
  <div class="container">
    <router-link to="/dashboard" class="navbar-brand d-flex align-items-center">
      <img src="/src/assets/logo.svg" alt="Logo" style="height: 60px;" >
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
                  :src="book.cover_image || '/src/assets/book-cover.jpg'" 
                  class="book-cover-image" 
                  alt="Book Cover"
                >
                <div class="book-overlay">
                  <button 
                    v-if="book.stock > 0 && user.role === 'user'" 
                    class="btn btn-feature btn-overlay"
                    @click="borrowBook(book)"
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

      <!-- Book Modal -->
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
                  <small class="text-muted">Enter a valid image URL for the book cover</small>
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
    </div>
  </div>
</template>

<script>
import axios from 'axios'
import { Modal } from 'bootstrap'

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
      modal: null
    }
  },
  computed: {
    filteredBooks() {
      return this.books.filter(book => {
        const matchesSearch = book.title.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
                             book.author.toLowerCase().includes(this.searchQuery.toLowerCase())
        const matchesCategory = !this.categoryFilter || book.category === this.categoryFilter
        return matchesSearch && matchesCategory
      })
    }
  },
  mounted() {
    this.fetchBooks()
    this.modal = new Modal(document.getElementById('bookModal'))
  },
  methods: {
    fetchBooks() {
      axios.get('http://localhost:3000/api/books')
        .then(response => {
          this.books = response.data
          this.extractCategories()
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
      this.modal.show()
    },
    saveBook() {
      const request = this.editingBook 
        ? axios.put(`http://localhost:3000/api/books/${this.editingBook.id}`, this.bookForm, {
            headers: { Authorization: localStorage.getItem('token') }
          })
        : axios.post('http://localhost:3000/api/books', this.bookForm, {
            headers: { Authorization: localStorage.getItem('token') }
          })
      
      request
        .then(() => {
          this.modal.hide()
          this.fetchBooks()
          alert(this.editingBook ? 'Book updated successfully!' : 'Book added successfully!')
        })
        .catch(error => {
          alert('Error saving book: ' + error.response?.data?.error)
        })
    },
    deleteBook(id) {
      if (confirm('Are you sure you want to delete this book?')) {
        axios.delete(`http://localhost:3000/api/books/${id}`, {
          headers: { Authorization: localStorage.getItem('token') }
        })
          .then(() => {
            this.fetchBooks()
            alert('Book deleted successfully!')
          })
          .catch(error => {
            alert('Error deleting book: ' + error.response?.data?.error)
          })
      }
    },
    borrowBook(book) {
      const borrowDate = new Date().toISOString().split('T')[0]
      const dueDate = new Date()
      dueDate.setDate(dueDate.getDate() + 7)
      
      const transaction = {
        book_id: book.id,
        borrow_date: borrowDate,
        due_date: dueDate.toISOString().split('T')[0]
      }
      
      axios.post('http://localhost:3000/api/transactions', transaction, {
        headers: { Authorization: localStorage.getItem('token') }
      })
        .then(() => {
          alert('Book borrowed successfully! Due date: ' + dueDate.toLocaleDateString('id-ID'))
          this.fetchBooks()
        })
        .catch(error => {
          alert('Error borrowing book: ' + error.response?.data?.error)
        })
    },
    logout() {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      this.$router.push('/login')
    }
  }
}
</script>

