// Initialize Three.js Scene for the 3D Model background
const canvasContainer = document.getElementById('canvas-container');

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x0a0a0f, 0.001);

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.z = 5;

const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
canvasContainer.appendChild(renderer.domElement);

// Create 3D Object - Flat plane for perfect image mapping (no warping)
const geometry = new THREE.PlaneGeometry(5, 3.2);

// Load the Gojo background image as a 3D texture
const textureLoader = new THREE.TextureLoader();
const gojoTexture = textureLoader.load('gojo-bg.jpg');

// Create the main card material
const material = new THREE.MeshStandardMaterial({
    map: gojoTexture,
    side: THREE.DoubleSide,
    roughness: 0.1,
    metalness: 0.2,
});

const mesh = new THREE.Mesh(geometry, material);

const group = new THREE.Group();
group.add(mesh);
scene.add(group);

// Initial position for desktop
group.position.x = 2.5;

// Lighting
const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
scene.add(ambientLight);

const pointLight1 = new THREE.PointLight(0x6366f1, 3);
pointLight1.position.set(5, 3, 5);
scene.add(pointLight1);

const pointLight2 = new THREE.PointLight(0xa855f7, 3);
pointLight2.position.set(-5, -3, -5);
scene.add(pointLight2);

// Particles for added depth and premium feel
const particlesGeometry = new THREE.BufferGeometry();
const particlesCount = 800;
const posArray = new Float32Array(particlesCount * 3);

for(let i = 0; i < particlesCount * 3; i++) {
    posArray[i] = (Math.random() - 0.5) * 20;
}
particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));

const particlesMaterial = new THREE.PointsMaterial({
    size: 0.02,
    color: 0xa855f7,
    transparent: true,
    opacity: 0.5,
    blending: THREE.AdditiveBlending
});

const particlesMesh = new THREE.Points(particlesGeometry, particlesMaterial);
scene.add(particlesMesh);

// Mouse Interaction
let mouseX = 0;
let mouseY = 0;
let targetX = 0;
let targetY = 0;

const windowHalfX = window.innerWidth / 2;
const windowHalfY = window.innerHeight / 2;

document.addEventListener('mousemove', (event) => {
    mouseX = (event.clientX - windowHalfX);
    mouseY = (event.clientY - windowHalfY);
});

// Animation Loop
const clock = new THREE.Clock();

function animate() {
    requestAnimationFrame(animate);

    const elapsedTime = clock.getElapsedTime();

    // Rotate Particles
    particlesMesh.rotation.y = -elapsedTime * 0.02;
    particlesMesh.rotation.x = elapsedTime * 0.01;

    // Smooth Mouse Interaction (Gentle Tilt for 3D card)
    targetX = mouseX * 0.0006;
    targetY = mouseY * 0.0006;
    
    group.rotation.y += 0.05 * (targetX - group.rotation.y);
    group.rotation.x += 0.05 * (targetY - group.rotation.x);

    // Make the model float gently relative to its base layout position
    const basePositionX = window.innerWidth < 768 ? 0 : 2.5;
    const basePositionY = window.innerWidth < 768 ? 1.8 : 0;
    const basePositionZ = window.innerWidth < 768 ? -3 : 0;

    group.position.x = basePositionX + Math.cos(elapsedTime * 0.4) * 0.05;
    group.position.y = basePositionY + Math.sin(elapsedTime * 0.8) * 0.1;
    group.position.z = basePositionZ;

    renderer.render(scene, camera);
}

animate();

// Handle Resize & Responsive 3D model positioning
function updateLayout() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    
    if (window.innerWidth < 768) {
        group.position.x = 0;
        group.position.y = 2; // move up slightly on mobile
        group.position.z = -3;
    } else {
        group.position.x = 2.5;
        group.position.y = 0;
        group.position.z = 0;
    }
}

window.addEventListener('resize', updateLayout);
updateLayout(); // Call once on load

// GSAP Animations for Content
gsap.from('.navbar', { y: -100, opacity: 0, duration: 1, ease: 'power4.out' });
gsap.from('.hero-content h1', { y: 50, opacity: 0, duration: 1, delay: 0.3, ease: 'power4.out' });
gsap.from('.hero-content p', { y: 30, opacity: 0, duration: 1, delay: 0.5, ease: 'power4.out' });
gsap.from('.hero-content .cta-btn', { y: 20, opacity: 0, duration: 1, delay: 0.7, ease: 'power4.out' });

// Scroll reveal using Intersection Observer
const observerOptions = {
    threshold: 0.1,
    rootMargin: "0px 0px -50px 0px"
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
            observer.unobserve(entry.target);
        }
    });
}, observerOptions);

document.querySelectorAll('section:not(.hero)').forEach(section => {
    section.style.opacity = '0';
    section.style.transform = 'translateY(50px)';
    section.style.transition = 'all 0.8s cubic-bezier(0.16, 1, 0.3, 1)';
    observer.observe(section);
});

// Chatbot Logic
const chatbotToggle = document.getElementById('chatbot-toggle');
const chatbotContainer = document.getElementById('chatbot-container');
const chatbotClose = document.getElementById('chatbot-close');
const chatbotSend = document.getElementById('chatbot-send');
const chatbotInput = document.getElementById('chatbot-input-field');
const chatbotMessages = document.getElementById('chatbot-messages');

function toggleChatbot() {
    chatbotContainer.classList.toggle('chatbot-hidden');
    if (!chatbotContainer.classList.contains('chatbot-hidden')) {
        chatbotContainer.style.pointerEvents = 'all';
        chatbotContainer.style.opacity = '1';
    } else {
        chatbotContainer.style.pointerEvents = 'none';
    }
}

chatbotToggle.addEventListener('click', toggleChatbot);
chatbotClose.addEventListener('click', toggleChatbot);

function handleSendMessage() {
    const text = chatbotInput.value.trim();
    if (text === '') return;

    // Add user message
    const userMsg = document.createElement('div');
    userMsg.className = 'message user-message';
    userMsg.textContent = text;
    chatbotMessages.appendChild(userMsg);
    
    // Scroll to bottom
    chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
    
    // Clear input
    chatbotInput.value = '';

    // Simulate bot reply
    setTimeout(() => {
        const botMsg = document.createElement('div');
        botMsg.className = 'message bot-message';
        
        const lowerText = text.toLowerCase();
        if (lowerText.includes('name') || lowerText.includes('who are you')) {
            botMsg.textContent = "I'm Gowtham's virtual assistant. Gowtham is a creative developer, video editor, and dancer!";
        } else if (lowerText.includes('project') || lowerText.includes('work')) {
            botMsg.textContent = "You can view Gowtham's work in the Projects section above. He specializes in stunning interactive experiences!";
        } else if (lowerText.includes('contact') || lowerText.includes('hire')) {
            botMsg.textContent = "Please use the Contact form at the bottom of the page to get in touch with Gowtham.";
        } else {
            botMsg.textContent = "Thanks for your message! I'm just a simple bot, but Gowtham will be happy to chat if you use the contact form.";
        }
        
        chatbotMessages.appendChild(botMsg);
        chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
    }, 1000);
}

chatbotSend.addEventListener('click', handleSendMessage);
chatbotInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleSendMessage();
});

// Audio Logic
const bgAudio = document.getElementById('bg-audio');
const audioToggle = document.getElementById('audio-toggle');
let isPlaying = false;

audioToggle.addEventListener('click', () => {
    if (isPlaying) {
        bgAudio.pause();
        audioToggle.innerHTML = '🎵 Play Music';
    } else {
        bgAudio.play();
        audioToggle.innerHTML = '⏸️ Pause Music';
    }
    isPlaying = !isPlaying;
});

// Modal Logic
const modal = document.getElementById('payment-modal');
const modalClose = document.getElementById('modal-close');
const buyBtns = document.querySelectorAll('.buy-btn');

buyBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        modal.classList.remove('hidden');
    });
});

modalClose.addEventListener('click', () => {
    modal.classList.add('hidden');
});

modal.addEventListener('click', (e) => {
    if (e.target === modal) {
        modal.classList.add('hidden');
    }
});

// Mobile Menu Toggle
const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
const navLinks = document.getElementById('nav-links');

if (mobileMenuToggle) {
    mobileMenuToggle.addEventListener('click', () => {
        navLinks.classList.toggle('active');
        mobileMenuToggle.classList.toggle('active');
    });

    // Close menu when clicking on a link
    document.querySelectorAll('.nav-links a').forEach(link => {
        link.addEventListener('click', () => {
            navLinks.classList.remove('active');
            mobileMenuToggle.classList.remove('active');
        });
    });

    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
        if (!navLinks.contains(e.target) && !mobileMenuToggle.contains(e.target)) {
            navLinks.classList.remove('active');
            mobileMenuToggle.classList.remove('active');
        }
    });
}
