document.addEventListener('DOMContentLoaded', () => {
    // Navbar scroll effect
    const navbar = document.querySelector('.navbar');
    if (navbar && !navbar.classList.contains('static-nav')) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 50) {
                navbar.classList.add('shadow-sm');
                navbar.style.backgroundColor = 'rgba(15, 23, 42, 0.98)';
            } else {
                navbar.classList.remove('shadow-sm');
                navbar.style.backgroundColor = '#0f172a';
            }
        });
    }
});
