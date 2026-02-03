// ============================================
// EMAIL & SMS CONFIGURATION
// ============================================
// IMPORTANT: You need to set up EmailJS account first!
// Follow the instructions in EMAIL_SETUP_GUIDE.md

const EMAILJS_CONFIG = {
    PUBLIC_KEY: 'YOUR_PUBLIC_KEY', // Get from EmailJS Account → General
    SERVICE_ID: 'YOUR_SERVICE_ID', // Get from EmailJS Email Services
    CONTACT_TEMPLATE_ID: 'YOUR_TEMPLATE_ID', // Contact form template
    SMS_TEMPLATE_ID: 'YOUR_SMS_TEMPLATE_ID', // SMS notification template
    NEWSLETTER_TEMPLATE_ID: 'YOUR_NEWSLETTER_TEMPLATE_ID', // Newsletter template
    RECIPIENT_EMAIL: 'muteteriangelique15@gmail.com',
    RECIPIENT_PHONE: '0787827215',
    // SMS Gateway - Update based on your carrier
    // MTN Rwanda: @sms.mtn.co.rw
    // Airtel Rwanda: @sms.airtel.co.rw
    SMS_GATEWAY: '@sms.gateway.com' // Update with your carrier's gateway
};

// Initialize EmailJS
(function() {
    if (EMAILJS_CONFIG.PUBLIC_KEY !== 'YOUR_PUBLIC_KEY') {
        emailjs.init(EMAILJS_CONFIG.PUBLIC_KEY);
    } else {
        console.warn('EmailJS not configured. Please set up your EmailJS credentials in script.js');
    }
})();

// ============================================
// MOBILE NAVIGATION
// ============================================
const hamburger = document.querySelector('.hamburger');
const navMenu = document.querySelector('.nav-menu');

hamburger.addEventListener('click', () => {
    navMenu.classList.toggle('active');
    hamburger.classList.toggle('active');
});

// Close mobile menu when clicking on a link
document.querySelectorAll('.nav-menu a').forEach(link => {
    link.addEventListener('click', () => {
        navMenu.classList.remove('active');
        hamburger.classList.remove('active');
    });
});

// Navbar scroll effect
window.addEventListener('scroll', () => {
    const navbar = document.querySelector('.navbar');
    if (window.scrollY > 50) {
        navbar.style.boxShadow = '0 2px 30px rgba(0, 0, 0, 0.15)';
    } else {
        navbar.style.boxShadow = '0 2px 20px rgba(0, 0, 0, 0.1)';
    }
});

// Portfolio Filter
const filterButtons = document.querySelectorAll('.filter-btn');
const portfolioItems = document.querySelectorAll('.portfolio-item');

filterButtons.forEach(button => {
    button.addEventListener('click', () => {
        // Remove active class from all buttons
        filterButtons.forEach(btn => btn.classList.remove('active'));
        // Add active class to clicked button
        button.classList.add('active');

        const filterValue = button.getAttribute('data-filter');

        portfolioItems.forEach(item => {
            if (filterValue === 'all' || item.getAttribute('data-category') === filterValue) {
                item.style.display = 'block';
                item.style.animation = 'fadeIn 0.5s ease';
            } else {
                item.style.display = 'none';
            }
        });
    });
});

// Add fadeIn animation
const style = document.createElement('style');
style.textContent = `
    @keyframes fadeIn {
        from {
            opacity: 0;
            transform: scale(0.9);
        }
        to {
            opacity: 1;
            transform: scale(1);
        }
    }
`;
document.head.appendChild(style);

// Smooth scroll for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            const offsetTop = target.offsetTop - 80;
            window.scrollTo({
                top: offsetTop,
                behavior: 'smooth'
            });
        }
    });
});

// ============================================
// CONTACT FORM SUBMISSION
// ============================================
const contactForm = document.querySelector('.contact-form');
const formMessage = document.getElementById('form-message');
const submitBtn = document.getElementById('submitBtn');

if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        // Check if EmailJS is configured
        if (EMAILJS_CONFIG.PUBLIC_KEY === 'YOUR_PUBLIC_KEY') {
            formMessage.style.display = 'block';
            formMessage.style.background = '#fff3cd';
            formMessage.style.color = '#856404';
            formMessage.style.border = '1px solid #ffeaa7';
            formMessage.textContent = 'Email service not configured. Please contact us directly at ' + EMAILJS_CONFIG.RECIPIENT_EMAIL;
            return;
        }
        
        // Disable submit button
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending...';
        formMessage.style.display = 'none';
        
        // Get form data
        const formData = {
            user_name: document.getElementById('user_name').value.trim(),
            user_email: document.getElementById('user_email').value.trim(),
            user_phone: document.getElementById('user_phone').value.trim() || 'Not provided',
            subject: document.getElementById('subject') ? document.getElementById('subject').value.trim() : '',
            service: document.getElementById('service').value,
            wedding_date: document.getElementById('wedding_date').value || 'Not specified',
            message: document.getElementById('message').value.trim()
        };
        
        try {
            // Prepare email template parameters
            const emailParams = {
                to_email: EMAILJS_CONFIG.RECIPIENT_EMAIL,
                to_name: 'Elegant Weddings',
                from_name: formData.user_name,
                from_email: formData.user_email,
                user_phone: formData.user_phone,
                service: formData.service,
                wedding_date: formData.wedding_date,
                message: formData.message,
                subject: formData.subject || `New Wedding Inquiry from ${formData.user_name}`,
                reply_to: formData.user_email
            };
            
            // Send email notification
            await emailjs.send(
                EMAILJS_CONFIG.SERVICE_ID, 
                EMAILJS_CONFIG.CONTACT_TEMPLATE_ID, 
                emailParams
            );
            
            // Send SMS notification via email-to-SMS gateway
            try {
                const smsParams = {
                    to_email: EMAILJS_CONFIG.RECIPIENT_PHONE + EMAILJS_CONFIG.SMS_GATEWAY,
                    subject: `New Inquiry: ${formData.user_name}`,
                    message: `New wedding inquiry from ${formData.user_name} (${formData.user_email}). Service: ${formData.service}. Date: ${formData.wedding_date}. Phone: ${formData.user_phone}`,
                    from_name: formData.user_name,
                    from_email: formData.user_email,
                    service: formData.service
                };
                
                await emailjs.send(
                    EMAILJS_CONFIG.SERVICE_ID, 
                    EMAILJS_CONFIG.SMS_TEMPLATE_ID, 
                    smsParams
                );
            } catch (smsError) {
                console.warn('SMS notification failed (this is optional):', smsError);
                // Don't fail the whole form if SMS fails
            }
            
            // Show success message
            formMessage.style.display = 'block';
            formMessage.style.background = '#d4edda';
            formMessage.style.color = '#155724';
            formMessage.style.border = '1px solid #c3e6cb';
            formMessage.textContent = `Thank you, ${formData.user_name}! We've received your message and will get back to you at ${formData.user_email} soon.`;
            
            // Reset form
            contactForm.reset();
            
        } catch (error) {
            console.error('Error sending email:', error);
            formMessage.style.display = 'block';
            formMessage.style.background = '#f8d7da';
            formMessage.style.color = '#721c24';
            formMessage.style.border = '1px solid #f5c6cb';
            formMessage.textContent = 'Sorry, there was an error sending your message. Please try again or contact us directly at ' + EMAILJS_CONFIG.RECIPIENT_EMAIL;
        } finally {
            // Re-enable submit button
            submitBtn.disabled = false;
            submitBtn.textContent = 'Send Message';
        }
    });
}

// ============================================
// NEWSLETTER FORM SUBMISSION
// ============================================
const newsletterForm = document.querySelector('.newsletter-form');
const newsletterMessage = document.getElementById('newsletter-message');

if (newsletterForm) {
    newsletterForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const email = document.getElementById('newsletter_email').value.trim();
        const submitBtn = newsletterForm.querySelector('button[type="submit"]');
        
        // Check if EmailJS is configured
        if (EMAILJS_CONFIG.PUBLIC_KEY === 'YOUR_PUBLIC_KEY') {
            newsletterMessage.style.display = 'block';
            newsletterMessage.style.background = '#fff3cd';
            newsletterMessage.style.color = '#856404';
            newsletterMessage.textContent = 'Newsletter service not configured.';
            return;
        }
        
        submitBtn.disabled = true;
        submitBtn.textContent = 'Subscribing...';
        newsletterMessage.style.display = 'none';
        
        try {
            // Send newsletter subscription notification
            await emailjs.send(
                EMAILJS_CONFIG.SERVICE_ID, 
                EMAILJS_CONFIG.NEWSLETTER_TEMPLATE_ID, 
                {
                    to_email: EMAILJS_CONFIG.RECIPIENT_EMAIL,
                    subscriber_email: email,
                    to_phone: EMAILJS_CONFIG.RECIPIENT_PHONE
                }
            );
            
            newsletterMessage.style.display = 'block';
            newsletterMessage.style.background = '#d4edda';
            newsletterMessage.style.color = '#155724';
            newsletterMessage.textContent = `Thank you for subscribing! We'll send updates to ${email}.`;
            
            newsletterForm.reset();
        } catch (error) {
            console.error('Error subscribing:', error);
            newsletterMessage.style.display = 'block';
            newsletterMessage.style.background = '#f8d7da';
            newsletterMessage.style.color = '#721c24';
            newsletterMessage.textContent = 'Sorry, there was an error. Please try again.';
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Subscribe';
        }
    });
}

// Intersection Observer for fade-in animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Observe elements for animation
document.addEventListener('DOMContentLoaded', () => {
    const animateElements = document.querySelectorAll('.service-card, .portfolio-item, .info-item, .stat-item');
    
    animateElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });
});

// Add parallax effect to hero section
window.addEventListener('scroll', () => {
    const scrolled = window.pageYOffset;
    const hero = document.querySelector('.hero');
    if (hero && scrolled < window.innerHeight) {
        hero.style.transform = `translateY(${scrolled * 0.5}px)`;
    }
});
