const menuToggle = document.getElementById('menuToggle');
const navLinks = document.getElementById('navLinks');
const header = document.querySelector('.header');
const scrollProgress = document.getElementById('scrollProgress');

// Mobile navigation toggle
menuToggle.addEventListener('click', () => {
  const isOpen = navLinks.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(isOpen));
});

document.querySelectorAll('.nav-links a').forEach((link) => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
  });
});

// Dynamic copyright year
document.getElementById('year').textContent = new Date().getFullYear();

// Scroll progress bar, header shadow & active nav link
const sections = document.querySelectorAll('main section[id]');
const navAnchors = document.querySelectorAll('.nav-links a[href^="#"]');

function handleScroll() {
  const scrollTop = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
  scrollProgress.style.width = `${progress}%`;

  header.classList.toggle('scrolled', scrollTop > 16);

  let currentId = '';
  sections.forEach((section) => {
    const top = section.offsetTop - 130;
    if (scrollTop >= top) {
      currentId = section.getAttribute('id');
    }
  });

  navAnchors.forEach((anchor) => {
    const href = anchor.getAttribute('href').slice(1);
    anchor.classList.toggle('active', href === currentId);
  });
}

window.addEventListener('scroll', handleScroll, { passive: true });
handleScroll();

// Reveal on scroll
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);

document.querySelectorAll('.reveal').forEach((element) => revealObserver.observe(element));

// Project category filtering
const filterButtons = document.querySelectorAll('.filter-btn');
const projectCards = document.querySelectorAll('.project-card');

filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const filter = button.dataset.filter;

    filterButtons.forEach((btn) => {
      btn.classList.remove('active');
      btn.setAttribute('aria-selected', 'false');
    });
    button.classList.add('active');
    button.setAttribute('aria-selected', 'true');

    projectCards.forEach((card) => {
      const match = filter === 'all' || card.dataset.category === filter;
      card.classList.toggle('hidden', !match);
    });
  });
});

// Project detail modal
const projectModal = document.getElementById('projectModal');
const modalClose = document.getElementById('modalClose');
const modalCategory = document.getElementById('modalCategory');
const modalTitle = document.getElementById('modalTitle');
const modalDesc = document.getElementById('modalDesc');
const modalStack = document.getElementById('modalStack');
const modalContactBtn = document.getElementById('modalContactBtn');

function openProjectModal(card) {
  modalCategory.textContent = card.dataset.categoryLabel || 'PROYEK';
  modalTitle.textContent = card.dataset.title || '';
  modalDesc.textContent = card.dataset.desc || '';

  modalStack.innerHTML = '';
  const stacks = (card.dataset.stack || '').split(',').map((s) => s.trim()).filter(Boolean);
  stacks.forEach((item) => {
    const span = document.createElement('span');
    span.textContent = item;
    modalStack.appendChild(span);
  });

  projectModal.classList.add('open');
  projectModal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function closeProjectModal() {
  projectModal.classList.remove('open');
  projectModal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

projectCards.forEach((card) => {
  card.addEventListener('click', () => openProjectModal(card));
});

modalClose.addEventListener('click', closeProjectModal);
modalContactBtn.addEventListener('click', closeProjectModal);

projectModal.addEventListener('click', (event) => {
  if (event.target === projectModal) {
    closeProjectModal();
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && projectModal.classList.contains('open')) {
    closeProjectModal();
  }
});

// Copy email & toast notification
const copyEmailBtn = document.getElementById('copyEmailBtn');
const toast = document.getElementById('toast');
let toastTimeout;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toast.classList.remove('show');
  }, 2600);
}

copyEmailBtn.addEventListener('click', async () => {
  const email = copyEmailBtn.dataset.email;
  try {
    await navigator.clipboard.writeText(email);
    showToast(`Email disalin: ${email}`);
  } catch {
    showToast(`Alamat email: ${email}`);
  }
});


// Auto-sliding banner carousel (moves smoothly left and right)
const bannerCarousel = document.getElementById('bannerCarousel');
const bannerTrack = document.getElementById('bannerTrack');
const bannerPrev = document.getElementById('bannerPrev');
const bannerNext = document.getElementById('bannerNext');
const bannerDots = document.querySelectorAll('.banner-dot');
const bannerCounter = document.getElementById('bannerCounter');
const bannerProgressBar = document.getElementById('bannerProgressBar');

if (bannerCarousel && bannerTrack) {
  const totalSlides = bannerTrack.children.length;
  const SLIDE_INTERVAL = 3500;
  let currentIndex = 0;
  let direction = 1; // 1 = forward (left), -1 = backward (right)
  let autoSlideTimer = null;

  function animateProgress() {
    if (!bannerProgressBar) return;
    bannerProgressBar.style.transition = 'none';
    bannerProgressBar.style.width = '0%';
    void bannerProgressBar.offsetWidth;
    bannerProgressBar.style.transition = `width ${SLIDE_INTERVAL}ms linear`;
    bannerProgressBar.style.width = '100%';
  }

  function pauseProgress() {
    if (!bannerProgressBar) return;
    bannerProgressBar.style.transition = 'none';
    bannerProgressBar.style.width = '0%';
  }

  function updateBanner(index) {
    currentIndex = (index + totalSlides) % totalSlides;
    bannerTrack.style.transform = `translateX(-${currentIndex * 100}%)`;

    bannerDots.forEach((dot, i) => {
      const isActive = i === currentIndex;
      dot.classList.toggle('active', isActive);
      dot.setAttribute('aria-selected', String(isActive));
    });

    if (bannerCounter) {
      bannerCounter.textContent = `0${currentIndex + 1} / 0${totalSlides}`;
    }
  }

  function stepAutoSlide() {
    if (currentIndex >= totalSlides - 1) {
      direction = -1;
    } else if (currentIndex <= 0) {
      direction = 1;
    }
    updateBanner(currentIndex + direction);
    animateProgress();
  }

  function startAutoSlide() {
    if (autoSlideTimer) return;
    animateProgress();
    autoSlideTimer = setInterval(stepAutoSlide, SLIDE_INTERVAL);
  }

  function stopAutoSlide() {
    if (autoSlideTimer) {
      clearInterval(autoSlideTimer);
      autoSlideTimer = null;
    }
    pauseProgress();
  }

  function resetAutoSlide() {
    stopAutoSlide();
    startAutoSlide();
  }

  bannerPrev?.addEventListener('click', () => {
    direction = -1;
    updateBanner(currentIndex - 1);
    resetAutoSlide();
  });

  bannerNext?.addEventListener('click', () => {
    direction = 1;
    updateBanner(currentIndex + 1);
    resetAutoSlide();
  });

  bannerDots.forEach((dot) => {
    dot.addEventListener('click', () => {
      const targetIndex = Number(dot.dataset.index);
      direction = targetIndex >= currentIndex ? 1 : -1;
      updateBanner(targetIndex);
      resetAutoSlide();
    });
  });

  bannerCarousel.addEventListener('mouseenter', stopAutoSlide);
  bannerCarousel.addEventListener('mouseleave', startAutoSlide);

  // Touch swipe support
  let touchStartX = 0;
  bannerCarousel.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].clientX;
    stopAutoSlide();
  }, { passive: true });

  bannerCarousel.addEventListener('touchend', (e) => {
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) {
      updateBanner(currentIndex + (diff > 0 ? 1 : -1));
    }
    startAutoSlide();
  }, { passive: true });

  startAutoSlide();
}
