document.addEventListener('DOMContentLoaded', () => {
    let allProducts = [];
    let wishlist = JSON.parse(localStorage.getItem('wishlist')) || [];
    let cart = JSON.parse(localStorage.getItem('cart')) || [];

    const productsPerPage = 6;
    let currentPage = 1;

    const productGrid = document.getElementById('shop-product-grid');
    const categoryFilters = document.querySelectorAll('.filter-btn');
    const searchInput = document.getElementById('shop-search');
    const sortSelect = document.getElementById('sort-options');
    const modal = document.getElementById('quick-view-modal');
    const closeModalBtn = document.querySelector('.close-modal-btn');
    const loadMoreBtn = document.getElementById('load-more-btn');

    const fetchData = async (url) => {
        try {
            const response = await fetch(url);
            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
            return await response.json();
        } catch (error) {
            console.error(`Could not fetch data from ${url}:`, error);
            return [];
        }
    };

    const renderProducts = (products, append = false) => {
        if (!productGrid) return;
        if (!append) {
            productGrid.innerHTML = '';
        }

        if (products.length === 0) {
            productGrid.innerHTML = '<p>No products match your criteria.</p>';
            return;
        }

        products.forEach(product => {
            const stockClass = product.stock.toLowerCase().replace(' ', '-');
            const ratingStars = '★'.repeat(Math.floor(product.rating)) + '☆'.repeat(5 - Math.floor(product.rating));
            const isWishlisted = wishlist.includes(product.id);

            const card = document.createElement('div');
            card.className = 'product-card';
            card.dataset.productId = product.id;
            card.innerHTML = `
                <div class="product-card-image">
                    <img src="${product.image}" alt="${product.name}" loading="lazy">
                    <button class="quick-view-btn">Quick View</button>
                    <button class="wishlist-btn ${isWishlisted ? 'active' : ''}" data-product-id="${product.id}">
                        ${isWishlisted ? '❤️' : '🤍'}
                    </button>
                    ${product.discountPrice ? `<span class="discount-ribbon">Sale!</span>` : ''}
                </div>
                <div class="product-info">
                    <span class="stock-badge ${stockClass}">${product.stock}</span>
                    <h4>${product.name}</h4>
                    <div class="product-price">
                        ${product.discountPrice ? `<span class="original-price">$${product.price.toFixed(2)}</span> <span class="sale-price">$${product.discountPrice.toFixed(2)}</span>` : `<span>$${product.price.toFixed(2)}</span>`}
                    </div>
                    <div class="rating">${ratingStars}</div>
                    <button class="add-to-cart-btn">Add to Cart</button>
                </div>
            `;
            productGrid.appendChild(card);
        });

        document.querySelectorAll('.quick-view-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const productId = e.target.closest('.product-card').dataset.productId;
                openModal(productId);
            });
        });

        document.querySelectorAll('.wishlist-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                toggleWishlist(e.target);
            });
        });

        document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
            btn.addEventListener('click', handleAddToCart);
        });
    };

    const openModal = (productId) => {
        const product = allProducts.find(p => p.id == productId);
        if (!product) return;

        document.getElementById('modal-image').src = product.image;
        document.getElementById('modal-title').textContent = product.name;
        document.getElementById('modal-description').textContent = product.description;
        document.getElementById('modal-details').innerHTML = `<strong>Details:</strong> ${product.details.join(', ')}`;
        document.querySelector('.modal-add-to-cart').dataset.productId = product.id;
        modal.style.display = 'flex';
    };

    const filterAndSortProducts = () => {
        currentPage = 1; // Reset page on filter/sort
        let filtered = [...allProducts];
        const searchTerm = searchInput.value.toLowerCase();
        const activeCategoryEl = document.querySelector('.filter-btn.active');
        if (!activeCategoryEl) {
            return;
        }
        const activeCategory = activeCategoryEl.dataset.category;

        // Category Filter
        if (activeCategory !== 'all') {
            filtered = filtered.filter(p => p.category === activeCategory);
        }

        // Search Filter
        if (searchTerm) {
            filtered = filtered.filter(p => p.name.toLowerCase().includes(searchTerm));
        }

        // Sorting
        const sortValue = sortSelect.value;
        switch (sortValue) {
            case 'price-asc':
                filtered.sort((a, b) => (a.discountPrice || a.price) - (b.discountPrice || b.price));
                break;
            case 'price-desc':
                filtered.sort((a, b) => (b.discountPrice || b.price) - (a.discountPrice || a.price));
                break;
            case 'popularity':
                filtered.sort((a, b) => b.popularity - a.popularity);
                break;
            case 'newest':
                filtered.sort((a, b) => b.newArrival - a.newArrival);
                break;
        }

        const productsToShow = filtered.slice(0, productsPerPage * currentPage);
        renderProducts(productsToShow);

        if (productsToShow.length >= filtered.length) {
            loadMoreBtn.style.display = 'none';
        } else {
            loadMoreBtn.style.display = 'block';
        }
    };

    // --- New Functionality ---

    // Wishlist
    const toggleWishlist = (button) => {
        const productId = parseInt(button.dataset.productId);
        const index = wishlist.indexOf(productId);

        if (index > -1) {
            wishlist.splice(index, 1); // Remove from wishlist
            button.innerHTML = '🤍';
            button.classList.remove('active');
        } else {
            wishlist.push(productId); // Add to wishlist
            button.innerHTML = '❤️';
            button.classList.add('active');
        }
        localStorage.setItem('wishlist', JSON.stringify(wishlist));
    };

    // Add to Cart Feedback
    const showCartNotification = () => {
        const notification = document.getElementById('cart-notification');
        notification.classList.add('visible');
        setTimeout(() => {
            notification.classList.remove('visible');
        }, 2000);
    };

    // Cart Logic (consistent with script.js)
    const miniCartPopup = document.getElementById('mini-cart-popup');
    const miniCartItemsContainer = document.getElementById('mini-cart-items');
    const cartIcon = document.querySelector('.cart-icon');
    const cartCount = document.querySelector('.cart-count');
    const closeMiniCartBtn = document.getElementById('close-mini-cart');

    const handleAddToCart = (e) => {
        e.stopPropagation();
        const productId = e.target.dataset.productId || e.target.closest('.product-card').dataset.productId;
        const product = allProducts.find(p => p.id == productId);
        
        if (product) {
            cart.push(product);
            localStorage.setItem('cart', JSON.stringify(cart));
            updateCart();
            showCartNotification();
        }
    };

    const updateCart = () => {
        cartCount.textContent = cart.length;
        if (cart.length === 0) {
            miniCartItemsContainer.innerHTML = '<p>Your cart is empty.</p>';
        } else {
            miniCartItemsContainer.innerHTML = cart.map(item => `
                <div class="mini-cart-item">
                    <img src="${item.image}" alt="${item.name}">
                    <div class="mini-cart-item-info">
                        <h4>${item.name}</h4>
                        <p>$${(item.discountPrice || item.price).toFixed(2)}</p>
                    </div>
                </div>
            `).join('');
        }
    };

    const showMiniCart = () => miniCartPopup.classList.add('visible');
    const hideMiniCart = () => miniCartPopup.classList.remove('visible');

    if (cartIcon) cartIcon.addEventListener('click', (e) => { e.preventDefault(); showMiniCart(); });
    if (closeMiniCartBtn) closeMiniCartBtn.addEventListener('click', hideMiniCart);

    // Pagination
    const handleLoadMore = () => {
        currentPage++;
        filterAndSortProducts();
    };

    const init = async () => {
        allProducts = await fetchData('data/all-products.json');
        updateCart(); // Initial cart display
        filterAndSortProducts();

        categoryFilters.forEach(btn => {
            btn.addEventListener('click', () => {
                categoryFilters.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                filterAndSortProducts();
            });
        });

        searchInput.addEventListener('input', filterAndSortProducts);
        sortSelect.addEventListener('change', filterAndSortProducts);
        loadMoreBtn.addEventListener('click', handleLoadMore);

        if (closeModalBtn) {
            closeModalBtn.addEventListener('click', () => modal.style.display = 'none');
            window.addEventListener('click', (e) => {
                if (e.target == modal) {
                    modal.style.display = 'none';
                }
            });
        }
    };

    init();
});