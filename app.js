/**
 * VEYRO DIGITAL SOLUTIONS — MAIN JAVASCRIPT
 * Official Interactive Controller
 * WhatsApp: +91 90615 45211
 */

document.addEventListener('DOMContentLoaded', () => {
  // --- Constants & Config ---
  const WHATSAPP_PHONE = '919061545211';
  const WHATSAPP_BASE = `https://wa.me/${WHATSAPP_PHONE}`;

  // --- Elements ---
  const navbar = document.getElementById('mainNavbar');
  const mobileToggle = document.getElementById('mobileNavToggle');
  const mobileDrawer = document.getElementById('mobileNavDrawer');
  const drawerBackdrop = document.getElementById('drawerBackdrop');
  const mobileClose = document.getElementById('mobileNavClose');
  const mobileLinks = document.querySelectorAll('.mobile-nav-link');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section[id]');
  
  const filterBtns = document.querySelectorAll('.filter-btn');
  const portfolioCards = document.querySelectorAll('.portfolio-card');
  
  const enquiryForm = document.getElementById('enquiryForm');
  const serviceDropdown = document.getElementById('serviceSelect');
  const budgetDropdown = document.getElementById('budgetSelect');
  const fallbackCard = document.getElementById('formFallbackCard');
  const fallbackPreview = document.getElementById('fallbackPreview');
  const copyMessageBtn = document.getElementById('copyMessageBtn');
  const openWhatsAppDirectBtn = document.getElementById('openWhatsAppDirectBtn');
  
  const projectModal = document.getElementById('projectModal');
  const modalCloseBtn = document.getElementById('modalCloseBtn');
  const modalImg = document.getElementById('modalImg');
  const modalCategory = document.getElementById('modalCategory');
  const modalTitle = document.getElementById('modalTitle');
  const modalDesc = document.getElementById('modalDesc');
  const modalWhatsAppBtn = document.getElementById('modalWhatsAppBtn');
  
  const toastNotice = document.getElementById('toastNotice');
  const toastText = document.getElementById('toastText');
  const currentYearSpan = document.getElementById('currentYear');
  const backToTopBtn = document.getElementById('backToTopBtn');

  // --- Dynamic Year ---
  if (currentYearSpan) {
    currentYearSpan.textContent = new Date().getFullYear();
  }

  // --- Navbar Scroll Observer ---
  const handleScroll = () => {
    if (window.scrollY > 30) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  };
  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  // --- Active Nav Link on Scroll ---
  const observerOptions = {
    root: null,
    rootMargin: '-20% 0px -70% 0px',
    threshold: 0
  };

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navLinks.forEach(link => {
          if (link.getAttribute('href') === `#${id}`) {
            link.classList.add('active');
          } else {
            link.classList.remove('active');
          }
        });
      }
    });
  }, observerOptions);

  sections.forEach(section => sectionObserver.observe(section));

  // --- Mobile Drawer Controls ---
  const openDrawer = () => {
    mobileDrawer.classList.add('open');
    drawerBackdrop.classList.add('active');
    document.body.style.overflow = 'hidden';
  };

  const closeDrawer = () => {
    mobileDrawer.classList.remove('open');
    drawerBackdrop.classList.remove('active');
    document.body.style.overflow = '';
  };

  if (mobileToggle) mobileToggle.addEventListener('click', openDrawer);
  if (mobileClose) mobileClose.addEventListener('click', closeDrawer);
  if (drawerBackdrop) drawerBackdrop.addEventListener('click', closeDrawer);

  mobileLinks.forEach(link => {
    link.addEventListener('click', () => {
      closeDrawer();
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (mobileDrawer.classList.contains('open')) closeDrawer();
      if (projectModal && projectModal.classList.contains('open')) closeModal();
    }
  });

  // --- Portfolio Filtering ---
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filterValue = btn.getAttribute('data-filter');

      portfolioCards.forEach(card => {
        const categories = card.getAttribute('data-category') || '';
        if (filterValue === 'all' || categories.split(' ').includes(filterValue)) {
          card.style.display = 'flex';
          setTimeout(() => {
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
          }, 10);
        } else {
          card.style.opacity = '0';
          card.style.transform = 'translateY(15px)';
          setTimeout(() => {
            card.style.display = 'none';
          }, 250);
        }
      });
    });
  });

  // --- Project Modal Lightbox ---
  const projectDetails = {
    'dental-house-poster': {
      title: 'Dental House — Tooth Filling & Care Poster',
      category: 'Creative Design & Social Media',
      image: 'assets/portfolio/dental-house-poster.jpg',
      desc: 'Authentic Malayalam social media poster campaign for Dental House, Vattamkulam. Designed to demystify cavity fillings and promote healthy smiles with engaging visuals and clear contact details.',
      service: 'Creative Design & Branding'
    },
    'vintage-pos': {
      title: 'Vintage Clothing Store — Billing & POS System',
      category: 'Web Development · Custom Web Application',
      image: 'assets/portfolio/vintage-clothing-pos.png',
      desc: 'Full-featured custom retail POS & billing web application built for Vintage Clothing Store. Includes real-time Central DB synchronization across shop devices, Cash/GPay/Card collection tracking, bill history, low-stock alerts, model-wise sales insights, and Profit & Loss statements.',
      service: 'Web Development'
    },
    'elewon-web': {
      title: 'Elewon — Corporate Platform & Digital Presence',
      category: 'Web Development & Branding',
      image: 'assets/portfolio/elewon-preview.svg',
      desc: 'Modern, high-performance web development and technical brand presence engineered for the Elewon team (https://elewon.net/). Features clean typography, subtle animations, and conversion-oriented layouts.',
      service: 'Web Development'
    },
    'dental-house-brand': {
      title: 'Dental House — Healthcare Visual Identity',
      category: 'Creative Design & Branding',
      image: 'assets/clients/dental-house-logo.jpg',
      desc: 'Complete clinic visual identity, medical logo suite, and promotional styling designed for Dental House Oral Health Care Centre in Vattamkulam.',
      service: 'Creative Design & Branding'
    },
    'veyro-brand': {
      title: 'VEYRO — Digital Agency Identity System',
      category: 'Creative Design & Branding',
      image: 'assets/portfolio/veyro-identity-preview.svg',
      desc: 'Minimalist, heavy geometric typography and complete brand identity system for VEYRO Digital Solutions. Designed to work flawlessly across micro-favicons, signage, and responsive digital interfaces.',
      service: 'Creative Design & Branding'
    },
    'ats-cv': {
      title: 'ATS-Friendly Executive Resume & CV Suite',
      category: 'Resume & Career Solutions',
      image: 'assets/portfolio/ats-cv-preview.svg',
      desc: 'Recruiter-tested, 98% ATS pass score curriculum vitae designs. Formatted for high scannability, keyword density, and clean visual hierarchy for freshers and experienced executives alike.',
      service: 'ATS-Friendly CV Making'
    },
    'wedding-invite': {
      title: 'Personalized Wedding & Celebration Portal',
      category: 'Student & Personalized Digital Solutions',
      image: 'assets/portfolio/wedding-invite-preview.svg',
      desc: 'Eco-friendly and modern interactive wedding celebration websites featuring live RSVP via WhatsApp, Google Maps venue navigation, couple story galleries, and real-time event countdowns.',
      service: 'Wedding Invitation Websites'
    }
  };

  const openModal = (projectId) => {
    const data = projectDetails[projectId];
    if (!data) return;

    modalImg.src = data.image;
    modalImg.alt = data.title;
    modalCategory.textContent = data.category;
    modalTitle.textContent = data.title;
    modalDesc.textContent = data.desc;

    // Configure WhatsApp enquiry for this specific project
    const projectEnquiryText = encodeURIComponent(
      `Hello VEYRO Team! I saw your project "${data.title}" in your portfolio. I would like to enquire about similar ${data.service} solutions for my business.`
    );
    modalWhatsAppBtn.href = `${WHATSAPP_BASE}?text=${projectEnquiryText}`;

    projectModal.classList.add('open');
    document.body.style.overflow = 'hidden';
  };

  const closeModal = () => {
    projectModal.classList.remove('open');
    document.body.style.overflow = '';
  };

  portfolioCards.forEach(card => {
    card.addEventListener('click', () => {
      const id = card.getAttribute('data-project');
      openModal(id);
    });
  });

  if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeModal);
  if (projectModal) {
    projectModal.addEventListener('click', (e) => {
      if (e.target === projectModal) closeModal();
    });
  }

  // --- Service Card "Enquire Now" Buttons ---
  const serviceEnquireBtns = document.querySelectorAll('.service-enquire-trigger');
  serviceEnquireBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const targetService = btn.getAttribute('data-service-name');
      
      if (serviceDropdown) {
        // Select matching option
        for (let i = 0; i < serviceDropdown.options.length; i++) {
          if (serviceDropdown.options[i].value === targetService || serviceDropdown.options[i].text.includes(targetService)) {
            serviceDropdown.selectedIndex = i;
            break;
          }
        }
      }

      // Scroll smoothly to contact section
      const contactSection = document.getElementById('contact');
      if (contactSection) {
        contactSection.scrollIntoView({ behavior: 'smooth' });
        // Focus the name input
        const nameInput = document.getElementById('fullName');
        if (nameInput) {
          setTimeout(() => nameInput.focus(), 600);
        }
      }
    });
  });

  // --- Toast Notification Helper ---
  const showToast = (message) => {
    if (!toastNotice) return;
    toastText.textContent = message;
    toastNotice.classList.add('show');
    setTimeout(() => {
      toastNotice.classList.remove('show');
    }, 3500);
  };

  // --- Contact Form Submission (WhatsApp Integration) ---
  if (enquiryForm) {
    enquiryForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const nameInput = document.getElementById('fullName');
      const phoneInput = document.getElementById('phoneNumber');
      const emailInput = document.getElementById('emailAddress');
      const businessInput = document.getElementById('businessName');
      const messageInput = document.getElementById('projectDetails');

      let isValid = true;

      // Reset errors
      [nameInput, phoneInput, messageInput].forEach(input => {
        if (input) input.classList.remove('form-input-error');
      });

      // Validation
      if (!nameInput.value.trim()) {
        nameInput.classList.add('form-input-error');
        isValid = false;
      }

      if (!phoneInput.value.trim() || phoneInput.value.trim().length < 7) {
        phoneInput.classList.add('form-input-error');
        isValid = false;
      }

      if (!messageInput.value.trim()) {
        messageInput.classList.add('form-input-error');
        isValid = false;
      }

      if (!isValid) {
        showToast('Please fill in all required fields.');
        return;
      }

      const customerName = nameInput.value.trim();
      const phoneNumber = phoneInput.value.trim();
      const email = emailInput ? emailInput.value.trim() || 'Not specified' : 'Not specified';
      const business = businessInput ? businessInput.value.trim() || 'Not specified' : 'Not specified';
      const selectedService = serviceDropdown ? serviceDropdown.value : 'General Enquiry';
      const budget = budgetDropdown ? budgetDropdown.value : 'Standard';
      const projectDetailsText = messageInput.value.trim();

      // Formatted WhatsApp message according to requirements
      const formattedMessage = 
`Hello VEYRO Team,

I would like to enquire about your services.

Name: ${customerName}
Phone: ${phoneNumber}
Email: ${email}
Business: ${business}
Service: ${selectedService}
Budget: ${budget}

Project Details:
${projectDetailsText}

Please contact me with more details.

Thank you.`;

      const encodedMessage = encodeURIComponent(formattedMessage);
      const whatsappUrl = `${WHATSAPP_BASE}?text=${encodedMessage}`;

      // Show fallback card with formatted preview in case popup fails or user wants copy
      if (fallbackCard && fallbackPreview) {
        fallbackPreview.textContent = formattedMessage;
        fallbackCard.classList.add('visible');

        if (copyMessageBtn) {
          copyMessageBtn.onclick = () => {
            navigator.clipboard.writeText(formattedMessage).then(() => {
              showToast('Enquiry details copied to clipboard!');
            }).catch(() => {
              showToast('Unable to auto-copy. Please select and copy manually.');
            });
          };
        }

        if (openWhatsAppDirectBtn) {
          openWhatsAppDirectBtn.href = whatsappUrl;
        }
      }

      // Try opening WhatsApp in a new tab/app window
      const win = window.open(whatsappUrl, '_blank');
      if (!win || win.closed || typeof win.closed === 'undefined') {
        // Pop-up blocker might have caught it; notify user
        showToast('Enquiry prepared! Click "Open WhatsApp" below to proceed.');
      } else {
        showToast('Opening WhatsApp with your enquiry...');
      }
    });
  }

  // --- Back to Top ---
  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
});

