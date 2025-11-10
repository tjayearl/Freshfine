document.addEventListener('DOMContentLoaded', () => {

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
        const container = document.getElementById('featured-products-container');
        if (!container) return;
        container.innerHTML = products.map(product => `
            <div class="product-card">
                ${product.ecoFriendly ? '<span class="eco-badge">🌿 Eco-Friendly</span>' : ''}
                <img src="${product.image}" alt="${product.alt}" loading="lazy">
                <div class="product-info">
                    <h4>${product.name}</h4>
                    <p class="price">${product.price}</p>
                </div>
            </div>
        `).join('');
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

    init();
});