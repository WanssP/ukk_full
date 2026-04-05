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

    <!-- Main Content -->
    <div class="dashboard-container">
      <div class="container py-4">
        <!-- Welcome Header -->
        <div class="dashboard-welcome mb-4">
          <div class="row align-items-center">
            <div class="col-md-8">
              <h1 class="dashboard-title">
                <span class="wave-hand"></span> Welcome back, {{ user.username }}!
              </h1>
              <p class="dashboard-subtitle">Here's what's happening with your library today</p>
            </div>
            <div class="col-md-4 text-md-end">
              <div class="date-display">
                <i class="bi bi-calendar-event"></i>
                <span>{{ getCurrentDate() }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Stats Cards -->
        <div class="row g-4 mb-4">
          <div class="col-md-6 col-lg-3">
            <div class="stats-card-modern stats-card-books">
              <div class="stats-card-icon">
                <div class="icon-wrapper icon-books">
                  <i class="bi bi-book-fill"></i>
                </div>
              </div>
              <div class="stats-card-content">
                <p class="stats-label">Total Books</p>
                <h2 class="stats-number">{{ stats.totalBooks }}</h2>
                <div class="stats-trend positive">
                  <i class="bi bi-arrow-up"></i>
                  <span>All Books in Library</span>
                </div>
              </div>
              <div class="stats-decoration stats-decoration-1"></div>
            </div>
          </div>
          
          <div class="col-md-6 col-lg-3">
            <div class="stats-card-modern stats-card-borrowed">
              <div class="stats-card-icon">
                <div class="icon-wrapper icon-borrowed">
                  <i class="bi bi-arrow-right-circle-fill"></i>
                </div>
              </div>
              <div class="stats-card-content">
                <p class="stats-label">Borrowed Books</p>
                <h2 class="stats-number">{{ stats.borrowedBooks }}</h2>
                <div class="stats-trend warning">
                  <i class="bi bi-clock-fill"></i>
                  <span>Currently Out</span>
                </div>
              </div>
              <div class="stats-decoration stats-decoration-2"></div>
            </div>
          </div>
          
          <div class="col-md-6 col-lg-3">
            <div class="stats-card-modern stats-card-returned">
              <div class="stats-card-icon">
                <div class="icon-wrapper icon-returned">
                  <i class="bi bi-arrow-left-circle-fill"></i>
                </div>
              </div>
              <div class="stats-card-content">
                <p class="stats-label">Returned Books</p>
                <h2 class="stats-number">{{ stats.returnedBooks }}</h2>
                <div class="stats-trend positive">
                  <i class="bi bi-check-circle-fill"></i>
                  <span>Successfully Returned</span>
                </div>
              </div>
              <div class="stats-decoration stats-decoration-3"></div>
            </div>
          </div>
          
          <div class="col-md-6 col-lg-3">
            <div class="stats-card-modern stats-card-users">
              <div class="stats-card-icon">
                <div class="icon-wrapper icon-users">
                  <i class="bi bi-people-fill"></i>
                </div>
              </div>
              <div class="stats-card-content">
                <p class="stats-label">Total Users</p>
                <h2 class="stats-number">{{ stats.totalUsers }}</h2>
                <div class="stats-trend positive">
                  <i class="bi bi-person-plus-fill"></i>
                  <span>Active Members</span>
                </div>
              </div>
              <div class="stats-decoration stats-decoration-4"></div>
            </div>
          </div>
        </div>

        <!-- Quick Actions & Analytics Row -->
        <div class="row g-4 mb-4">
          <!-- Quick Actions -->
          <div class="col-lg-4">
            <div class="quick-actions-card">
              <div class="card-header-modern">
                <i class="bi bi-lightning-charge-fill"></i>
                <h5>Quick Actions</h5>
              </div>
              <div class="quick-actions-body">
                <router-link to="/admin-books" class="quick-action-item">
                  <div class="action-icon action-icon-1">
                    <i class="bi bi-plus-circle-fill"></i>
                  </div>
                  <div class="action-content">
                    <h6>Add New Book</h6>
                    <p>Add books to library</p>
                  </div>
                  <i class="bi bi-chevron-right"></i>
                </router-link>
                
                <router-link to="/admin-transactions" class="quick-action-item">
                  <div class="action-icon action-icon-2">
                    <i class="bi bi-arrow-repeat"></i>
                  </div>
                  <div class="action-content">
                    <h6>Manage Transactions</h6>
                    <p>View all transactions</p>
                  </div>
                  <i class="bi bi-chevron-right"></i>
                </router-link>
                
                <router-link to="/appdata" class="quick-action-item">
                  <div class="action-icon action-icon-3">
                    <i class="bi bi-person-add"></i>
                  </div>
                  <div class="action-content">
                    <h6>Manage Users</h6>
                    <p>Add or edit users</p>
                  </div>
                  <i class="bi bi-chevron-right"></i>
                </router-link>

                <div class="quick-action-item" style="cursor: pointer;" @click="refreshStats">
                  <div class="action-icon action-icon-4">
                    <i class="bi bi-arrow-clockwise"></i>
                  </div>
                  <div class="action-content">
                    <h6>Refresh Data</h6>
                    <p>Update statistics</p>
                  </div>
                  <i class="bi bi-chevron-right"></i>
                </div>
              </div>
            </div>
          </div>

          <!-- Library Analytics -->
          <div class="col-lg-8">
            <div class="analytics-card">
              <div class="card-header-modern">
                <i class="bi bi-graph-up-arrow"></i>
                <h5>Library Analytics</h5>
              </div>
              <div class="analytics-body">
                <div class="row g-3">
                  <div class="col-md-6">
                    <div class="analytics-item">
                      <div class="analytics-icon analytics-icon-1">
                        <i class="bi bi-bookmark-star-fill"></i>
                      </div>
                      <div class="analytics-info">
                        <p class="analytics-label">Available Books</p>
                        <h3 class="analytics-value">{{ stats.totalBooks - stats.borrowedBooks }}</h3>
                        <div class="progress-bar-custom">
                          <div class="progress-fill progress-fill-1" 
                               :style="{ width: ((stats.totalBooks - stats.borrowedBooks) / stats.totalBooks * 100) + '%' }">
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div class="col-md-6">
                    <div class="analytics-item">
                      <div class="analytics-icon analytics-icon-2">
                        <i class="bi bi-hourglass-split"></i>
                      </div>
                      <div class="analytics-info">
                        <p class="analytics-label">Books in Circulation</p>
                        <h3 class="analytics-value">{{ stats.borrowedBooks }}</h3>
                        <div class="progress-bar-custom">
                          <div class="progress-fill progress-fill-2" 
                               :style="{ width: (stats.borrowedBooks / stats.totalBooks * 100) + '%' }">
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div class="col-md-6">
                    <div class="analytics-item">
                      <div class="analytics-icon analytics-icon-3">
                        <i class="bi bi-check2-circle"></i>
                      </div>
                      <div class="analytics-info">
                        <p class="analytics-label">Return Rate</p>
                        <h3 class="analytics-value">{{ calculateReturnRate() }}%</h3>
                        <div class="progress-bar-custom">
                          <div class="progress-fill progress-fill-3" 
                               :style="{ width: calculateReturnRate() + '%' }">
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div class="col-md-6">
                    <div class="analytics-item">
                      <div class="analytics-icon analytics-icon-4">
                        <i class="bi bi-activity"></i>
                      </div>
                      <div class="analytics-info">
                        <p class="analytics-label">Library Activity</p>
                        <h3 class="analytics-value">{{ stats.borrowedBooks + stats.returnedBooks }}</h3>
                        <div class="progress-bar-custom">
                          <div class="progress-fill progress-fill-4" 
                               :style="{ width: '85%' }">
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Recent Transactions -->
        <div class="transactions-card">
          <div class="card-header-modern">
            <div>
              <i class="bi bi-clock-history"></i>
              <h5>Recent Transactions</h5>
            </div>
            <router-link to="/admin-transactions" class="btn btn-view-all">
              View All <i class="bi bi-arrow-right"></i>
            </router-link>
          </div>
          <div class="transactions-body">
            <div v-if="recentTransactions.length === 0" class="empty-transactions">
              <i class="bi bi-inbox"></i>
              <p>No recent transactions</p>
            </div>
            <div v-else class="table-responsive">
              <table class="transactions-table">
                <thead>
                  <tr>
                    <th><i class="bi bi-book"></i> Book</th>
                    <th><i class="bi bi-person"></i> User</th>
                    <th><i class="bi bi-calendar-check"></i> Borrow Date</th>
                    <th><i class="bi bi-calendar-x"></i> Due Date</th>
                    <th><i class="bi bi-info-circle"></i> Status</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="transaction in recentTransactions" :key="transaction.id" class="transaction-row">
                    <td>
                      <div class="book-info">
                        <div class="book-icon-small">
                          <i class="bi bi-book-fill"></i>
                        </div>
                        <span class="book-title-small">{{ transaction.book_title }}</span>
                      </div>
                    </td>
                    <td>
                      <div class="user-info">
                        <div class="user-avatar">
                          {{ transaction.username.charAt(0).toUpperCase() }}
                        </div>
                        <span>{{ transaction.username }}</span>
                      </div>
                    </td>
                    <td>
                      <span class="date-badge">
                        <i class="bi bi-calendar3"></i>
                        {{ formatDate(transaction.borrow_date) }}
                      </span>
                    </td>
                    <td>
                      <span class="date-badge">
                        <i class="bi bi-calendar3"></i>
                        {{ formatDate(transaction.due_date) }}
                      </span>
                    </td>
                    <td>
                      <span class="status-badge-modern" :class="{
                        'status-borrowed-modern': transaction.status === 'borrowed',
                        'status-returned-modern': transaction.status === 'returned',
                        'status-overdue-modern': transaction.status === 'overdue'
                      }">
                        <i class="bi" :class="{
                          'bi-hourglass-split': transaction.status === 'borrowed',
                          'bi-check-circle-fill': transaction.status === 'returned',
                          'bi-exclamation-triangle-fill': transaction.status === 'overdue'
                        }"></i>
                        {{ transaction.status }}
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import axios from 'axios'

export default {
  name: 'Dashboard',
  data() {
    return {
      showNavbar: false,
      user: JSON.parse(localStorage.getItem('user') || '{}'),
      stats: {
        totalBooks: 0,
        borrowedBooks: 0,
        returnedBooks: 0,
        totalUsers: 0
      },
      recentTransactions: []
    }
  },
  mounted() {
    this.fetchStats()
    this.fetchRecentTransactions()
  },
  methods: {
    fetchStats() {
      // Fetch total books
      axios.get('http://localhost:3000/api/books')
        .then(response => {
          this.stats.totalBooks = response.data.length
        })
      
      // Fetch transactions
      axios.get('http://localhost:3000/api/transactions', {
        headers: { Authorization: localStorage.getItem('token') }
      })
        .then(response => {
          this.stats.borrowedBooks = response.data.filter(t => t.status === 'borrowed').length
          this.stats.returnedBooks = response.data.filter(t => t.status === 'returned').length
        })
      
      // Fetch users (assuming there's an endpoint)
      axios.get('http://localhost:3000/api/users', {
        headers: { Authorization: localStorage.getItem('token') }
      })
        .then(response => {
          this.stats.totalUsers = response.data.length
        })
        .catch(() => {
          this.stats.totalUsers = 0
        })
    },
    fetchRecentTransactions() {
      axios.get('http://localhost:3000/api/transactions', {
        headers: { Authorization: localStorage.getItem('token') }
      })
        .then(response => {
          this.recentTransactions = response.data.slice(0, 5)
        })
    },
    formatDate(date) {
      return new Date(date).toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      })
    },
    getCurrentDate() {
      return new Date().toLocaleDateString('id-ID', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })
    },
    calculateReturnRate() {
      const total = this.stats.borrowedBooks + this.stats.returnedBooks
      if (total === 0) return 0
      return Math.round((this.stats.returnedBooks / total) * 100)
    },
    refreshStats() {
      this.fetchStats()
      this.fetchRecentTransactions()
    },
    logout() {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      this.$router.push('/login')
    }
  }
}
</script>

