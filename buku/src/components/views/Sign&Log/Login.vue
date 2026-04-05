<template>
  <div class="container">
    <div class="row justify-content-center align-items-center min-vh-100">
      <div class="col-md-5">
        <div class="card shadow-lg">
          <div class="card-body p-5">
            <div class="text-center mb-4">
              <img src="/src/assets/logo.svg" alt="Logo" height="60">
              <h3 class="mt-3">Welcome Back!</h3>
              <p class="text-muted">Please login to your account</p>
            </div>
            
            <form @submit.prevent="handleLogin">
              <div class="mb-3">
                <label class="form-label">Username</label>
                <input 
                  type="text" 
                  class="form-control form-control-lg" 
                  v-model="form.username"
                  placeholder="Enter your username"
                  required
                >
              </div>
              
              <div class="mb-4">
                <label class="form-label">Password</label>
                <input 
                  type="password" 
                  class="form-control form-control-lg" 
                  v-model="form.password"
                  placeholder="Enter your password"
                  required
                >
              </div>
              
              <div class="mb-3">
                <button type="submit" class="btn btn-primary btn-lg w-100" :disabled="loading">
                  <span v-if="loading" class="spinner-border spinner-border-sm me-2"></span>
                  {{ loading ? 'Logging in...' : 'Login' }}
                </button>
              </div>
              
              <div class="mb-3">
                <button type="button" class="btn btn-outline-secondary btn-lg w-100" @click="goToHome">
                  Back to Home
                </button>
              </div>
              
              <div class="text-center">
                <p class="mb-0">Don't have an account? <router-link to="/register">Register here</router-link></p>
              </div>
            </form>
            
            <div v-if="error" class="alert alert-danger mt-3">
              {{ error }}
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
  name: 'Login',
  data() {
    return {
      form: {
        username: '',
        password: ''
      },
      loading: false,
      error: null
    }
  },
  methods: {
    async handleLogin() {
      this.loading = true
      this.error = null
      
      try {
        const response = await axios.post('http://localhost:3000/api/login', this.form)
        
        if (response.data.success) {
          localStorage.setItem('token', response.data.token)
          localStorage.setItem('user', JSON.stringify(response.data.user))
          
          // Redirect berdasarkan role
          if (response.data.user.role === 'admin') {
            this.$router.push('/dashboard')
          } else {
            this.$router.push('/books')
          }
        }
      } catch (error) {
        this.error = error.response?.data?.error || 'Login failed'
      } finally {
        this.loading = false
      }
    },
    goToHome() {
      this.$router.push('/')
    }
  }
}
</script>