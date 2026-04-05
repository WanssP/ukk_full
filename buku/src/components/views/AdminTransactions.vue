<template>
  <div>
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

    <div class="container py-4">
      <h3 class="mb-4">Transaction History</h3>

      <!-- Statistics Cards (Admin Only) -->
      <div v-if="user.role === 'admin'" class="row mb-4">
        <div class="col-md-3">
          <div class="card bg-warning text-white">
            <div class="card-body">
              <h6 class="card-title">Pending Requests</h6>
              <h3>{{ pendingCount }}</h3>
            </div>
          </div>
        </div>
        <div class="col-md-3">
          <div class="card bg-info text-white">
            <div class="card-body">
              <h6 class="card-title">Return Requests</h6>
              <h3>{{ returnRequestCount }}</h3>
            </div>
          </div>
        </div>
        <div class="col-md-3">
          <div class="card bg-primary text-white">
            <div class="card-body">
              <h6 class="card-title">Currently Borrowed</h6>
              <h3>{{ borrowedCount }}</h3>
            </div>
          </div>
        </div>
        <div class="col-md-3">
          <div class="card bg-success text-white">
            <div class="card-body">
              <h6 class="card-title">Completed</h6>
              <h3>{{ returnedCount }}</h3>
            </div>
          </div>
        </div>
      </div>

      <!-- Filter and Search -->
      <div class="row mb-4">
        <div class="col-md-3">
          <select class="form-select" v-model="statusFilter">
            <option value="">All Status</option>
            <option value="pending">Pending Approval</option>
            <option value="borrowed">Borrowed</option>
            <option value="return_requested">Return Requested</option>
            <option value="returned">Returned</option>
            <option value="rejected">Rejected</option>
            <option value="overdue">Overdue</option>
          </select>
        </div>
        <div class="col-md-6">
          <div class="input-group">
            <span class="input-group-text">
              <i class="bi bi-search"></i>
            </span>
            <input 
              type="text" 
              class="form-control" 
              v-model="searchQuery"
              placeholder="Search by book title or username..."
            >
            <button 
              v-if="searchQuery" 
              class="btn btn-outline-secondary" 
              @click="searchQuery = ''"
            >
              <i class="bi bi-x-lg"></i>
            </button>
          </div>
        </div>
      </div>

      <!-- Transactions Table -->
      <div class="card">
        <div class="card-body">
          <div class="table-responsive">
            <table class="table table-hover">
              <thead>
                <tr>
                  <th>No</th>
                  <th>Book Title</th>
                  <th>User</th>
                  <th>Borrow Date</th>
                  <th>Due Date</th>
                  <th>Return Date</th>
                  <th>Status</th>
                  <th>Fine</th>
                  <th>Notes</th>
                  <th v-if="user.role === 'admin' || user.role === 'user'">Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(transaction, index) in filteredTransactions" :key="transaction.id">
                  <td>{{ index + 1 }}</td>
                  <td>{{ transaction.book_title }}</td>
                  <td>{{ transaction.username }}</td>
                  <td>{{ formatDate(transaction.borrow_date) }}</td>
                  <td>{{ formatDate(transaction.due_date) }}</td>
                  <td>{{ transaction.return_date ? formatDate(transaction.return_date) : '-' }}</td>
                  <td>
                    <span class="badge" :class="getStatusBadgeClass(transaction.status)">
                      {{ getStatusLabel(transaction.status) }}
                    </span>
                  </td>
                  <td>Rp {{ transaction.fine.toLocaleString('id-ID') }}</td>
                  <td>
                    <small class="text-muted">{{ transaction.notes || '-' }}</small>
                  </td>
                  <td>
                    <!-- Admin: Approve/Reject Pending Borrow Request -->
                    <div v-if="user.role === 'admin' && transaction.status === 'pending'" class="btn-group-vertical btn-group-sm">
                      <button 
                        class="btn btn-success btn-sm mb-1"
                        @click="approveBorrow(transaction.id)"
                        title="Approve borrow request"
                      >
                        <i class="bi bi-check-circle"></i> Approve
                      </button>
                      <button 
                        class="btn btn-danger btn-sm"
                        @click="rejectBorrow(transaction.id)"
                        title="Reject borrow request"
                      >
                        <i class="bi bi-x-circle"></i> Reject
                      </button>
                    </div>

                    <!-- Admin: Confirm Return Request -->
                    <div v-if="user.role === 'admin' && transaction.status === 'return_requested'" class="btn-group-vertical btn-group-sm">
                      <button 
                        class="btn btn-primary btn-sm"
                        @click="confirmReturn(transaction.id)"
                        title="Confirm return"
                      >
                        <i class="bi bi-check2-square"></i> Confirm Return
                      </button>
                    </div>

                    <!-- User: Request Return (only for borrowed books) -->
                    <div v-if="transaction.status === 'borrowed' && transaction.user_id === user.id">
                      <button 
                        class="btn btn-sm btn-warning"
                        @click="requestReturn(transaction.id)"
                        title="Request book return"
                      >
                        <i class="bi bi-arrow-return-left"></i> Request Return
                      </button>
                    </div>

                    <!-- Admin: Direct Return (backward compatibility) -->
                    <div v-if="user.role === 'admin' && transaction.status === 'borrowed'">
                      <button 
                        class="btn btn-sm btn-success mt-1"
                        @click="returnBook(transaction.id)"
                        title="Direct return (admin)"
                      >
                        <i class="bi bi-check-circle"></i> Direct Return
                      </button>
                    </div>

                    <!-- Pending/Return Requested Status Info for User -->
                    <div v-if="transaction.user_id === user.id && (transaction.status === 'pending' || transaction.status === 'return_requested')">
                      <small class="text-muted">
                        <i class="bi bi-clock-history"></i> Waiting for admin...
                      </small>
                    </div>

                    <!-- Rejected Status Info -->
                    <div v-if="transaction.status === 'rejected'">
                      <span class="badge bg-secondary">Rejected</span>
                    </div>

                    <!-- Admin: Delete Transaction -->
                    <button 
                      v-if="user.role === 'admin'"
                      class="btn btn-sm btn-outline-danger mt-1"
                      @click="deleteTransaction(transaction.id)"
                      title="Delete transaction"
                    >
                      <i class="bi bi-trash"></i>
                    </button>
                  </td>
                </tr>
                <tr v-if="filteredTransactions.length === 0">
                  <td colspan="10" class="text-center text-muted py-4">
                    No transactions found
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <!-- Reject Modal -->
    <div class="modal fade" id="rejectModal" tabindex="-1" ref="rejectModal">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Reject Borrow Request</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
          </div>
          <div class="modal-body">
            <div class="mb-3">
              <label class="form-label">Reason for rejection:</label>
              <textarea 
                class="form-control" 
                v-model="rejectReason" 
                rows="3"
                placeholder="Enter reason..."
              ></textarea>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
            <button type="button" class="btn btn-danger" @click="confirmReject">
              <i class="bi bi-x-circle"></i> Reject
            </button>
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
  name: 'Transactions',
  data() {
    return {
      user: JSON.parse(localStorage.getItem('user') || '{}'),
      transactions: [],
      statusFilter: '',
      searchQuery: '',
      showNavbar: false,
      rejectReason: '',
      selectedTransactionId: null,
      rejectModal: null
    }
  },
  computed: {
    filteredTransactions() {
      let filtered = this.transactions

      // Filter by status
      if (this.statusFilter) {
        filtered = filtered.filter(t => t.status === this.statusFilter)
      }

      // Filter by search query
      if (this.searchQuery) {
        const query = this.searchQuery.toLowerCase()
        filtered = filtered.filter(t => 
          t.book_title.toLowerCase().includes(query) ||
          t.username.toLowerCase().includes(query)
        )
      }

      return filtered
    },
    pendingCount() {
      return this.transactions.filter(t => t.status === 'pending').length
    },
    returnRequestCount() {
      return this.transactions.filter(t => t.status === 'return_requested').length
    },
    borrowedCount() {
      return this.transactions.filter(t => t.status === 'borrowed').length
    },
    returnedCount() {
      return this.transactions.filter(t => t.status === 'returned').length
    }
  },
  mounted() {
    this.fetchTransactions()
    // Initialize Bootstrap modal
    if (this.$refs.rejectModal) {
      this.rejectModal = new Modal(this.$refs.rejectModal)
    }
  },
  methods: {
    fetchTransactions() {
      axios.get('http://localhost:3000/api/transactions', {
        headers: { Authorization: localStorage.getItem('token') }
      })
        .then(response => {
          this.transactions = response.data
        })
        .catch(error => {
          console.error('Error fetching transactions:', error)
        })
    },
    formatDate(date) {
      return new Date(date).toLocaleDateString('id-ID')
    },
    getStatusBadgeClass(status) {
      const classes = {
        'pending': 'bg-warning text-dark',
        'borrowed': 'bg-primary',
        'return_requested': 'bg-info text-dark',
        'returned': 'bg-success',
        'rejected': 'bg-danger',
        'overdue': 'bg-danger'
      }
      return classes[status] || 'bg-secondary'
    },
    getStatusLabel(status) {
      const labels = {
        'pending': '⏳ Pending Approval',
        'borrowed': '📖 Borrowed',
        'return_requested': '🔄 Return Requested',
        'returned': '✅ Returned',
        'rejected': '❌ Rejected',
        'overdue': '⚠️ Overdue'
      }
      return labels[status] || status
    },
    // Admin: Approve borrow request
    approveBorrow(transactionId) {
      if (confirm('Approve this borrow request?')) {
        axios.put(`http://localhost:3000/api/transactions/${transactionId}/approve`, {}, {
          headers: { Authorization: localStorage.getItem('token') }
        })
          .then(response => {
            alert(response.data.message || 'Borrow request approved!')
            this.fetchTransactions()
          })
          .catch(error => {
            alert('Error: ' + (error.response?.data?.error || 'Failed to approve'))
          })
      }
    },
    // Admin: Reject borrow request
    rejectBorrow(transactionId) {
      this.selectedTransactionId = transactionId
      this.rejectReason = ''
      this.rejectModal.show()
    },
    confirmReject() {
      if (!this.rejectReason.trim()) {
        alert('Please enter a reason for rejection')
        return
      }

      axios.put(`http://localhost:3000/api/transactions/${this.selectedTransactionId}/reject`, {
        reason: this.rejectReason
      }, {
        headers: { Authorization: localStorage.getItem('token') }
      })
        .then(response => {
          alert(response.data.message || 'Borrow request rejected')
          this.rejectModal.hide()
          this.fetchTransactions()
        })
        .catch(error => {
          alert('Error: ' + (error.response?.data?.error || 'Failed to reject'))
        })
    },
    // User: Request return
    requestReturn(transactionId) {
      if (confirm('Request to return this book?')) {
        axios.put(`http://localhost:3000/api/transactions/${transactionId}/request-return`, {}, {
          headers: { Authorization: localStorage.getItem('token') }
        })
          .then(response => {
            alert(response.data.message || 'Return request submitted!')
            this.fetchTransactions()
          })
          .catch(error => {
            alert('Error: ' + (error.response?.data?.error || 'Failed to request return'))
          })
      }
    },
    // Admin: Confirm return
    confirmReturn(transactionId) {
      if (confirm('Confirm this book return?')) {
        axios.put(`http://localhost:3000/api/transactions/${transactionId}/confirm-return`, {}, {
          headers: { Authorization: localStorage.getItem('token') }
        })
          .then(response => {
            const fine = response.data.fine || 0
            if (fine > 0) {
              alert(`Return confirmed! Fine: Rp ${fine.toLocaleString('id-ID')}`)
            } else {
              alert('Return confirmed successfully!')
            }
            this.fetchTransactions()
          })
          .catch(error => {
            alert('Error: ' + (error.response?.data?.error || 'Failed to confirm return'))
          })
      }
    },
    // Admin: Direct return (backward compatibility)
    returnBook(transactionId) {
      if (confirm('Directly return this book? (This will skip return request process)')) {
        axios.put(`http://localhost:3000/api/transactions/${transactionId}/return`, {}, {
          headers: { Authorization: localStorage.getItem('token') }
        })
          .then(response => {
            if (response.data.fine > 0) {
              alert(`Book returned with fine: Rp ${response.data.fine.toLocaleString('id-ID')}`)
            } else {
              alert('Book returned successfully!')
            }
            this.fetchTransactions()
          })
          .catch(error => {
            alert('Error returning book: ' + error.response?.data?.error)
          })
      }
    },
    deleteTransaction(id) {
      if (confirm('Are you sure you want to delete this transaction?')) {
        axios.delete(`http://localhost:3000/api/transactions/${id}`, {
          headers: { Authorization: localStorage.getItem('token') }
        })
          .then(() => {
            alert('Transaction deleted successfully!')
            this.fetchTransactions()
          })
          .catch(error => {
            alert('Error deleting transaction: ' + error.response?.data?.error)
          })
      }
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
.btn-group-vertical {
  width: 100%;
}

.badge {
  font-size: 0.85rem;
  padding: 0.4rem 0.6rem;
}

.card {
  box-shadow: 0 0 10px rgba(0,0,0,0.1);
}

.table td {
  vertical-align: middle;
}

.btn-sm {
  font-size: 0.8rem;
}

/* Responsive buttons */
@media (max-width: 768px) {
  .btn-group-vertical {
    display: flex;
    flex-direction: column;
  }
  
  .btn-group-vertical .btn {
    margin-bottom: 0.25rem;
  }
}
</style>