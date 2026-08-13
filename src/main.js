// Main Application Orchestrator for Paul Design & Marketing Studio

import { initInstagramFeed } from './components/instagramFeed.js';
import { initGameEngine } from './components/gameEngine.js';
import { initPortfolio } from './components/portfolio.js';
import { initEstimator } from './components/estimator.js';
import { initBriefForm } from './components/briefForm.js';

// Toast Notification Manager
export function showToast(message) {
  const container = document.getElementById('toastContainer');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `<span>✨</span> <div>${message}</div>`;

  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(100%)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 4000);
}

// Navbar Scroll Effect & Active Link Highlight
function initNavbar() {
  const navbar = document.getElementById('navbar');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section');

  window.addEventListener('scroll', () => {
    if (window.scrollY > 40) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }

    let currentSection = '';
    sections.forEach(section => {
      const sectionTop = section.offsetTop - 120;
      if (window.scrollY >= sectionTop) {
        currentSection = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${currentSection}`) {
        link.classList.add('active');
      }
    });
  });

  // Mobile nav toggle
  const mobileToggle = document.getElementById('mobileToggle');
  const navLinksList = document.querySelector('.nav-links');
  if (mobileToggle && navLinksList) {
    mobileToggle.addEventListener('click', () => {
      const isOpen = navLinksList.style.display === 'flex';
      navLinksList.style.display = isOpen ? 'none' : 'flex';
      if (!isOpen) {
        navLinksList.style.flexDirection = 'column';
        navLinksList.style.position = 'absolute';
        navLinksList.style.top = '100%';
        navLinksList.style.left = '0';
        navLinksList.style.width = '100%';
        navLinksList.style.background = 'rgba(9, 13, 22, 0.95)';
        navLinksList.style.padding = '1.5rem';
        navLinksList.style.borderBottom = '1px solid var(--border-glass)';
      }
    });
  }
}

// Animated Counter Numbers for Hero Section
function initStatsCounters() {
  const counterElems = document.querySelectorAll('[data-counter]');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const targetVal = parseFloat(el.getAttribute('data-counter'));
        let current = 0;
        const step = targetVal / 40;

        const timer = setInterval(() => {
          current += step;
          if (current >= targetVal) {
            current = targetVal;
            clearInterval(timer);
          }
          if (targetVal % 1 === 0) {
            el.textContent = `${Math.floor(current)}+`;
          } else {
            el.textContent = `${current.toFixed(1)}M+`;
          }
        }, 30);

        observer.unobserve(el);
      }
    });
  }, { threshold: 0.5 });

  counterElems.forEach(el => observer.observe(el));
}

// App Entry Point
document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initStatsCounters();

  // Initialize Sub-components
  initInstagramFeed(showToast);
  initGameEngine(showToast);
  initPortfolio(showToast);
  initEstimator(showToast);
  initBriefForm(showToast);

  showToast('🚀 Welcome to Paul Design & Marketing Studio!');
});
