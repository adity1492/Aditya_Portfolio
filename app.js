document.addEventListener('DOMContentLoaded', () => {

    /* ==========================================================================
       STICKY HEADER & NAV SCROLL ACTIONS
       ========================================================================== */
    const header = document.querySelector('.header');
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('section');

    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
        
        // Active Navigation indicator highlight
        let current = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            if (window.pageYOffset >= sectionTop - 150) {
                current = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href').slice(1) === current) {
                link.classList.add('active');
            }
        });
    });

    /* ==========================================================================
       MOBILE RESPONSIVE NAVIGATION MENU
       ========================================================================== */
    const navToggle = document.getElementById('navToggle');
    const navbar = document.getElementById('navbar');

    if (navToggle && navbar) {
        navToggle.addEventListener('click', () => {
            navToggle.classList.toggle('active');
            navbar.classList.toggle('active');
        });

        // Close menu when clicking link
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                navToggle.classList.remove('active');
                navbar.classList.remove('active');
            });
        });
    }

    /* ==========================================================================
       INTERACTIVE CANVAS BACKGROUND (FLIGHT & CONNECTIVITY PARTICLES)
       ========================================================================== */
    const canvas = document.getElementById('particleCanvas');
    const ctx = canvas.getContext('2d');
    
    let particlesArray = [];
    let mouse = {
        x: null,
        y: null,
        radius: 120
    };

    // Resize canvas
    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Track mouse
    window.addEventListener('mousemove', (event) => {
        mouse.x = event.x;
        mouse.y = event.y;
    });

    window.addEventListener('mouseleave', () => {
        mouse.x = null;
        mouse.y = null;
    });

    // Particle constructor
    class Particle {
        constructor(x, y, directionX, directionY, size, color) {
            this.x = x;
            this.y = y;
            this.directionX = directionX;
            this.directionY = directionY;
            this.size = size;
            this.color = color;
        }

        // Draw particle
        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2, false);
            ctx.fillStyle = this.color;
            ctx.fill();
        }

        // Update positions
        update() {
            // Screen boundaries check
            if (this.x > canvas.width || this.x < 0) {
                this.directionX = -this.directionX;
            }
            if (this.y > canvas.height || this.y < 0) {
                this.directionY = -this.directionY;
            }

            // Mouse interaction (repel effect)
            let dx = mouse.x - this.x;
            let dy = mouse.y - this.y;
            let distance = Math.sqrt(dx * dx + dy * dy);
            if (distance < mouse.radius + this.size) {
                if (mouse.x < this.x && this.x < canvas.width - this.size * 10) {
                    this.x += 2;
                }
                if (mouse.x > this.x && this.x > this.size * 10) {
                    this.x -= 2;
                }
                if (mouse.y < this.y && this.y < canvas.height - this.size * 10) {
                    this.y += 2;
                }
                if (mouse.y > this.y && this.y > this.size * 10) {
                    this.y -= 2;
                }
            }

            // Move particle
            this.x += this.directionX;
            this.y += this.directionY;

            this.draw();
        }
    }

    // Initialize particles
    function initParticles() {
        particlesArray = [];
        let numberOfParticles = Math.floor((canvas.width * canvas.height) / 13000);
        // Limit max particles
        numberOfParticles = Math.min(numberOfParticles, 120);

        for (let i = 0; i < numberOfParticles; i++) {
            let size = (Math.random() * 2) + 1;
            let x = (Math.random() * ((innerWidth - size * 2) - (size * 2)) + size * 2);
            let y = (Math.random() * ((innerHeight - size * 2) - (size * 2)) + size * 2);
            let directionX = (Math.random() * 0.4) - 0.2;
            let directionY = (Math.random() * 0.4) - 0.2;
            
            // Alternating colors between Cyan primary & Gold secondary accents
            let color = Math.random() > 0.6 ? 'rgba(255, 140, 0, 0.25)' : 'rgba(0, 242, 254, 0.25)';

            particlesArray.push(new Particle(x, y, directionX, directionY, size, color));
        }
    }

    // Connect particles with webs
    function connect() {
        let opacityValue = 1;
        for (let a = 0; a < particlesArray.length; a++) {
            for (let b = a; b < particlesArray.length; b++) {
                let dx = particlesArray[a].x - particlesArray[b].x;
                let dy = particlesArray[a].y - particlesArray[b].y;
                let distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < 110) {
                    opacityValue = 1 - (distance / 110);
                    ctx.strokeStyle = `rgba(0, 242, 254, ${opacityValue * 0.08})`;
                    ctx.lineWidth = 1;
                    ctx.beginPath();
                    ctx.moveTo(particlesArray[a].x, particlesArray[a].y);
                    ctx.lineTo(particlesArray[b].x, particlesArray[b].y);
                    ctx.stroke();
                }
            }

            // Connection to mouse
            if (mouse.x !== null && mouse.y !== null) {
                let dx = particlesArray[a].x - mouse.x;
                let dy = particlesArray[a].y - mouse.y;
                let distance = Math.sqrt(dx * dx + dy * dy);
                if (distance < mouse.radius) {
                    opacityValue = 1 - (distance / mouse.radius);
                    ctx.strokeStyle = `rgba(255, 140, 0, ${opacityValue * 0.12})`;
                    ctx.lineWidth = 1;
                    ctx.beginPath();
                    ctx.moveTo(particlesArray[a].x, particlesArray[a].y);
                    ctx.lineTo(mouse.x, mouse.y);
                    ctx.stroke();
                }
            }
        }
    }

    // Animation Loop
    function animate() {
        ctx.clearRect(0, 0, innerWidth, innerHeight);
        for (let i = 0; i < particlesArray.length; i++) {
            particlesArray[i].update();
        }
        connect();
        requestAnimationFrame(animate);
    }

    initParticles();
    animate();

    // Re-init particles on screen resize
    window.addEventListener('resize', () => {
        initParticles();
    });

    /* ==========================================================================
       DYNAMIC TYPING EFFECT
       ========================================================================== */
    const typewriter = document.getElementById('typewriter');
    if (typewriter) {
        const words = JSON.parse(typewriter.getAttribute('data-words'));
        let wordIndex = 0;
        let charIndex = 0;
        let isDeleting = false;
        let typeSpeed = 100;

        function type() {
            const currentWord = words[wordIndex];
            
            if (isDeleting) {
                typewriter.textContent = currentWord.substring(0, charIndex - 1);
                charIndex--;
                typeSpeed = 40; // Faster deleting speed
            } else {
                typewriter.textContent = currentWord.substring(0, charIndex + 1);
                charIndex++;
                typeSpeed = 100; // Normal typing speed
            }

            // Word completes typing
            if (!isDeleting && charIndex === currentWord.length) {
                typeSpeed = 2000; // Pause at end of word
                isDeleting = true;
            } else if (isDeleting && charIndex === 0) {
                isDeleting = false;
                wordIndex = (wordIndex + 1) % words.length;
                typeSpeed = 500; // Pause before starting next word
            }

            setTimeout(type, typeSpeed);
        }

        setTimeout(type, 1000);
    }

    /* ==========================================================================
       RADIAL SPOTLIGHT GLOW EFFECT (CARD GLOW)
       ========================================================================== */
    const cards = document.querySelectorAll('.glass-card');
    cards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            card.style.setProperty('--x', `${x}px`);
            card.style.setProperty('--y', `${y}px`);
        });
    });

    /* ==========================================================================
       SCROLL-TRIGGER SKILL BARS & FADE-IN REVEALS
       ========================================================================== */
    const progressBars = document.querySelectorAll('.skill-progress');
    const skillsSection = document.getElementById('skills');

    const skillObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                progressBars.forEach(bar => {
                    const targetVal = bar.getAttribute('data-val');
                    bar.style.width = targetVal + '%';
                });
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.15 });

    if (skillsSection) {
        skillObserver.observe(skillsSection);
    }

    // general fade-in entries
    const fadeElements = document.querySelectorAll('.glass-card, .timeline-item, .section-header');
    fadeElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(25px)';
        el.style.transition = 'opacity 0.6s ease-out, transform 0.6s cubic-bezier(0.16, 1, 0.3, 1)';
    });

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.05, rootMargin: '0px 0px -50px 0px' });

    fadeElements.forEach(el => {
        revealObserver.observe(el);
    });

    /* ==========================================================================
       PROJECT MODAL INJECTION & DETAILS DATA
       ========================================================================== */
    const projectData = {
        'project-ai': {
            title: 'Agentic AI Virtual Lab',
            subtitle: 'Multi-Agent Workflow Simulation & Orchestration',
            image: 'assets/project_ai.png',
            tags: ['Streamlit', 'Python', 'Agentic AI', 'Multi-Agent Systems', 'Workflow Automation'],
            description: 'Developed a Streamlit-based virtual lab that simulates seven real-world multi-agent AI workflows for learning, workflow automation, and skill-gap analysis. The system simulates how multiple autonomous AI agents collaborate, review each other\'s work, and perform complex sequential tasks.',
            specifications: {
                'Core Framework': 'Python (Streamlit GUI Engine)',
                'Agent Orchestrator': 'Sequential & Feedback Routing Modules',
                'Simulated Roles': 'Researchers, Coders, Editors, QA evaluators',
                'Analysis Module': 'Skill-Gap Tracer & Learning Vector Engine'
            },
            highlights: [
                '<strong>7 Real-World Workflows</strong>: Simulates standard business tasks like automated code-generation, technical blog drafting, product analytics reports, debugging pipelines, and user support routing.',
                '<strong>Interactive Simulation Trace</strong>: Features color-coded message logs that display thoughts, instructions, and files exchanged between agents in real time.',
                '<strong>Custom State Management</strong>: Retains history variables during execution loops to allow user adjustments mid-workflow.',
                '<strong>Skill-Gap Dashboard</strong>: Collects success rate metrics on completed tasks to visualize where agents encountered friction and recommend skills training.'
            ]
        },
        'project-rc': {
            title: 'Garuda 1.0 - The RC Plane',
            subtitle: 'Radio-Controlled Flight & Aerodynamic Engineering',
            image: 'assets/project_rc.png',
            tags: ['Aerodynamics', 'Hardware Engineering', 'RC Aircraft', 'RF Telemetry'],
            description: 'Designed and developed a radio-controlled aircraft capable of stable and controlled flight. Built from the ground up for aerodynamics optimization, Garuda 1.0 features high flight stability and payload endurance, earning 2nd Position at Muzaffarpur Institute of Technology\'s TechMiTi\'25 national design event.',
            specifications: {
                'Aircraft Class': 'High-Wing Trainer / Trainer UAV',
                'Main Structure': 'High-density Depron Foam & Carbon Fiber spars',
                'Wingspan & Area': '1100 mm wingspan / Clark Y aerodynamic airfoil profile',
                'Power System': '2200KV Brushless DC Motor / 30A ESC / 3S LiPo battery',
                'Control Channels': '4 channels (Ailerons, Elevator, Rudder, Throttle)'
            },
            highlights: [
                '<strong>Aerodynamic Airfoil</strong>: Selected the Clark Y airfoil profile for its high lift-to-drag characteristics and gentle stall profile, facilitating flight at lower speeds.',
                '<strong>Structural Reinforcements</strong>: Wing structure internally reinforced using lightweight carbon fiber tubes to prevent bending failure during high-G banking maneuvers.',
                '<strong>Telemetry Integrations</strong>: Tested RF transmitter-receiver combinations up to 600m line-of-sight range with low signal attenuation.',
                '<strong>TechMiTi\'25 Achievement</strong>: Placed 2nd overall. Evaluated on payload stability coefficient, wing loading index, structural weight, and flight maneuver repeatability.'
            ]
        }
    };

    const projectCards = document.querySelectorAll('.project-card');
    const projectModal = document.getElementById('projectModal');
    const modalContent = document.getElementById('modalContent');
    const modalClose = document.getElementById('modalClose');

    function openModal(projectId) {
        const data = projectData[projectId];
        if (!data) return;

        // Render project details into modal content
        let tagsHtml = data.tags.map(tag => `<span class="tag">${tag}</span>`).join('');
        
        let specsHtml = '';
        for (const [key, val] of Object.entries(data.specifications)) {
            specsHtml += `
                <div class="spec-item">
                    <strong>${key}</strong>
                    <span>${val}</span>
                </div>
            `;
        }

        let highlightsHtml = data.highlights.map(hl => `<li>${hl}</li>`).join('');

        modalContent.innerHTML = `
            <img src="${data.image}" alt="${data.title}" class="modal-header-img">
            <div class="modal-proj-tags project-tags">${tagsHtml}</div>
            <h3 class="modal-proj-title">${data.title}</h3>
            <p class="modal-proj-body">${data.description}</p>
            
            <h4 class="modal-section-title">Technical Specifications</h4>
            <div class="specs-grid">${specsHtml}</div>
            
            <h4 class="modal-section-title">Key Accomplishments & Features</h4>
            <ul class="modal-list">${highlightsHtml}</ul>
        `;

        projectModal.classList.add('open');
        document.body.style.overflow = 'hidden'; // Lock background scroll
    }

    function closeModal() {
        projectModal.classList.remove('open');
        document.body.style.overflow = ''; // Release scroll
    }

    projectCards.forEach(card => {
        card.addEventListener('click', () => {
            const projectId = card.getAttribute('data-project');
            openModal(projectId);
        });
    });

    if (modalClose) {
        modalClose.addEventListener('click', closeModal);
    }

    // Close on overlay click
    if (projectModal) {
        projectModal.addEventListener('click', (e) => {
            if (e.target === projectModal) {
                closeModal();
            }
        });
    }

    // Close on Escape key press
    window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && projectModal.classList.contains('open')) {
            closeModal();
        }
    });

});
