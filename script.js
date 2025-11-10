document.addEventListener('DOMContentLoaded', () => {

    let allFeaturedProducts = [];
    let cart = [];

    const searchInput = document.querySelector('.search-bar');
    const sortButtons = document.querySelectorAll('.sort-btn');

    const fetchData = async (url) => {
        try {
            const response = await fetch(url);
            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
            return await response.json();
        } catch (error) {
            console.error(`Could not fetch data from ${url}:`, error);
            return []; // Return empty array on error to prevent site breaking
        }
    };

    const loadCategories = async () => {
        const categories = await fetchData('data/products.json');
        const container = document.getElementById('categories-container');
        if (!container) return;
        container.innerHTML = categories.map(cat => `
            <div class="category-card">
                <img src="${cat.image}" alt="${cat.category}" loading="lazy">
                <div class="card-content">
                    <h3>${cat.category}</h3>
                </div>
            </div>
        `).join('');
    };

    const loadFeaturedProducts = async () => {
        const products = await fetchData('data/featured-products.json');
        allFeaturedProducts = products;
        renderFeaturedProducts(allFeaturedProducts);
    };

    const renderFeaturedProducts = (products) => {
        const container = document.getElementById('featured-products-container');
        if (!container) return;
        if (products.length === 0) {
            container.innerHTML = '<p>No products found.</p>';
            return;
        }
        container.innerHTML = products.map((product, index) => `
            <div class="product-card" data-product-id="${index}">
                ${product.ecoFriendly ? '<span class="eco-badge">🌿 Eco-Friendly</span>' : ''}
                <img src="${product.image}" alt="${product.alt}" loading="lazy">
                <div class="product-info">
                    <h4>${product.name}</h4>
                    <p class="price">${product.price}</p>
                    <button class="add-to-cart-btn">Add to Cart</button>
                </div>
            </div>
        `).join('');

        // Add event listeners to the new buttons
        document.querySelectorAll('.add-to-cart-btn').forEach(button => button.addEventListener('click', handleAddToCart));
    };

    const loadSeasonalPromo = async () => {
        // Re-purposing this section for the weekly deal as requested
        const deal = await fetchData('data/weekly-deals.json');
        const container = document.getElementById('seasonal-promo-container');
        if (!container || !deal.active) {
            if(container) container.style.display = 'none';
            return;
        };
        container.innerHTML = `
            <div class="container">
                <h3>${deal.title}</h3>
                <p>${deal.deal}</p>
            </div>
        `;
    };

    const loadTestimonials = async () => {
        const testimonials = await fetchData('data/testimonials.json');
        const container = document.getElementById('testimonials-container');
        if (!container) return;
        container.innerHTML = testimonials.map(item => `
            <div class="testimonial-card">
                <p>"${item.quote}"</p>
                <cite>${item.cite}</cite>
            </div>
        `).join('');
    };

    const loadBlogTeasers = async () => {
        const posts = await fetchData('data/blog-posts.json');
        const container = document.getElementById('blog-teasers-container');
        if (!container) return;
        container.innerHTML = posts.map(post => `
            <div class="blog-card">
                <h4>${post.title}</h4>
                <p>${post.summary}</p>
                <a href="${post.link}" class="read-more">Read More</a>
            </div>
        `).join('');
    };

    const loadInstagramFeed = async () => {
        const posts = await fetchData('data/instagram-feed.json');
        const container = document.getElementById('instagram-feed-container');
        if (!container) return;
        container.innerHTML = posts.map(post => `
            <div class="instagram-card">
                <img src="${post.image}" alt="${post.alt}" loading="lazy">
            </div>
        `).join('');
    };

    // Initialize all dynamic content loading
    const init = () => {
        loadCategories();
        loadFeaturedProducts();
        loadSeasonalPromo();
        loadTestimonials();
        loadBlogTeasers();
        loadInstagramFeed();
    };

    // --- Interactive Elements Logic ---

    // 1. Live Search
    searchInput.addEventListener('input', (e) => {
        const searchTerm = e.target.value.toLowerCase();
        const filteredProducts = allFeaturedProducts.filter(product => 
            product.name.toLowerCase().includes(searchTerm)
        );
        renderFeaturedProducts(filteredProducts);
    });

    // 2. Sorting
    sortButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            const sortType = e.target.dataset.sort;
            let sortedProducts = [...allFeaturedProducts];

            if (sortType === 'name') {
                sortedProducts.sort((a, b) => a.name.localeCompare(b.name));
            } else if (sortType === 'price') {
                sortedProducts.sort((a, b) => {
                    const priceA = parseFloat(a.price.replace('$', ''));
                    const priceB = parseFloat(b.price.replace('$', ''));
                    return priceA - priceB;
                });
            }
            renderFeaturedProducts(sortedProducts);
        });
    });

    // 3. Add to Cart & Mini Cart
    const miniCartPopup = document.getElementById('mini-cart-popup');
    const miniCartItemsContainer = document.getElementById('mini-cart-items');
    const cartIcon = document.querySelector('.cart-icon');
    const cartCount = document.querySelector('.cart-count');
    const closeMiniCartBtn = document.getElementById('close-mini-cart');

    const handleAddToCart = (e) => {
        const card = e.target.closest('.product-card');
        const productId = parseInt(card.dataset.productId);
        const product = allFeaturedProducts[productId];
        
        cart.push(product);
        updateCart();
        showMiniCart();
    };

    const updateCart = () => {
        cartCount.textContent = cart.length;
        if (cart.length === 0) {
            miniCartItemsContainer.innerHTML = '<p>Your cart is empty.</p>';
        } else {
            miniCartItemsContainer.innerHTML = cart.map(item => `
                <div class="mini-cart-item">
                    <img src="${item.image}" alt="${item.alt}">
                    <div class="mini-cart-item-info">
                        <h4>${item.name}</h4>
                        <p>${item.price}</p>
                    </div>
                </div>
            `).join('');
        }
    };

    const showMiniCart = () => miniCartPopup.classList.add('visible');
    const hideMiniCart = () => miniCartPopup.classList.remove('visible');

    cartIcon.addEventListener('click', (e) => {
        e.preventDefault();
        showMiniCart();
    });
    closeMiniCartBtn.addEventListener('click', hideMiniCart);

    // 4. Dark/Light Mode Toggle
    const themeToggle = document.getElementById('theme-toggle');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)');

    const applyTheme = (theme) => {
        if (theme === 'dark') {
            document.body.classList.add('dark-mode');
            themeToggle.textContent = '🌙';
        } else {
            document.body.classList.remove('dark-mode');
            themeToggle.textContent = '☀️';
        }
    };

    themeToggle.addEventListener('click', () => {
        const currentTheme = document.body.classList.contains('dark-mode') ? 'light' : 'dark';
        localStorage.setItem('theme', currentTheme);
        applyTheme(currentTheme);
    });

    // Load saved theme or use system preference
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) {
        applyTheme(savedTheme);
    } else {
        applyTheme(prefersDark.matches ? 'dark' : 'light');
    }

    init();
    updateCart(); // Initial cart update

    // 5. Hamburger Menu
    const hamburgerBtn = document.getElementById('hamburger-btn');
    const mainNav = document.getElementById('main-navigation');

    hamburgerBtn.addEventListener('click', () => {
        mainNav.classList.toggle('visible');
        hamburgerBtn.classList.toggle('active');
    });
});