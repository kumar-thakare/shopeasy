// Product Quick View - Click anywhere on product card

// Initialize quick view when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    console.log('Quick view script loaded');
    
    // Wait for products to render
    setTimeout(initQuickView, 800);
    
    // Also try on window load
    window.addEventListener('load', initQuickView);
});

function initQuickView() {
    const grid = document.getElementById('product-grid');
    if (!grid) {
        console.log('Product grid not found');
        return;
    }
    
    const cards = grid.querySelectorAll('.product-card');
    console.log('Found ' + cards.length + ' product cards');
    
    cards.forEach((card, index) => {
        // Make entire card clickable
        card.style.cursor = 'pointer';
        
        // Remove old click handler if exists
        card.onclick = null;
        
        // Add click handler
        card.addEventListener('click', function(e) {
            // Don't trigger if clicking on Add to Cart button
            if (e.target.classList.contains('add-to-cart') || 
                e.target.closest('.add-to-cart')) {
                return;
            }
            
            const productId = index + 1;
            console.log('Opening quick view for product:', productId);
            openQuickView(productId);
        });
    });
}

// Open quick view modal
function openQuickView(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) {
        console.log('Product not found:', productId);
        return;
    }
    
    const content = document.getElementById('quick-view-content');
    content.innerHTML = `
        <div class="quick-view-image">
            <img src="${product.image}" alt="${product.name}">
            <div class="quick-view-badges">
                <span class="badge new">New</span>
                <span class="badge in-stock">✓ In Stock</span>
            </div>
        <div class="quick-view-details">
            <h2>${product.name}</h2>
            <div class="quick-view-rating">
                <span class="stars">★★★★☆</span>
                <span class="rating-count">(125 reviews)</span>
            </div>
            <div class="quick-view-price">
                <span class="current-price">₹${product.price.toLocaleString('en-IN')}</span>
                <span class="original-price">₹${(product.price * 1.3).toFixed(0)}</span>
                <span class="discount">30% OFF</span>
            </div>
            <p class="quick-view-description">${product.description}</p>
            <div class="quick-view-features">
                <h4>Key Features:</h4>
                <ul>
                    <li>✓ 1 Year Warranty</li>
                    <li>✓ Free Shipping</li>
                    <li>✓ 7-Day Returns</li>
                    <li>✓ Original Product</li>
                </ul>
            </div>
            <div class="quick-view-quantity">
                <label>Quantity:</label>
                <div class="quantity-selector">
                    <button type="button" onclick="changeQty(-1)">-</button>
                    <input type="number" id="qv-qty" value="1" min="1" max="10">
                    <button type="button" onclick="changeQty(1)">+</button>
                </div>
            <div class="quick-view-actions">
                <button class="btn add-to-cart-btn" onclick="quickAddToCart(${product.id})">
                    <i class="fas fa-shopping-cart"></i> Add to Cart
                </button>
            </div>
            <div class="quick-view-delivery">
                <div class="delivery-option">
                    <i class="fas fa-truck"></i>
                    <div>
                        <strong>Free Delivery</strong>
                        <span>Delivery by Tomorrow</span>
                    </div>
            </div>
    `;
    
    const modal = document.getElementById('quick-view-modal');
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
    console.log('Quick view opened');
}

// Change quantity
function changeQty(delta) {
    const input = document.getElementById('qv-qty');
    let val = parseInt(input.value) + delta;
    if (val < 1) val = 1;
    if (val > 10) val = 10;
    input.value = val;
}

// Add to cart from quick view
function quickAddToCart(productId) {
    const qty = parseInt(document.getElementById('qv-qty').value) || 1;
    for (let i = 0; i < qty; i++) {
        addToCart(productId);
    }
    closeQuickViewModal();
    alert('Added to cart!');
}

// Close modal
function closeQuickViewModal() {
    const modal = document.getElementById('quick-view-modal');
    if (modal) {
        modal.classList.remove('active');
    }
    document.body.style.overflow = '';
}

// Also handle clicking outside modal to close
document.addEventListener('click', function(e) {
    const modal = document.getElementById('quick-view-modal');
    if (modal && modal.classList.contains('active')) {
        if (e.target === modal) {
            closeQuickViewModal();
        }
    }
});
