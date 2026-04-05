<template>
  <div class="container">
    <div class="row justify-content-center align-items-center min-vh-100">
      <div class="col-md-6">
        <div class="card shadow-lg">
          <div class="card-body p-5">
            <div class="text-center mb-4">
              <img src="/src/assets/logo.svg" alt="Logo" height="60">
              <h3 class="mt-3">Create Account</h3>
              <p class="text-muted">Join our library community today!</p>
            </div>
            
            <form @submit.prevent="handleRegister">
              <div class="row">
                <div class="col-md-6 mb-3">
                  <label class="form-label">Username</label>
                  <input 
                    type="text" 
                    class="form-control" 
                    v-model="form.username"
                    required
                  >
                </div>
                
                <div class="col-md-6 mb-3">
                  <label class="form-label">Email</label>
                  <input 
                    type="email" 
                    class="form-control" 
                    v-model="form.email"
                    required
                  >
                </div>
              </div>
              
              <div class="row">
                <div class="col-md-6 mb-3">
                  <label class="form-label">Password</label>
                  <input 
                    type="password" 
                    class="form-control" 
                    v-model="form.password"
                    required
                  >
                </div>
                
                <div class="col-md-6 mb-3">
                  <label class="form-label">Confirm Password</label>
                  <input 
                    type="password" 
                    class="form-control" 
                    v-model="form.confirmPassword"
                    required
                  >
                </div>
              </div>
              
              <div class="mb-4">
                <div class="form-check">
                  <input class="form-check-input" type="checkbox" v-model="form.agree" required>
                  <label class="form-check-label">
                    I agree to the <a href="#">Terms & Conditions</a>
                  </label>
                </div>
              </div>
              
              <div class="mb-3">
                <button type="submit" class="btn btn-primary btn-lg w-100" :disabled="loading">
                  <span v-if="loading" class="spinner-border spinner-border-sm me-2"></span>
                  {{ loading ? 'Creating account...' : 'Register' }}
                </button>
              </div>
              
              <div class="mb-3">
                <button type="button" class="btn btn-outline-secondary btn-lg w-100" @click="goToHome">
                  Back to Home
                </button>
              </div>
              
              <div class="text-center">
                <p class="mb-0">Already have an account? <router-link to="/login">Login here</router-link></p>
              </div>
            </form>
            
            <div v-if="error" class="alert alert-danger mt-3">
              {{ error }}
            </div>
            
            <div v-if="success" class="alert alert-success mt-3">
              Registration successful! <router-link to="/login">Login now</router-link>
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
  name: 'Register',
  data() {
    return {
      form: {
        username: '',
        email: '',
        password: '',
        confirmPassword: '',
        agree: false
      },
      loading: false,
      error: null,
      success: false
    }
  },
  methods: {
    async handleRegister() {
      if (this.form.password !== this.form.confirmPassword) {
        this.error = 'Passwords do not match'
        return
      }
      
      this.loading = true
      this.error = null
      
      try {
        const response = await axios.post('http://localhost:3000/api/register', {
          username: this.form.username,
          email: this.form.email,
          password: this.form.password,
          role: 'user'
        })
        
        if (response.data.success) {
          this.success = true
          this.form = {
            username: '',
            email: '',
            password: '',
            confirmPassword: '',
            agree: false
          }
        }
      } catch (error) {
        this.error = error.response?.data?.error || 'Registration failed'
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