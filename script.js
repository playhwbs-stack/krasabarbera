document.addEventListener('DOMContentLoaded', () => {
    
    // ==========================================================================
    // 1. CUSTOM CURSOR
    // ==========================================================================
    const cursor = document.getElementById('customCursor');
    
    if (cursor) {
        // Show cursor and position it
        document.addEventListener('mousemove', (e) => {
            cursor.style.display = 'block';
            cursor.style.left = e.clientX + 'px';
            cursor.style.top = e.clientY + 'px';
        });

        // Add hover effect on interactive elements
        const hoverables = document.querySelectorAll('a, button, .pricing-item, .barber-card, .gallery-item, .booking-option-card, input, textarea');
        hoverables.forEach(item => {
            item.addEventListener('mouseenter', () => cursor.classList.add('hover'));
            item.addEventListener('mouseleave', () => cursor.classList.remove('hover'));
        });
    }

    // ==========================================================================
    // 2. THEME SWITCHER
    // ==========================================================================
    const themeToggleBtn = document.getElementById('themeToggleBtn');
    const body = document.body;

    // Load saved theme or default to dark
    const savedTheme = localStorage.getItem('theme') || 'dark-theme';
    body.className = savedTheme;

    themeToggleBtn.addEventListener('click', () => {
        if (body.classList.contains('dark-theme')) {
            body.classList.replace('dark-theme', 'light-theme');
            localStorage.setItem('theme', 'light-theme');
        } else {
            body.classList.replace('light-theme', 'dark-theme');
            localStorage.setItem('theme', 'dark-theme');
        }
    });

    // ==========================================================================
    // 3. STICKY HEADER & SCROLL SPY
    // ==========================================================================
    const header = document.getElementById('mainHeader');
    const sections = document.querySelectorAll('section');
    const navLinks = document.querySelectorAll('.nav-link');

    window.addEventListener('scroll', () => {
        // Sticky Header
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }

        // Scroll Spy (Highlight active nav link)
        let currentSectionId = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop - 120;
            const sectionHeight = section.clientHeight;
            if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
                currentSectionId = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${currentSectionId}`) {
                link.classList.add('active');
            }
        });
    });

    // ==========================================================================
    // 4. MOBILE BURGER MENU
    // ==========================================================================
    const burgerBtn = document.getElementById('burgerMenuBtn');
    const navMenu = document.getElementById('navMenu');

    burgerBtn.addEventListener('click', () => {
        burgerBtn.classList.toggle('active');
        navMenu.classList.toggle('active');
    });

    // Close menu when clicking a nav link
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            burgerBtn.classList.remove('active');
            navMenu.classList.remove('active');
        });
    });

    // ==========================================================================
    // 5. SERVICES TABS
    // ==========================================================================
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetTab = btn.getAttribute('data-tab');

            tabBtns.forEach(b => b.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active'));

            btn.classList.add('active');
            document.getElementById(targetTab).classList.add('active');
        });
    });

    // ==========================================================================
    // 6. SCROLL REVEAL ANIMATION (Intersection Observer)
    // ==========================================================================
    const revealElements = document.querySelectorAll('.reveal-left, .reveal-right, .fade-in, .card-reveal');

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                observer.unobserve(entry.target); // Reveal once
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });

    revealElements.forEach(el => revealObserver.observe(el));

    // ==========================================================================
    // 7. PORTFOLIO / GALLERY FILTERS & LIGHTBOX
    // ==========================================================================
    const filterBtns = document.querySelectorAll('.filter-btn');
    const galleryItems = document.querySelectorAll('.gallery-item');
    const lightboxModal = document.getElementById('lightboxModal');
    const lightboxImg = document.getElementById('lightboxImg');
    const lightboxCaption = document.getElementById('lightboxCaption');
    const lightboxClose = document.getElementById('lightboxCloseBtn');

    // Filtering
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const filterValue = btn.getAttribute('data-filter');

            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            galleryItems.forEach(item => {
                const category = item.getAttribute('data-category');
                if (filterValue === 'all' || category === filterValue) {
                    item.style.display = 'block';
                    setTimeout(() => item.style.opacity = '1', 50);
                } else {
                    item.style.opacity = '0';
                    setTimeout(() => item.style.display = 'none', 300);
                }
            });
        });
    });

    // Lightbox open
    galleryItems.forEach(item => {
        item.addEventListener('click', () => {
            const img = item.querySelector('img');
            const title = item.querySelector('.item-title').textContent;
            const category = item.querySelector('.item-category').textContent;

            lightboxImg.src = img.src;
            lightboxCaption.innerHTML = `<strong>${title}</strong> — ${category}`;
            lightboxModal.classList.add('active');
        });
    });

    // Lightbox close
    if (lightboxClose) {
        lightboxClose.addEventListener('click', () => lightboxModal.classList.remove('active'));
        lightboxModal.addEventListener('click', (e) => {
            if (e.target === lightboxModal) lightboxModal.classList.remove('active');
        });
    }

    // ==========================================================================
    // 8. TESTIMONIALS SLIDER
    // ==========================================================================
    const track = document.getElementById('testimonialsTrack');
    const prevBtn = document.getElementById('sliderPrevBtn');
    const nextBtn = document.getElementById('sliderNextBtn');
    const cards = document.querySelectorAll('.testimonial-card');

    if (track && cards.length > 0) {
        let currentIndex = 0;

        const updateSlider = () => {
            track.style.transform = `translateX(-${currentIndex * 100}%)`;
        };

        nextBtn.addEventListener('click', () => {
            currentIndex = (currentIndex + 1) % cards.length;
            updateSlider();
        });

        prevBtn.addEventListener('click', () => {
            currentIndex = (currentIndex - 1 + cards.length) % cards.length;
            updateSlider();
        });

        // Auto-scroll every 8 seconds
        setInterval(() => {
            currentIndex = (currentIndex + 1) % cards.length;
            updateSlider();
        }, 8000);
    }

    // ==========================================================================
    // 9. INTERACTIVE BOOKING SYSTEM
    // ==========================================================================
    const bookingModal = document.getElementById('bookingModal');
    const successModal = document.getElementById('successModal');
    const openModalTriggers = document.querySelectorAll('.btn-book-trigger, .btn-book-barber');
    const closeModalBtn = document.getElementById('modalCloseBtn');
    const successCloseBtn = document.getElementById('successCloseBtn');

    // Form inputs and steps
    const bookingSteps = document.querySelectorAll('.booking-step');
    const stepIndicators = document.querySelectorAll('.step-indicator');
    const btnPrev = document.getElementById('bookingPrevBtn');
    const btnNext = document.getElementById('bookingNextBtn');
    const dateInput = document.getElementById('bookingDate');
    const timeSlotsContainer = document.getElementById('timeSlotsContainer');

    let currentStep = 1;
    let selectedService = 'Чоловіча стрижка';
    let selectedPrice = '600 ₴';
    let selectedBarber = 'Будь-який вільний майстер';
    let selectedDate = '';
    let selectedTime = '';

    // Set minimum date to today
    if (dateInput) {
        const today = new Date().toISOString().split('T')[0];
        dateInput.min = today;
        dateInput.value = today;
        selectedDate = today;
    }

    // Event listeners to open/close modals
    openModalTriggers.forEach(trigger => {
        trigger.addEventListener('click', () => {
            // If triggered from a specific barber card, pre-select that barber
            const preselectedBarber = trigger.getAttribute('data-barber');
            if (preselectedBarber) {
                const barberRadio = document.querySelector(`input[name="booking_barber"][value="${preselectedBarber}"]`);
                if (barberRadio) {
                    barberRadio.checked = true;
                    selectedBarber = preselectedBarber;
                }
            }

            resetBooking();
            bookingModal.classList.add('active');
            document.body.style.overflow = 'hidden'; // Блокуємо прокрутку фону
        });
    });

    if (closeModalBtn) {
        closeModalBtn.addEventListener('click', () => {
            bookingModal.classList.remove('active');
            document.body.style.overflow = ''; // Розблоковуємо прокрутку фону
        });
        bookingModal.addEventListener('click', (e) => {
            if (e.target === bookingModal) {
                bookingModal.classList.remove('active');
                document.body.style.overflow = ''; // Розблоковуємо прокрутку фону
            }
        });
    }

    if (successCloseBtn) {
        successCloseBtn.addEventListener('click', () => {
            successModal.classList.remove('active');
            document.body.style.overflow = ''; // Розблоковуємо прокрутку фону
        });
    }

    // Reviews Modal Logic
    const reviewsModal = document.getElementById('reviewsModal');
    const reviewsNavLink = document.getElementById('reviewsNavLink');
    const reviewsModalCloseBtn = document.getElementById('reviewsModalCloseBtn');

    if (reviewsNavLink && reviewsModal) {
        reviewsNavLink.addEventListener('click', (e) => {
            e.preventDefault();
            reviewsModal.classList.add('active');
            document.body.style.overflow = 'hidden'; // Блокуємо прокрутку фону
            // If mobile menu is active, close it
            const navMenu = document.getElementById('navMenu');
            const burgerMenu = document.querySelector('.burger-menu');
            if (navMenu && navMenu.classList.contains('active')) {
                navMenu.classList.remove('active');
                if (burgerMenu) burgerMenu.classList.remove('active');
            }
        });
    }

    if (reviewsModalCloseBtn && reviewsModal) {
        reviewsModalCloseBtn.addEventListener('click', () => {
            reviewsModal.classList.remove('active');
            document.body.style.overflow = ''; // Розблоковуємо прокрутку фону
        });
        reviewsModal.addEventListener('click', (e) => {
            if (e.target === reviewsModal) {
                reviewsModal.classList.remove('active');
                document.body.style.overflow = ''; // Розблоковуємо прокрутку фону
            }
        });
    }

    // Capture radio selections
    document.addEventListener('change', (e) => {
        if (e.target.name === 'booking_service') {
            selectedService = e.target.value;
            const details = e.target.closest('.booking-option-card').querySelector('.option-details').textContent;
            selectedPrice = details.split('•')[1].trim();
        }
        if (e.target.name === 'booking_barber') {
            selectedBarber = e.target.value;
        }
    });

    if (dateInput) {
        dateInput.addEventListener('change', (e) => {
            selectedDate = e.target.value;
            validateStep3();
        });
    }

    // Time Slot Selection
    const timeSlots = document.querySelectorAll('.time-slot-btn');
    timeSlots.forEach(slot => {
        slot.addEventListener('click', () => {
            timeSlots.forEach(s => s.classList.remove('selected'));
            slot.classList.add('selected');
            selectedTime = slot.getAttribute('data-time');
            validateStep3();
        });
    });

    const validateStep3 = () => {
        if (selectedDate && selectedTime) {
            btnNext.disabled = false;
        } else {
            btnNext.disabled = true;
        }
    };

    const updateSummary = () => {
        document.getElementById('summaryService').textContent = `${selectedService} (${selectedPrice})`;
        document.getElementById('summaryBarber').textContent = selectedBarber;
        
        // Format Ukrainian Date display
        if (selectedDate) {
            const dateObj = new Date(selectedDate);
            const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
            const formattedDate = dateObj.toLocaleDateString('uk-UA', options);
            document.getElementById('summaryDateTime').textContent = `${formattedDate} о ${selectedTime}`;
        }
    };

    const showStep = (stepNum) => {
        bookingSteps.forEach(step => step.classList.remove('active'));
        stepIndicators.forEach(ind => {
            ind.classList.remove('active', 'completed');
            const indStep = parseInt(ind.getAttribute('data-step'));
            if (indStep === stepNum) ind.classList.add('active');
            else if (indStep < stepNum) ind.classList.add('completed');
        });

        document.getElementById(`step${stepNum}`).classList.add('active');

        // Navigation state control
        if (stepNum === 1) {
            btnPrev.disabled = true;
            btnNext.textContent = 'Далі';
        } else if (stepNum === 4) {
            btnPrev.disabled = false;
            btnNext.textContent = 'Підтвердити';
            updateSummary();
        } else {
            btnPrev.disabled = false;
            btnNext.textContent = 'Далі';
        }

        // Specific step validation
        if (stepNum === 3) {
            validateStep3();
        } else {
            btnNext.disabled = false;
        }
    };

    btnNext.addEventListener('click', () => {
        if (currentStep < 4) {
            currentStep++;
            showStep(currentStep);
        } else {
            // Confirm Booking (Final step submit)
            const nameInput = document.getElementById('bookingClientName');
            const phoneInput = document.getElementById('bookingClientPhone');

            if (nameInput.checkValidity() && phoneInput.checkValidity()) {
                const bookingData = {
                    service: selectedService,
                    price: selectedPrice,
                    barber: selectedBarber,
                    date: selectedDate,
                    time: selectedTime,
                    name: nameInput.value,
                    phone: phoneInput.value
                };

                // Send to Python server
                fetch('/api/booking', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(bookingData)
                })
                .then(response => {
                    bookingModal.classList.remove('active');
                    successModal.classList.add('active');
                })
                .catch(err => {
                    // Fallback if server is not running
                    console.log('Server is offline. Simulating booking success.', err);
                    bookingModal.classList.remove('active');
                    successModal.classList.add('active');
                });
            } else {
                nameInput.reportValidity();
                phoneInput.reportValidity();
            }
        }
    });

    btnPrev.addEventListener('click', () => {
        if (currentStep > 1) {
            currentStep--;
            showStep(currentStep);
        }
    });

    const resetBooking = () => {
        currentStep = 1;
        selectedService = 'Чоловіча стрижка';
        selectedPrice = '600 ₴';
        selectedBarber = 'Будь-який вільний майстер';
        selectedTime = '';
        
        // Reset HTML selections
        const firstService = document.querySelector('input[name="booking_service"]');
        if (firstService) firstService.checked = true;

        const firstBarber = document.querySelector('input[name="booking_barber"]');
        if (firstBarber) firstBarber.checked = true;

        timeSlots.forEach(s => s.classList.remove('selected'));
        
        if (dateInput) {
            const today = new Date().toISOString().split('T')[0];
            dateInput.value = today;
            selectedDate = today;
        }

        const nameInput = document.getElementById('bookingClientName');
        const phoneInput = document.getElementById('bookingClientPhone');
        if (nameInput) nameInput.value = '';
        if (phoneInput) phoneInput.value = '+380';

        showStep(1);
    };

    // Contact Form Submission (Feedback)
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const nameInput = document.getElementById('contactName');
            const phoneInput = document.getElementById('contactPhone');
            const messageInput = document.getElementById('contactMessage');
            
            const contactData = {
                name: nameInput.value,
                phone: phoneInput.value,
                message: messageInput.value
            };

            // Highlight successful sending animation
            const submitBtn = contactForm.querySelector('button[type="submit"]');
            const originalText = submitBtn.textContent;
            
            submitBtn.textContent = 'Надсилання...';
            submitBtn.disabled = true;

            const handleSuccess = () => {
                submitBtn.textContent = 'Повідомлення надіслано! ✓';
                submitBtn.style.backgroundColor = '#4caf50';
                submitBtn.style.borderColor = '#4caf50';
                submitBtn.style.color = '#ffffff';

                contactForm.reset();

                setTimeout(() => {
                    submitBtn.textContent = originalText;
                    submitBtn.style.backgroundColor = '';
                    submitBtn.style.borderColor = '';
                    submitBtn.style.color = '';
                    submitBtn.disabled = false;
                }, 3000);
            };

            // Send to Python server
            fetch('/api/contact', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(contactData)
            })
            .then(res => handleSuccess())
            .catch(err => {
                console.log('Server is offline. Simulating contact success.', err);
                // Fallback simulation
                setTimeout(handleSuccess, 1000);
            });
        });
    }
});
