<template>
  <div class="landing-page">
    <!-- Navbar with glass effect -->
    <nav class="navbar navbar-expand-lg navbar-glass fixed-top">
      <div class="container">
        <router-link to="/" class="navbar-brand d-flex align-items-center">
          <div class="logo-circle">
            <i class="bi bi-book-half"></i>
          </div>
          <span class="ms-2 brand-text">VokasiRead</span>
        </router-link>
        
        <button class="navbar-toggler border-0" type="button" @click="showNavbar = !showNavbar">
          <span class="navbar-toggler-icon"></span>
        </button>
        
        <div class="collapse navbar-collapse" :class="{ show: showNavbar }" id="navbarNav">
          <ul class="navbar-nav mx-auto">
            <li class="nav-item">
              <a href="#home" class="nav-link" @click="showNavbar = false">
                <i class="bi bi-house-door"></i> Home
              </a>
            </li>
            <li class="nav-item">
              <a href="#books" class="nav-link" @click="showNavbar = false">
                <i class="bi bi-book"></i> Books
              </a>
            </li>
            <li class="nav-item">
              <a href="#features" class="nav-link" @click="showNavbar = false">
                <i class="bi bi-stars"></i> Features
              </a>
            </li>
            <li class="nav-item">
              <a href="#contact" class="nav-link" @click="showNavbar = false">
                <i class="bi bi-envelope-heart"></i> Contact
              </a>
            </li>
          </ul>
          
          <ul class="navbar-nav">
            <li class="nav-item">
              <router-link to="/login" class="btn btn-login-custom">
                <i class="bi bi-box-arrow-in-right"></i> Login
              </router-link>
            </li>
            <li class="nav-item">
              <router-link to="/register" class="btn btn-register-custom ms-2">
                <i class="bi bi-person-plus"></i> Register
              </router-link>
            </li>
          </ul>
        </div>
      </div>
    </nav>
    
    <!-- Hero Section with particles effect -->
    <section id="home" class="hero-section">
      <div class="hero-background">
        <div class="floating-shapes">
          <div class="shape shape-1"></div>
          <div class="shape shape-2"></div>
          <div class="shape shape-3"></div>
          <div class="shape shape-4"></div>
        </div>
      </div>
      
      <div class="container">
        <div class="row align-items-center min-vh-100">
          <div class="col-lg-6 hero-content">
            <div class="badge-custom mb-3">
              <i class="bi bi-stars"></i> Your Digital Library
            </div>
            <h1 class="display-3 fw-bold mb-4 hero-title">
              Discover Your Next 
              <span class="gradient-text">Adventure</span>
            </h1>
            <p class="lead mb-4 hero-subtitle">
              Explore thousands of books, manage your reading journey, and unlock endless knowledge with our cutting-edge library management system.
            </p>
            <div class="d-flex gap-3 hero-buttons">
              <router-link to="/register" class="btn btn-primary-custom btn-lg">
                <i class="bi bi-rocket-takeoff"></i> Get Started
              </router-link>
              <a href="#books" class="btn btn-outline-custom btn-lg">
                <i class="bi bi-search"></i> Explore Books
              </a>
            </div>
            
            <!-- Stats -->
            <div class="stats-row mt-5">
              <div class="stat-item">
                <h3 class="stat-number">10K+</h3>
                <p class="stat-label">Books</p>
              </div>
              <div class="stat-item">
                <h3 class="stat-number">5K+</h3>
                <p class="stat-label">Members</p>
              </div>
              <div class="stat-item">
                <h3 class="stat-number">98%</h3>
                <p class="stat-label">Satisfaction</p>
              </div>
            </div>
          </div>
          
          <div class="col-lg-6">
            <div class="hero-image-container">
              <div class="floating-card card-1">
                <i class="bi bi-book-fill"></i>
                <span>Fiction</span>
              </div>
              <div class="floating-card card-2">
                <i class="bi bi-lightbulb-fill"></i>
                <span>Science</span>
              </div>
              <div class="floating-card card-3">
                <i class="bi bi-globe"></i>
                <span>History</span>
              </div>
              <img src="/src/assets/inaki-del-olmo-NIJuEQw0RKg-unsplash (1).jpg" 
                   alt="Hero Image" 
                   class="hero-image">
            </div>
          </div>
        </div>
      </div>
      
      <!-- Scroll indicator -->
      <div class="scroll-indicator">
        <a href="#books">
          <i class="bi bi-chevron-down"></i>
        </a>
      </div>
    </section>

    <!-- Books Section -->
    <section id="books" class="py-5 books-section">
      <div class="container">
        <div class="section-header text-center mb-5">
          <span class="section-badge">Our Collection</span>
          <h2 class="section-title mt-3">Popular Books</h2>
          <p class="section-subtitle">Discover the most loved books by our community</p>
        </div>
        
        <div class="row g-4">
          <div v-for="(book, index) in popularBooks" 
               :key="book.id" 
               class="col-md-6 col-lg-4"
               :style="{ animationDelay: `${index * 0.1}s` }">
            <div class="book-card">
              <div class="book-image-wrapper">
                <img :src="book.cover_image || '/src/assets/book-cover.jpg'" 
                     class="book-image" 
                     alt="Book Cover">
                <div class="book-overlay">
                  <router-link to="/register" class="btn btn-overlay">
                    <i class="bi bi-book"></i> Borrow Now
                  </router-link>
                </div>
                <span class="stock-badge" :class="book.stock > 0 ? 'available' : 'unavailable'">
                  {{ book.stock > 0 ? 'Available' : 'Out of Stock' }}
                </span>
              </div>
              <div class="book-content">
                <h5 class="book-title">{{ book.title }}</h5>
                <p class="book-author">
                  <i class="bi bi-person"></i> {{ book.author }}
                </p>
                <p class="book-description">{{ book.description.substring(0, 100) }}...</p>
                <div class="book-footer">
                  <span class="stock-info">
                    <i class="bi bi-box"></i> {{ book.stock }} in stock
                  </span>
                  <div class="rating">
                    <i class="bi bi-star-fill"></i>
                    <i class="bi bi-star-fill"></i>
                    <i class="bi bi-star-fill"></i>
                    <i class="bi bi-star-fill"></i>
                    <i class="bi bi-star-half"></i>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div class="text-center mt-5">
          <router-link to="/register" class="btn btn-primary-custom btn-lg">
            <i class="bi bi-grid-3x3-gap"></i> View All Books
          </router-link>
        </div>
      </div>
    </section>

    <!-- Features Section -->
    <section id="features" class="py-5 features-section">
      <div class="container">
        <div class="section-header text-center mb-5">
          <span class="section-badge">Why Choose Us</span>
          <h2 class="section-title mt-3">Amazing Features</h2>
          <p class="section-subtitle">Everything you need for a perfect library experience</p>
        </div>
        
        <div class="row g-4">
          <div class="col-md-6 col-lg-4">
            <div class="feature-card">
              <div class="feature-icon">
                <i class="bi bi-collection"></i>
              </div>
              <h4 class="feature-title">Vast Collection</h4>
              <p class="feature-description">
                Access over 10,000 books across fiction, non-fiction, academic, and more. Always growing!
              </p>
              <a href="#books" class="feature-link">
                Explore Now <i class="bi bi-arrow-right"></i>
              </a>
            </div>
          </div>
          
          <div class="col-md-6 col-lg-4">
            <div class="feature-card">
              <div class="feature-icon">
                <i class="bi bi-lightning-charge"></i>
              </div>
              <h4 class="feature-title">Quick Borrowing</h4>
              <p class="feature-description">
                Borrow books instantly with our streamlined process. Return reminders sent automatically.
              </p>
              <a href="#" class="feature-link">
                Learn More <i class="bi bi-arrow-right"></i>
              </a>
            </div>
          </div>
          
          <div class="col-md-6 col-lg-4">
            <div class="feature-card">
              <div class="feature-icon">
                <i class="bi bi-shield-check"></i>
              </div>
              <h4 class="feature-title">100% Secure</h4>
              <p class="feature-description">
                Your data is protected with industry-standard encryption and secure authentication.
              </p>
              <a href="#" class="feature-link">
                Privacy Policy <i class="bi bi-arrow-right"></i>
              </a>
            </div>
          </div>
          
          <div class="col-md-6 col-lg-4">
            <div class="feature-card">
              <div class="feature-icon">
                <i class="bi bi-phone"></i>
              </div>
              <h4 class="feature-title">Mobile Friendly</h4>
              <p class="feature-description">
                Access your library anywhere, anytime on any device with our responsive design.
              </p>
              <a href="#" class="feature-link">
                Download App <i class="bi bi-arrow-right"></i>
              </a>
            </div>
          </div>
          
          <div class="col-md-6 col-lg-4">
            <div class="feature-card">
              <div class="feature-icon">
                <i class="bi bi-search"></i>
              </div>
              <h4 class="feature-title">Smart Search</h4>
              <p class="feature-description">
                Find any book in seconds with our powerful search and filtering capabilities.
              </p>
              <a href="#" class="feature-link">
                Try Search <i class="bi bi-arrow-right"></i>
              </a>
            </div>
          </div>
          
          <div class="col-md-6 col-lg-4">
            <div class="feature-card">
              <div class="feature-icon">
                <i class="bi bi-heart"></i>
              </div>
              <h4 class="feature-title">Personalized</h4>
              <p class="feature-description">
                Get book recommendations based on your reading history and preferences.
              </p>
              <a href="#" class="feature-link">
                Get Started <i class="bi bi-arrow-right"></i>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Contact Section -->
    <section id="contact" class="py-5 contact-section">
      <div class="container">
        <div class="row align-items-center">
          <div class="col-lg-5 mb-4 mb-lg-0">
            <div class="contact-info">
              <span class="section-badge">Get In Touch</span>
              <h2 class="section-title mt-3 mb-4">Let's Connect</h2>
              <p class="mb-4">
                Have questions or suggestions? We'd love to hear from you. Send us a message and we'll respond as soon as possible.
              </p>
              
              <div class="contact-details">
                <div class="contact-item">
                  <div class="contact-icon">
                    <i class="bi bi-envelope-fill"></i>
                  </div>
                  <div>
                    <h6>Email</h6>
                    <p>info@libraryhub.com</p>
                  </div>
                </div>
                
                <div class="contact-item">
                  <div class="contact-icon">
                    <i class="bi bi-telephone-fill"></i>
                  </div>
                  <div>
                    <h6>Phone</h6>
                    <p>+62 123 4567 890</p>
                  </div>
                </div>
                
                <div class="contact-item">
                  <div class="contact-icon">
                    <i class="bi bi-geo-alt-fill"></i>
                  </div>
                  <div>
                    <h6>Location</h6>
                    <p>Jl. Library No. 123, Jakarta</p>
                  </div>
                </div>
              </div>
              
              <div class="social-links mt-4">
                <a href="#" class="social-link"><i class="bi bi-facebook"></i></a>
                <a href="#" class="social-link"><i class="bi bi-twitter"></i></a>
                <a href="#" class="social-link"><i class="bi bi-instagram"></i></a>
                <a href="#" class="social-link"><i class="bi bi-linkedin"></i></a>
              </div>
            </div>
          </div>
          
          <div class="col-lg-7">
            <div class="contact-form-wrapper">
              <form @submit.prevent="submitContact" class="contact-form">
                <div class="row g-3">
                  <div class="col-md-6">
                    <div class="form-floating">
                      <input type="text" class="form-control" id="name" placeholder="Your Name" required>
                      <label for="name"><i class="bi bi-person"></i> Your Name</label>
                    </div>
                  </div>
                  <div class="col-md-6">
                    <div class="form-floating">
                      <input type="email" class="form-control" id="email" placeholder="Your Email" required>
                      <label for="email"><i class="bi bi-envelope"></i> Your Email</label>
                    </div>
                  </div>
                  <div class="col-12">
                    <div class="form-floating">
                      <input type="text" class="form-control" id="subject" placeholder="Subject" required>
                      <label for="subject"><i class="bi bi-chat-dots"></i> Subject</label>
                    </div>
                  </div>
                  <div class="col-12">
                    <div class="form-floating">
                      <textarea class="form-control" id="message" placeholder="Your Message" style="height: 150px" required></textarea>
                      <label for="message"><i class="bi bi-pencil"></i> Your Message</label>
                    </div>
                  </div>
                  <div class="col-12">
                    <button type="submit" class="btn btn-primary-custom btn-lg w-100">
                      <i class="bi bi-send"></i> Send Message
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Footer -->
    <footer class="footer">
      <div class="container">
        <div class="row g-4 pb-4">
          <div class="col-lg-4">
            <div class="footer-brand">
              <div class="logo-circle mb-3">
                <i class="bi bi-book-half"></i>
              </div>
              <h5>VokasiRead</h5>
              <p class="text-muted">Your gateway to endless knowledge and stories. Join thousands of readers today.</p>
            </div>
          </div>
          
          <div class="col-lg-2 col-md-4">
            <h6 class="footer-title">Quick Links</h6>
            <ul class="footer-links">
              <li><a href="#home">Home</a></li>
              <li><a href="#books">Books</a></li>
              <li><a href="#features">Features</a></li>
              <li><a href="#contact">Contact</a></li>
            </ul>
          </div>
          
          <div class="col-lg-2 col-md-4">
            <h6 class="footer-title">Categories</h6>
            <ul class="footer-links">
              <li><a href="#">Fiction</a></li>
              <li><a href="#">Non-Fiction</a></li>
              <li><a href="#">Science</a></li>
              <li><a href="#">History</a></li>
            </ul>
          </div>
          
          <div class="col-lg-2 col-md-4">
            <h6 class="footer-title">Support</h6>
            <ul class="footer-links">
              <li><a href="#">Help Center</a></li>
              <li><a href="#">Privacy Policy</a></li>
              <li><a href="#">Terms of Service</a></li>
              <li><a href="#">FAQ</a></li>
            </ul>
          </div>
          
          <div class="col-lg-2">
            <h6 class="footer-title">Newsletter</h6>
            <p class="text-muted small">Subscribe to get updates</p>
            <div class="newsletter-form">
              <input type="email" class="form-control" placeholder="Your email">
              <button class="btn btn-primary-custom mt-2 w-100">
                <i class="bi bi-send"></i>
              </button>
            </div>
          </div>
        </div>
        
        <div class="footer-bottom pt-4 mt-4">
          <div class="row align-items-center">
            <div class="col-md-6 text-center text-md-start">
              <p class="mb-0 text-muted">© 2026 VokasiRead. All rights reserved.</p>
            </div>
            <div class="col-md-6 text-center text-md-end mt-3 mt-md-0">
              <div class="social-links">
                <a href="#" class="social-link"><i class="bi bi-facebook"></i></a>
                <a href="#" class="social-link"><i class="bi bi-twitter"></i></a>
                <a href="#" class="social-link"><i class="bi bi-instagram"></i></a>
                <a href="#" class="social-link"><i class="bi bi-linkedin"></i></a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  </div>
</template>

<script>
import axios from 'axios'

export default {
  name: 'LandingPage',
  data() {
    return {
      popularBooks: [],
      showNavbar: false
    }
  },
  mounted() {
    this.fetchBooks()
    this.handleScroll()
    window.addEventListener('scroll', this.handleScroll)
  },
  beforeUnmount() {
    window.removeEventListener('scroll', this.handleScroll)
  },
  methods: {
    fetchBooks() {
      axios.get('http://localhost:3000/api/books')
        .then(response => {
          this.popularBooks = response.data.slice(0, 6)
        })
        .catch(error => {
          console.error('Error fetching books:', error)
        })
    },

    submitContact() {
      alert('Thank you for your message! We will contact you soon.')
    },

    handleScroll() {
      const navbar = document.querySelector('.navbar-glass')
      if (window.scrollY > 100) {
        navbar.classList.add('scrolled')
      } else {
        navbar.classList.remove('scrolled')
      }
    }
  }
}
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap');

* {
  font-family: 'Inter', sans-serif;
}

.landing-page {
  overflow-x: hidden;
}

/* Navbar Styles */
.navbar-glass {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  box-shadow: 0 2px 20px rgba(0, 0, 0, 0.05);
  transition: all 0.3s ease;
  padding: 1rem 0;
}

.navbar-glass.scrolled {
  background: rgba(255, 255, 255, 0.98);
  box-shadow: 0 2px 30px rgba(0, 0, 0, 0.1);
  padding: 0.5rem 0;
}

.logo-circle {
  width: 45px;
  height: 45px;
  background: linear-gradient(135deg, #A67C52 0%, #8B6F47 100%);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 1.3rem;
  box-shadow: 0 4px 15px rgba(166, 124, 82, 0.3);
}

.brand-text {
  font-weight: 700;
  font-size: 1.3rem;
  background: linear-gradient(135deg, #ffffff 0%, #ffffff 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.nav-link {
  font-weight: 500;
  color: #333 !important;
  transition: all 0.3s ease;
  padding: 0.5rem 1rem !important;
  border-radius: 8px;
}

.nav-link:hover {
  color: #ffffff !important;
  background: rgba(166, 124, 82, 0.1);
}

.btn-login-custom {
  background: transparent;
  border: 2px solid #A67C52;
  color: #ffffff;
  font-weight: 600;
  padding: 0.5rem 1.5rem;
  border-radius: 10px;
  transition: all 0.3s ease;
}

.btn-login-custom:hover {
  background: #A67C52;
  color: white;
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(166, 124, 82, 0.3);
}

.btn-register-custom {
  background: linear-gradient(135deg, #A67C52 0%, #8B6F47 100%);
  color: white;
  font-weight: 600;
  padding: 0.5rem 1.5rem;
  border-radius: 10px;
  border: none;
  transition: all 0.3s ease;
}

.btn-register-custom:hover {
  transform: translateY(-2px);
  box-shadow: 0 5px 20px rgba(166, 124, 82, 0.4);
}

/* Hero Section */
.hero-section {
  position: relative;
  background: linear-gradient(135deg, #FFF8F0 0%, #F5E6D3 100%);
  overflow: hidden;
  padding-top: 80px;
}

.hero-background {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  overflow: hidden;
}

.floating-shapes {
  position: absolute;
  width: 100%;
  height: 100%;
}

.shape {
  position: absolute;
  border-radius: 50%;
  opacity: 0.1;
  animation: float 20s infinite ease-in-out;
}

.shape-1 {
  width: 300px;
  height: 300px;
  background: linear-gradient(135deg, #A67C52 0%, #8B6F47 100%);
  top: -100px;
  left: -100px;
  animation-delay: 0s;
}

.shape-2 {
  width: 200px;
  height: 200px;
  background: linear-gradient(135deg, #D4A574 0%, #B8936D 100%);
  top: 50%;
  right: -50px;
  animation-delay: 2s;
}

.shape-3 {
  width: 150px;
  height: 150px;
  background: linear-gradient(135deg, #C9A882 0%, #A88B6A 100%);
  bottom: 10%;
  left: 10%;
  animation-delay: 4s;
}

.shape-4 {
  width: 250px;
  height: 250px;
  background: linear-gradient(135deg, #E5C9A8 0%, #C4A57C 100%);
  bottom: -100px;
  right: 20%;
  animation-delay: 1s;
}

@keyframes float {
  0%, 100% {
    transform: translateY(0) rotate(0deg);
  }
  50% {
    transform: translateY(-30px) rotate(180deg);
  }
}

.hero-content {
  position: relative;
  z-index: 2;
  animation: fadeInUp 0.8s ease;
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.badge-custom {
  display: inline-block;
  background: rgba(166, 124, 82, 0.1);
  color: #A67C52;
  padding: 0.5rem 1.5rem;
  border-radius: 50px;
  font-weight: 600;
  font-size: 0.9rem;
}

.hero-title {
  font-weight: 800;
  color: #1a1a2e;
  line-height: 1.2;
}

.gradient-text {
  background: linear-gradient(135deg, #A67C52 0%, #8B6F47 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.hero-subtitle {
  color: #666;
  font-size: 1.1rem;
  line-height: 1.8;
}

.btn-primary-custom {
  background: linear-gradient(135deg, #A67C52 0%, #8B6F47 100%);
  color: white;
  font-weight: 600;
  padding: 1rem 2rem;
  border-radius: 12px;
  border: none;
  transition: all 0.3s ease;
  box-shadow: 0 5px 20px rgba(166, 124, 82, 0.3);
}

.btn-primary-custom:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 30px rgba(166, 124, 82, 0.4);
}

.btn-outline-custom {
  background: white;
  color: #A67C52;
  font-weight: 600;
  padding: 1rem 2rem;
  border-radius: 12px;
  border: 2px solid #A67C52;
  transition: all 0.3s ease;
}

.btn-outline-custom:hover {
  background: #A67C52;
  color: white;
  transform: translateY(-3px);
  box-shadow: 0 8px 30px rgba(166, 124, 82, 0.3);
}

.stats-row {
  display: flex;
  gap: 3rem;
}

.stat-item {
  text-align: center;
}

.stat-number {
  font-size: 2.5rem;
  font-weight: 800;
  background: linear-gradient(135deg, #A67C52 0%, #8B6F47 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin-bottom: 0.5rem;
}

.stat-label {
  color: #666;
  font-weight: 500;
  margin: 0;
}

.hero-image-container {
  position: relative;
  animation: fadeInRight 0.8s ease;
}

@keyframes fadeInRight {
  from {
    opacity: 0;
    transform: translateX(30px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

.hero-image {
  width: 100%;
  border-radius: 30px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15);
  position: relative;
  z-index: 1;
}

.floating-card {
  position: absolute;
  background: white;
  padding: 1rem 1.5rem;
  border-radius: 15px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  gap: 0.8rem;
  font-weight: 600;
  z-index: 2;
  animation: floatCard 3s infinite ease-in-out;
}

.floating-card i {
  font-size: 1.5rem;
  color: #A67C52;
}

.card-1 {
  top: 10%;
  left: -5%;
  animation-delay: 0s;
}

.card-2 {
  top: 50%;
  right: -5%;
  animation-delay: 1s;
}

.card-3 {
  bottom: 10%;
  left: 10%;
  animation-delay: 2s;
}

@keyframes floatCard {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-10px);
  }
}

.scroll-indicator {
  position: absolute;
  bottom: 30px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 2;
}

.scroll-indicator a {
  display: block;
  color: #A67C52;
  font-size: 2rem;
  animation: bounce 2s infinite;
}

@keyframes bounce {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(10px);
  }
}

/* Section Styles */
.section-badge {
  display: inline-block;
  background: rgba(166, 124, 82, 0.1);
  color: #A67C52;
  padding: 0.5rem 1.5rem;
  border-radius: 50px;
  font-weight: 600;
  font-size: 0.9rem;
}

.section-title {
  font-size: 2.5rem;
  font-weight: 800;
  color: #1a1a2e;
}

.section-subtitle {
  color: #666;
  font-size: 1.1rem;
}

/* Books Section */
.books-section {
  background: white;
}

.book-card {
  background: white;
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0 5px 20px rgba(0, 0, 0, 0.08);
  transition: all 0.3s ease;
  height: 100%;
  animation: fadeIn 0.6s ease forwards;
  opacity: 0;
}

@keyframes fadeIn {
  to {
    opacity: 1;
  }
}

.book-card:hover {
  transform: translateY(-10px);
  box-shadow: 0 15px 40px rgba(0, 0, 0, 0.15);
}

.book-image-wrapper {
  position: relative;
  overflow: hidden;
  height: 300px;
}

.book-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.book-card:hover .book-image {
  transform: scale(1.1);
}

.book-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.8), transparent);
  display: flex;
  align-items: flex-end;
  justify-content: center;
  padding: 1.5rem;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.book-card:hover .book-overlay {
  opacity: 1;
}

.btn-overlay {
  background: white;
  color: #A67C52;
  font-weight: 600;
  padding: 0.8rem 2rem;
  border-radius: 10px;
  text-decoration: none;
  transition: all 0.3s ease;
}

.btn-overlay:hover {
  background: #A67C52;
  color: white;
  transform: scale(1.05);
}

.stock-badge {
  position: absolute;
  top: 15px;
  right: 15px;
  background: white;
  padding: 0.4rem 1rem;
  border-radius: 50px;
  font-size: 0.8rem;
  font-weight: 600;
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.2);
}

.stock-badge.available {
  color: #10b981;
}

.stock-badge.unavailable {
  color: #ef4444;
}

.book-content {
  padding: 1.5rem;
}

.book-title {
  font-weight: 700;
  color: #1a1a2e;
  margin-bottom: 0.5rem;
  font-size: 1.1rem;
}

.book-author {
  color: #A67C52;
  font-size: 0.9rem;
  font-weight: 500;
  margin-bottom: 0.8rem;
}

.book-description {
  color: #666;
  font-size: 0.9rem;
  line-height: 1.6;
  margin-bottom: 1rem;
}

.book-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 1rem;
  border-top: 1px solid #f0f0f0;
}

.stock-info {
  color: #666;
  font-size: 0.9rem;
  font-weight: 500;
}

.rating {
  color: #D4A574;
}

/* Features Section */
.features-section {
  background: #f9fafb;
}

.feature-card {
  background: white;
  border-radius: 20px;
  padding: 2.5rem 2rem;
  text-align: center;
  box-shadow: 0 5px 20px rgba(0, 0, 0, 0.06);
  transition: all 0.3s ease;
  height: 100%;
}

.feature-card:hover {
  transform: translateY(-10px);
  box-shadow: 0 15px 40px rgba(0, 0, 0, 0.12);
}

.feature-icon {
  width: 80px;
  height: 80px;
  background: linear-gradient(135deg, #A67C52 0%, #8B6F47 100%);
  border-radius: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 1.5rem;
  font-size: 2rem;
  color: white;
  box-shadow: 0 10px 30px rgba(166, 124, 82, 0.3);
}

.feature-title {
  font-weight: 700;
  color: #1a1a2e;
  margin-bottom: 1rem;
}

.feature-description {
  color: #666;
  line-height: 1.8;
  margin-bottom: 1.5rem;
}

.feature-link {
  color: #A67C52;
  text-decoration: none;
  font-weight: 600;
  transition: all 0.3s ease;
}

.feature-link:hover {
  gap: 0.5rem;
}

.feature-link i {
  transition: transform 0.3s ease;
}

.feature-link:hover i {
  transform: translateX(5px);
}

/* Contact Section */
.contact-section {
  background: white;
}

.contact-info {
  padding-right: 2rem;
}

.contact-details {
  margin-top: 2rem;
}

.contact-item {
  display: flex;
  align-items: flex-start;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.contact-icon {
  width: 50px;
  height: 50px;
  background: linear-gradient(135deg, #A67C52 0%, #8B6F47 100%);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 1.2rem;
  flex-shrink: 0;
}

.contact-item h6 {
  font-weight: 700;
  color: #1a1a2e;
  margin-bottom: 0.3rem;
}

.contact-item p {
  color: #666;
  margin: 0;
}

.social-links {
  display: flex;
  gap: 1rem;
}

.social-link {
  width: 45px;
  height: 45px;
  background: rgba(166, 124, 82, 0.1);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #A67C52;
  text-decoration: none;
  transition: all 0.3s ease;
  font-size: 1.2rem;
}

.social-link:hover {
  background: linear-gradient(135deg, #A67C52 0%, #8B6F47 100%);
  color: white;
  transform: translateY(-3px);
}

.contact-form-wrapper {
  background: #f9fafb;
  padding: 2.5rem;
  border-radius: 20px;
}

.contact-form .form-control {
  border: 2px solid #e5e7eb;
  border-radius: 12px;
  padding: 1rem;
  transition: all 0.3s ease;
}

.contact-form .form-control:focus {
  border-color: #A67C52;
  box-shadow: 0 0 0 3px rgba(166, 124, 82, 0.1);
}

.contact-form .form-floating label {
  color: #666;
}

/* Footer */
.footer {
  background: #9e4801;
  color: white;
  padding: 4rem 0 2rem;
}

.footer-brand h5 {
  font-weight: 700;
  margin-bottom: 1rem;
}

.footer-title {
  font-weight: 700;
  margin-bottom: 1.5rem;
  color: white;
}

.footer-links {
  list-style: none;
  padding: 0;
}

.footer-links li {
  margin-bottom: 0.8rem;
}

.footer-links a {
  color: #9ca3af;
  text-decoration: none;
  transition: all 0.3s ease;
}

.footer-links a:hover {
  color: #A67C52;
  padding-left: 5px;
}

.newsletter-form input {
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: white;
  border-radius: 8px;
}

.newsletter-form input::placeholder {
  color: rgba(255, 255, 255, 0.5);
}

.newsletter-form input:focus {
  background: rgba(255, 255, 255, 0.315);
  border-color: #A67C52;
  box-shadow: none;
  color: white;
}

.footer-bottom {
  border-top: 1px solid rgb(255, 255, 255);
  color: #f0f0f0;
}

/* Responsive */
@media (max-width: 991px) {
  .hero-title {
    font-size: 2.5rem;
  }
  
  .stats-row {
    gap: 2rem;
  }
  
  .hero-image-container {
    margin-top: 3rem;
  }
  
  .floating-card {
    display: none;
  }
}

@media (max-width: 767px) {
  .hero-title {
    font-size: 2rem;
  }
  
  .section-title {
    font-size: 2rem;
  }
  
  .stats-row {
    flex-direction: column;
    gap: 1.5rem;
  }
  
  .contact-info {
    padding-right: 0;
    margin-bottom: 2rem;
  }
}
</style>