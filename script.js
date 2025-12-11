// Application State
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let wishlist = JSON.parse(localStorage.getItem('wishlist')) || [];
let filteredProducts = [...productsData];

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    displayProducts(filteredProducts);
    updateCartCount();
    updateWishlistCount();
    initializeEventListeners();
});

// Display Products
function displayProducts(products) {
    const productGrid = document.getElementById('productGrid');
    const noProducts = document.getElementById('noProducts');
    
    if (products.length === 0) {
        productGrid.style.display = 'none';
        noProducts.style.display = 'block';
        return;
    }
    
    productGrid.style.display = 'grid';
    noProducts.style.display = 'none';
    
    productGrid.innerHTML = products.map(product => `
        <div class="product-card">
            <img src="${product.image}" alt="${product.name}" class="product-image">
            <div class="product-info">
                <p class="product-category">${product.category}</p>
                <h3 class="product-name">${product.name}</h3>
                <p class="product-description">${product.description}</p>
                <p class="product-price">₹${product.price.toLocaleString()}</p>
                <div class="product-actions">
                    <button class="btn-cart" onclick="addToCart(${product.id})">
                        <i class="fas fa-cart-plus"></i> Add to Cart
                    </button>
                    <button class="btn-wishlist ${isInWishlist(product.id) ? 'active' : ''}" 
                            onclick="toggleWishlist(${product.id})">
                        <i class="fas fa-heart"></i>
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

// Add to Cart
function addToCart(productId) {
    const product = productsData.find(p => p.id === productId);
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }
    
    saveCart();
    updateCartCount();
    showNotification('✓ Product added to cart!', 'success');
}

// Toggle Wishlist
function toggleWishlist(productId) {
    const product = productsData.find(p => p.id === productId);
    const index = wishlist.findIndex(item => item.id === productId);
    
    if (index > -1) {
        wishlist.splice(index, 1);
        showNotification('Removed from wishlist', 'info');
    } else {
        wishlist.push(product);
        showNotification('❤️ Added to wishlist!', 'success');
    }
    
    saveWishlist();
    updateWishlistCount();
    displayProducts(filteredProducts);
}

// Check if product is in wishlist
function isInWishlist(productId) {
    return wishlist.some(item => item.id === productId);
}

// Update Cart Count
function updateCartCount() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    document.getElementById('cartCount').textContent = totalItems;
}

// Update Wishlist Count
function updateWishlistCount() {
    document.getElementById('wishlistCount').textContent = wishlist.length;
}

// Display Cart
function displayCart() {
    const cartItems = document.getElementById('cartItems');
    const cartSubtotal = document.getElementById('cartSubtotal');
    const cartTotal = document.getElementById('cartTotal');
    
    if (cart.length === 0) {
        cartItems.innerHTML = '<p class="empty-message"><i class="fas fa-shopping-cart" style="font-size: 3rem; color: #d1d5db;"></i><br>Your cart is empty</p>';
        cartSubtotal.textContent = '₹0';
        cartTotal.textContent = '₹0';
        return;
    }
    
    cartItems.innerHTML = cart.map(item => `
        <div class="cart-item">
            <img src="${item.image}" alt="${item.name}">
            <div class="item-details">
                <p class="item-name">${item.name}</p>
                <p class="item-price">₹${item.price.toLocaleString()}</p>
                <div class="quantity-controls">
                    <button class="quantity-btn" onclick="updateQuantity(${item.id}, -1)">-</button>
                    <span style="padding: 0 1rem; font-weight: 600;">${item.quantity}</span>
                    <button class="quantity-btn" onclick="updateQuantity(${item.id}, 1)">+</button>
                </div>
            </div>
            <button class="remove-btn" onclick="removeFromCart(${item.id})">
                <i class="fas fa-trash"></i>
            </button>
        </div>
    `).join('');
    
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    cartSubtotal.textContent = `₹${subtotal.toLocaleString()}`;
    cartTotal.textContent = `₹${subtotal.toLocaleString()}`;
}

// Display Wishlist
function displayWishlist() {
    const wishlistItems = document.getElementById('wishlistItems');
    
    if (wishlist.length === 0) {
        wishlistItems.innerHTML = '<p class="empty-message"><i class="fas fa-heart" style="font-size: 3rem; color: #d1d5db;"></i><br>Your wishlist is empty</p>';
        return;
    }
    
    wishlistItems.innerHTML = wishlist.map(item => `
        <div class="wishlist-item">
            <img src="${item.image}" alt="${item.name}">
            <div class="item-details">
                <p class="item-name">${item.name}</p>
                <p class="item-price">₹${item.price.toLocaleString()}</p>
            </div>
            <button class="btn-cart" onclick="addToCart(${item.id})" style="flex: 0; padding: 10px 20px;">
                <i class="fas fa-cart-plus"></i>
            </button>
            <button class="remove-btn" onclick="removeFromWishlist(${item.id})">
                <i class="fas fa-trash"></i>
            </button>
        </div>
    `).join('');
}

// Update Quantity
function updateQuantity(productId, change) {
    const item = cart.find(item => item.id === productId);
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            removeFromCart(productId);
        } else {
            saveCart();
            displayCart();
            updateCartCount();
        }
    }
}

// Remove from Cart
function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCart();
    displayCart();
    updateCartCount();
    showNotification('Item removed from cart', 'info');
}

// Remove from Wishlist
function removeFromWishlist(productId) {
    wishlist = wishlist.filter(item => item.id !== productId);
    saveWishlist();
    displayWishlist();
    updateWishlistCount();
    displayProducts(filteredProducts);
}

// Search Functionality - Works from Navbar
function searchProducts(searchTerm) {
    const term = searchTerm.toLowerCase().trim();
    
    if (term === '') {
        filterProducts();
        return;
    }
    
    filteredProducts = productsData.filter(product => {
        return product.name.toLowerCase().includes(term) ||
               product.category.toLowerCase().includes(term) ||
               product.description.toLowerCase().includes(term);
    });
    
    applyAdditionalFilters();
    displayProducts(filteredProducts);
}

// Filter Products
function filterProducts() {
    const category = document.getElementById('categoryFilter').value;
    const searchTerm = document.getElementById('navSearchInput').value.toLowerCase().trim();
    
    // First filter by search
    if (searchTerm) {
        filteredProducts = productsData.filter(product => {
            return product.name.toLowerCase().includes(searchTerm) ||
                   product.category.toLowerCase().includes(searchTerm) ||
                   product.description.toLowerCase().includes(searchTerm);
        });
    } else {
        filteredProducts = [...productsData];
    }
    
    // Then apply category and price filters
    applyAdditionalFilters();
    displayProducts(filteredProducts);
}

// Apply Additional Filters (category, price, sort)
function applyAdditionalFilters() {
    const category = document.getElementById('categoryFilter').value;
    const priceLimit = parseInt(document.getElementById('priceRange').value);
    const sortBy = document.getElementById('sortFilter').value;
    
    // Filter by category and price
    filteredProducts = filteredProducts.filter(product => {
        const categoryMatch = category === 'all' || product.category === category;
        const priceMatch = product.price <= priceLimit;
        return categoryMatch && priceMatch;
    });
    
    // Sort products
    switch(sortBy) {
        case 'price-low':
            filteredProducts.sort((a, b) => a.price - b.price);
            break;
        case 'price-high':
            filteredProducts.sort((a, b) => b.price - a.price);
            break;
        case 'name':
            filteredProducts.sort((a, b) => a.name.localeCompare(b.name));
            break;
    }
}

// Initialize Event Listeners
function initializeEventListeners() {
    // Navbar Search listener
    document.getElementById('navSearchInput').addEventListener('input', (e) => {
        searchProducts(e.target.value);
        // Auto-scroll to products when searching
        if (e.target.value.trim() !== '') {
            document.getElementById('products').scrollIntoView({ behavior: 'smooth' });
        }
    });
    
    // Filter listeners
    document.getElementById('categoryFilter').addEventListener('change', filterProducts);
    document.getElementById('sortFilter').addEventListener('change', filterProducts);
    document.getElementById('priceRange').addEventListener('input', (e) => {
        document.getElementById('priceValue').textContent = e.target.value;
        filterProducts();
    });
    
    // Modal listeners
    document.getElementById('cartBtn').addEventListener('click', () => {
        displayCart();
        document.getElementById('cartModal').style.display = 'block';
    });
    
    document.getElementById('wishlistBtn').addEventListener('click', () => {
        displayWishlist();
        document.getElementById('wishlistModal').style.display = 'block';
    });
    
    document.getElementById('closeCart').addEventListener('click', () => {
        document.getElementById('cartModal').style.display = 'none';
    });
    
    document.getElementById('closeWishlist').addEventListener('click', () => {
        document.getElementById('wishlistModal').style.display = 'none';
    });
    
    // Clear buttons
    document.getElementById('clearCart').addEventListener('click', () => {
        if (confirm('Are you sure you want to clear your cart?')) {
            cart = [];
            saveCart();
            displayCart();
            updateCartCount();
            showNotification('Cart cleared', 'info');
        }
    });
    
    document.getElementById('clearWishlist').addEventListener('click', () => {
        if (confirm('Are you sure you want to clear your wishlist?')) {
            wishlist = [];
            saveWishlist();
            displayWishlist();
            updateWishlistCount();
            displayProducts(filteredProducts);
            showNotification('Wishlist cleared', 'info');
        }
    });
    
    // Checkout button
    document.getElementById('checkoutBtn').addEventListener('click', () => {
        if (cart.length === 0) {
            showNotification('Your cart is empty!', 'error');
        } else {
            showNotification('Proceeding to checkout... (Demo)', 'success');
        }
    });
    
    // Close modals on outside click
    window.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal')) {
            e.target.style.display = 'none';
        }
    });
}

// LocalStorage Functions
function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

function saveWishlist() {
    localStorage.setItem('wishlist', JSON.stringify(wishlist));
}

// Enhanced Notification Function
function showNotification(message, type = 'success') {
    const colors = {
        success: '#10b981',
        error: '#ef4444',
        info: '#6366f1'
    };
    
    const notification = document.createElement('div');
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        background: ${colors[type]};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 10px;
        box-shadow: 0 10px 25px rgba(0,0,0,0.3);
        z-index: 3000;
        font-weight: 600;
        animation: slideInRight 0.3s;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s';
        setTimeout(() => notification.remove(), 300);
    }, 2500);
}

// Add CSS animations for notifications
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);
