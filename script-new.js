// EmailJS configuration
const EMAILJS_PUBLIC_KEY = 'Uiaekw1j-R2QINSUK';
const EMAILJS_SERVICE_ID = 'ecom_321';
const EMAILJS_TEMPLATE_ID = 'template_wepmivf';

// Owner notification configuration
const OWNER_EMAIL = 'kumarthakare121@gmail.com';
const OWNER_TEMPLATE_ID = 'template_j2jfpha';

// Delivery charge (in Indian Rupees)
const DELIVERY_CHARGE = 40;

// Cart array
let cart = [];

// User authentication state
let currentUser = null;

// Firebase variables
let firebaseReady = false;
let auth, database;

// Initialize the app
document.addEventListener('DOMContentLoaded', () => {
    // Initialize EmailJS
    if (typeof emailjs !== 'undefined') {
        emailjs.init(EMAILJS_PUBLIC_KEY);
    }
    
    displayProducts();
    loadCartFromStorage();
    updateCartUI();
    
    // Check Firebase readiness
    checkFirebaseReady();
});

// Check if Firebase is loaded
function checkFirebaseReady() {
    if (window.firebaseAuth && window.firebaseDatabase && window.firebaseAuthFunctions) {
        auth = window.firebaseAuth;
        database = window.firebaseDatabase;
        firebaseReady = true;
        console.log('Firebase is ready!');
        
        // Set up auth state listener
        auth.onAuthStateChanged(auth, (user) => {
            if (user) {
                currentUser = { 
                    id: user.uid, 
                    email: user.email,
                    name: user.displayName || user.email.split('@')[0]
                };
                loadUserDataFromFirebase(user.uid);
            } else {
                currentUser = null;
                cart = [];
                updateUserUI();
                updateCartUI();
            }
        });
    } else {
        setTimeout(checkFirebaseReady, 100);
    }
}

// Load user data from Firebase
async function loadUserDataFromFirebase(userId) {
    if (!database) return;
    const { ref, get } = window.firebaseAuthFunctions;
    
    try {
        const cartSnapshot = await get(ref(database, 'carts/' + userId));
        if (cartSnapshot.exists()) {
            cart = cartSnapshot.val();
        } else {
            cart = [];
        }
        updateUserUI();
        updateCartUI();
    } catch (error) {
        console.error('Error loading user data:', error);
    }
}

// Save cart to Firebase
async function saveCartToFirebase(userId) {
    if (!database || !userId) return;
    const { ref, set } = window.firebaseAuthFunctions;
    
    try {
        await set(ref(database, 'carts/' + userId), cart);
    } catch (error) {
        console.error('Error saving cart:', error);
    }
}

// Display products in the grid
function displayProducts() {
    const productGrid = document.getElementById('product-grid');
    productGrid.innerHTML = products.map(product => `
        <div class="product-card">
            <button class="quick-view-btn" onclick="showQuickView(${product.id})" title="Quick View">
                <i class="fas fa-eye"></i>
            </button>
            <img src="${product.image}" alt="${product.name}" class="product-image">
            <div class="product-info">
                <h3>${product.name}</h3>
                <p>${product.description}</p>
                <div class="product-price">₹${product.price.toLocaleString('en-IN')}</div>
                <button class="add-to-cart" onclick="addToCart(${product.id})">
                    Add to Cart
                </button>
            </div>
        </div>
    `).join('');
}

// Add product to cart
function addToCart(productId) {
    // Check if user is logged in
    if (!currentUser) {
        showLoginModal();
        showToast('Please login to add items to cart', 'error');
        return;
    }
    
    const product = products.find(p => p.id === productId);
    const existingItem = cart.find(item => item.id === productId);

    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            ...product,
            quantity: 1
        });
    }

    // Show added feedback
    const buttons = document.querySelectorAll('.add-to-cart');
    buttons.forEach(btn => {
        if (btn.onclick && btn.onclick.toString().includes(productId)) {
            btn.textContent = 'Added!';
            btn.classList.add('added');
            setTimeout(() => {
                btn.textContent = 'Add to Cart';
                btn.classList.remove('added');
            }, 1500);
        }
    });

    saveCartToStorage();
    updateCartUI();
    showToast('Item added to cart!', 'success');
}

// Remove item from cart
function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCartToStorage();
    updateCartUI();
}

// Update item quantity
function updateQuantity(productId, change) {
    const item = cart.find(item => item.id === productId);
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            removeFromCart(productId);
        } else {
            saveCartToStorage();
            updateCartUI();
        }
    }
}

// Toggle cart sidebar
function toggleCart() {
    const sidebar = document.getElementById('cart-sidebar');
    const overlay = document.getElementById('cart-overlay');
    sidebar.classList.toggle('active');
    overlay.classList.toggle('active');
}

// Update cart UI
function updateCartUI() {
    const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    document.getElementById('cart-count').textContent = cartCount;

    const cartItems = document.getElementById('cart-items');
    if (cart.length === 0) {
        cartItems.innerHTML = '<p class="empty-cart">Your cart is empty</p>';
    } else {
        cartItems.innerHTML = cart.map(item => `
            <div class="cart-item">
                <img src="${item.image}" alt="${item.name}" class="cart-item-image">
                <div class="cart-item-details">
                    <h4>${item.name}</h4>
                    <p>₹${item.price.toLocaleString('en-IN')}</p>
                    <div class="cart-item-actions">
                        <button class="quantity-btn" onclick="updateQuantity(${item.id}, -1)">-</button>
                        <span class="quantity">${item.quantity}</span>
                        <button class="quantity-btn" onclick="updateQuantity(${item.id}, 1)">+</button>
                        <span class="remove-item" onclick="removeFromCart(${item.id})">
                            <i class="fas fa-trash"></i>
                        </span>
                    </div>
                </div>
            </div>
        `).join('');
    }

    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const totalWithDelivery = subtotal + DELIVERY_CHARGE;
    document.getElementById('cart-total').textContent = '₹' + totalWithDelivery.toLocaleString('en-IN');
}

// Show checkout modal
function showCheckout() {
    if (cart.length === 0) {
        alert('Your cart is empty!');
        return;
    }

    toggleCart();

    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const totalWithDelivery = subtotal + DELIVERY_CHARGE;

    const orderItems = document.getElementById('order-items');
    orderItems.innerHTML = cart.map(item => `
        <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
            <span>${item.name} x ${item.quantity}</span>
            <span>₹${(item.price * item.quantity).toLocaleString('en-IN')}</span>
        </div>
    `).join('');
    
    orderItems.innerHTML += `
        <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem; border-top: 1px solid #ddd; padding-top: 0.5rem;">
            <span>Delivery Charges</span>
            <span>₹${DELIVERY_CHARGE.toLocaleString('en-IN')}</span>
        </div>
    `;

    document.getElementById('order-total').textContent = '₹' + totalWithDelivery.toLocaleString('en-IN');

    const modal = document.getElementById('checkout-modal');
    modal.classList.add('active');
}

// ==================== Quick View Functions ====================
let quickViewProduct = null;
let quickViewQty = 1;

function showQuickView(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    
    quickViewProduct = product;
    quickViewQty = 1;
    
    document.getElementById('quick-view-img').src = product.image;
    document.getElementById('quick-view-name').textContent = product.name;
    document.getElementById('quick-view-desc').textContent = product.description;
    document.getElementById('quick-view-price').textContent = 'Rs.' + product.price.toLocaleString('en-IN');
    document.getElementById('quick-view-qty').textContent = '1';
    
    // Stock display
    const stockEl = document.getElementById('quick-view-stock');
    const stock = product.stock || 15;
    if (stock > 10) {
        stockEl.textContent = 'In Stock';
        stockEl.className = 'quick-view-stock in-stock';
    } else if (stock > 0) {
        stockEl.textContent = 'Only ' + stock + ' left!';
        stockEl.className = 'quick-view-stock low-stock';
    } else {
        stockEl.textContent = 'Out of Stock';
        stockEl.className = 'quick-view-stock out-of-stock';
    }
    
    // Set up add to cart button
    const addBtn = document.getElementById('quick-view-add-btn');
    addBtn.onclick = function() {
        addToCartWithQty(product.id, quickViewQty);
    };
    
    document.getElementById('quick-view-modal').classList.add('active');
}

function closeQuickView() {
    document.getElementById('quick-view-modal').classList.remove('active');
    quickViewProduct = null;
}

function quickViewQuantity(change) {
    quickViewQty += change;
    if (quickViewQty < 1) quickViewQty = 1;
    document.getElementById('quick-view-qty').textContent = quickViewQty;
}

function addToCartWithQty(productId, qty) {
    if (!currentUser) {
        closeQuickView();
        showLoginModal();
        showToast('Please login to add items to cart', 'error');
        return;
    }
    
    const product = products.find(p => p.id === productId);
    const existingItem = cart.find(item => item.id === productId);

    if (existingItem) {
        existingItem.quantity += qty;
    } else {
        cart.push({
            ...product,
            quantity: qty
        });
    }

    saveCartToStorage();
    updateCartUI();
    closeQuickView();
    showToast('Item added to cart!', 'success');
}

// Close checkout modal
function closeCheckout() {
    const modal = document.getElementById('checkout-modal');
    modal.classList.remove('active');
    document.getElementById('checkout-form').reset();
}

// Submit order
function submitOrder(event) {
    event.preventDefault();

    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const phone = document.getElementById('phone').value;
    const address = document.getElementById('address').value;

    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const totalWithDelivery = subtotal + DELIVERY_CHARGE;

    const orderId = 'ORD-' + Date.now();

    let orderItemsText = '';
    cart.forEach(item => {
        orderItemsText += item.name + ' x ' + item.quantity + ' = ₹' + (item.price * item.quantity).toLocaleString('en-IN') + '\n';
    });

    // Send email using EmailJS
    if (typeof emailjs !== 'undefined') {
        const customerParams = {
            order_id: orderId,
            email: email,
            customer_address: address,
            subtotal: subtotal.toLocaleString('en-IN'),
            delivery_charge: DELIVERY_CHARGE.toLocaleString('en-IN'),
            total: totalWithDelivery.toLocaleString('en-IN'),
            order_items: orderItemsText
        };

        emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, customerParams)
            .then(function(response) {
                console.log('Customer email sent successfully!', response.status, response.text);
                alert('Order placed! Confirmation sent to your email.');
                sendOwnerNotification(name, email, phone, address, orderItemsText, subtotal, totalWithDelivery, orderId);
            }, function(error) {
                console.log('Customer email send failed:', error);
                alert('Order placed! Note: Email delivery may have issues.');
                sendOwnerNotification(name, email, phone, address, orderItemsText, subtotal, totalWithDelivery, orderId);
            });
    } else {
        sendOwnerNotification(name, email, phone, address, orderItemsText, subtotal, totalWithDelivery, orderId);
    }

    console.log('Order submitted:', {
        customer: { name, email, phone, address },
        items: cart,
        subtotal: subtotal,
        delivery: DELIVERY_CHARGE,
        total: totalWithDelivery
    });

    // Save order to user history if logged in
    saveOrderToUserHistory(orderId, cart, totalWithDelivery);

    closeCheckout();
    const successMessage = document.getElementById('success-message');
    successMessage.classList.add('active');

    cart = [];
    saveCartToStorage();
    updateCartUI();
}

// Send notification to store owner
function sendOwnerNotification(customerName, customerEmail, customerPhone, customerAddress, orderItemsText, subtotal, totalWithDelivery, orderId) {
    console.log('Starting owner notification for order:', orderId);
    
    if (typeof emailjs !== 'undefined') {
        const ownerParams = {
            to_name: 'Owner',
            from_name: customerName,
            order_id: orderId,
            customer_name: customerName,
            customer_email: customerEmail,
            customer_phone: customerPhone,
            customer_address: customerAddress,
            order_items: orderItemsText,
            subtotal: subtotal.toLocaleString('en-IN'),
            delivery_charge: DELIVERY_CHARGE.toLocaleString('en-IN'),
            total: totalWithDelivery.toLocaleString('en-IN')
        };

        emailjs.send(EMAILJS_SERVICE_ID, OWNER_TEMPLATE_ID, ownerParams)
            .then(function(response) {
                console.log('Owner notification sent successfully!', response.status, response.text);
            }, function(error) {
                console.log('Owner notification FAILED:', error);
            });
    }
}

// Close success message
function closeSuccess() {
    const successMessage = document.getElementById('success-message');
    successMessage.classList.remove('active');
}

// Save cart to localStorage (fallback) and Firebase
function saveCartToStorage() {
    localStorage.setItem('cart', JSON.stringify(cart));
    
    if (currentUser && firebaseReady) {
        saveCartToFirebase(currentUser.id);
    }
}

// Load cart from localStorage
function loadCartFromStorage() {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
        cart = JSON.parse(savedCart);
    }
}

// ==================== User Authentication Functions with Firebase ====================

// Update user UI based on login state
function updateUserUI() {
    const loginBtn = document.getElementById('login-btn');
    const userDropdown = document.getElementById('user-dropdown');
    const userName = document.getElementById('user-name');

    if (currentUser) {
        loginBtn.style.display = 'none';
        userDropdown.style.display = 'block';
        userName.textContent = currentUser.name.split(' ')[0];
    } else {
        loginBtn.style.display = 'flex';
        userDropdown.style.display = 'none';
    }
}

// Show login modal
function showLoginModal() {
    const modal = document.getElementById('login-modal');
    modal.classList.add('active');
}

// Close login modal
function closeLoginModal() {
    const modal = document.getElementById('login-modal');
    modal.classList.remove('active');
    document.getElementById('login-form').reset();
}

// Show signup modal
function showSignupModal() {
    const modal = document.getElementById('signup-modal');
    modal.classList.add('active');
}

// Close signup modal
function closeSignupModal() {
    const modal = document.getElementById('signup-modal');
    modal.classList.remove('active');
    document.getElementById('signup-form').reset();
}

// Switch to signup from login
function switchToSignup() {
    closeLoginModal();
    showSignupModal();
}

// Switch to login from signup
function switchToLogin() {
    closeSignupModal();
    showLoginModal();
}

// Handle signup with Firebase
async function handleSignup(event) {
    event.preventDefault();
    
    const name = document.getElementById('signup-name').value;
    const email = document.getElementById('signup-email').value;
    const password = document.getElementById('signup-password').value;
    const confirm = document.getElementById('signup-confirm').value;

    if (password !== confirm) {
        alert('Passwords do not match!');
        return;
    }

    if (password.length < 6) {
        alert('Password must be at least 6 characters!');
        return;
    }

    if (!firebaseReady) {
        alert('Please wait, connecting to server...');
        return;
    }

    const { createUserWithEmailAndPassword, ref, set } = window.firebaseAuthFunctions;

    try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        
        await user.updateProfile({ displayName: name });
        await set(ref(database, 'users/' + user.uid), {
            name: name,
            email: email,
            createdAt: new Date().toISOString()
        });
        await set(ref(database, 'carts/' + user.uid), []);
        
        currentUser = { id: user.uid, name: name, email: email };
        closeSignupModal();
        updateUserUI();
        
        alert('Account created successfully! Welcome to ShopEasy!');
    } catch (error) {
        console.error('Signup error:', error);
        alert('Error creating account: ' + error.message);
    }
}

// Handle login with Firebase
async function handleLogin(event) {
    event.preventDefault();
    
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;

    if (!firebaseReady) {
        alert('Please wait, connecting to server...');
        return;
    }

    const { signInWithEmailAndPassword } = window.firebaseAuthFunctions;

    try {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        
        currentUser = { 
            id: user.uid, 
            name: user.displayName || email.split('@')[0],
            email: user.email 
        };
        
        await loadUserDataFromFirebase(user.uid);
        document.getElementById('login-modal').style.display = 'none';
        closeLoginModal();
        updateUserUI();
        
        alert('Welcome back, ' + currentUser.name + '!');
    } catch (error) {
        console.error('Login error:', error);
        alert('Invalid email or password!');
    }
}

// Toggle user dropdown menu
function toggleUserMenu() {
    const dropdown = document.getElementById('dropdown-content');
    dropdown.classList.toggle('show');
}

// Close dropdown when clicking outside
document.addEventListener('click', function(event) {
    const dropdown = document.getElementById('dropdown-content');
    const userBtn = document.querySelector('.user-btn');
    if (dropdown && userBtn && !dropdown.contains(event.target) && !userBtn.contains(event.target)) {
        dropdown.classList.remove('show');
    }
});

// Show account modal
function showAccountPage() {
    if (!currentUser) {
        showLoginModal();
        return;
    }

    document.getElementById('account-name').textContent = currentUser.name;
    document.getElementById('account-email').textContent = currentUser.email;
    document.getElementById('account-date').textContent = new Date().toLocaleDateString();

    const modal = document.getElementById('account-modal');
    modal.classList.add('active');
    
    document.getElementById('dropdown-content').classList.remove('show');
}

// Close account modal
function closeAccountModal() {
    const modal = document.getElementById('account-modal');
    modal.classList.remove('active');
}

// Show order history
async function showOrderHistory() {
    if (!currentUser) {
        showLoginModal();
        return;
    }

    const { ref, get } = window.firebaseAuthFunctions;
    const orderList = document.getElementById('order-history-list');

    try {
        const ordersSnapshot = await get(ref(database, 'orders/' + currentUser.id));
        
        if (!ordersSnapshot.exists() || ordersSnapshot.val() === null) {
            orderList.innerHTML = `
                <div class="no-orders">
                    <i class="fas fa-box-open"></i>
                    <p>No orders yet</p>
                </div>
            `;
        } else {
            const orders = ordersSnapshot.val();
            let ordersHtml = '';
            
            for (const key in orders) {
                const order = orders[key];
                ordersHtml += `
                    <div class="order-history-item">
                        <div class="order-history-header">
                            <span class="order-id">${order.orderId}</span>
                            <span class="order-date">${new Date(order.date).toLocaleDateString()}</span>
                            <span class="order-status ${order.status}">${order.status}</span>
                        </div>
                        <div class="order-history-items">${order.items}</div>
                        <div class="order-history-total">Total: ₹${order.total.toLocaleString('en-IN')}</div>
                    </div>
                `;
            }
            orderList.innerHTML = ordersHtml;
        }
    } catch (error) {
        console.error('Error loading orders:', error);
        orderList.innerHTML = '<p class="no-orders">Error loading orders</p>';
    }

    const modal = document.getElementById('order-history-modal');
    modal.classList.add('active');
    
    document.getElementById('dropdown-content').classList.remove('show');
}

// Close order history modal
function closeOrderHistory() {
    const modal = document.getElementById('order-history-modal');
    modal.classList.remove('active');
}

// Show wishlist
function showWishlist() {
    if (!currentUser) {
        showLoginModal();
        return;
    }

    // For now, show empty wishlist (can be expanded)
    const wishlistGrid = document.getElementById('wishlist-grid');
    wishlistGrid.innerHTML = `
        <div class="no-wishlist">
            <i class="fas fa-heart"></i>
            <p>Your wishlist is empty</p>
        </div>
    `;

    const modal = document.getElementById('wishlist-modal');
    modal.classList.add('active');
    
    document.getElementById('dropdown-content').classList.remove('show');
}

// Close wishlist modal
function closeWishlist() {
    const modal = document.getElementById('wishlist-modal');
    modal.classList.remove('active');
}

// Add to cart from wishlist
function addToCartFromWishlist(productId) {
    addToCart(productId);
    alert('Product added to cart!');
}

// Remove from wishlist
function removeFromWishlist(productId) {
    showWishlist();
}

// Toggle wishlist for a product
function toggleWishlist(productId) {
    if (!currentUser) {
        showLoginModal();
        return;
    }
    alert('Wishlist feature coming soon!');
}

// Save order to user history in Firebase
async function saveOrderToUserHistory(orderId, items, total) {
    if (!currentUser || !database) return;

    const { ref, push } = window.firebaseAuthFunctions;

    let itemsText = '';
    items.forEach(item => {
        itemsText += item.name + ' x ' + item.quantity + ' = ₹' + (item.price * item.quantity).toLocaleString('en-IN') + '\n';
    });

    try {
        await push(ref(database, 'orders/' + currentUser.id), {
            orderId: orderId,
            date: new Date().toISOString(),
            items: itemsText,
            total: total,
            status: 'pending'
        });
    } catch (error) {
        console.error('Error saving order:', error);
    }
}

// Logout
async function logout() {
    if (!firebaseReady) return;

    const { signOut } = window.firebaseAuthFunctions;

    try {
        await signOut(auth);
        
        currentUser = null;
        cart = [];
        
        updateUserUI();
        updateCartUI();
        
        document.getElementById('dropdown-content').classList.remove('show');
        
        alert('You have been logged out successfully!');
    } catch (error) {
        console.error('Logout error:', error);
    }
}

// ==================== Search Function ====================
function searchProducts() {
    const searchInput = document.getElementById('search-input').value.toLowerCase();
    const productGrid = document.getElementById('product-grid');
    const productCards = document.querySelectorAll('.product-card');
    
    productCards.forEach(card => {
        const productName = card.querySelector('h3').textContent.toLowerCase();
        const productDesc = card.querySelector('p').textContent.toLowerCase();
        
        if (productName.includes(searchInput) || productDesc.includes(searchInput)) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });
    
    // Show "no results" message if all hidden
    const visibleCards = document.querySelectorAll('.product-card[style="display: block"], .product-card:not([style*="display: none"])');
    if (searchInput && visibleCards.length === 0) {
        if (!document.getElementById('no-results')) {
            const noResults = document.createElement('div');
            noResults.id = 'no-results';
            noResults.className = 'no-results';
            noResults.innerHTML = '<p>No products found matching your search</p>';
            noResults.style.cssText = 'grid-column: 1/-1; text-align: center; padding: 2rem; color: #666;';
            productGrid.appendChild(noResults);
        }
    } else {
        const noResults = document.getElementById('no-results');
        if (noResults) noResults.remove();
    }
}

// ==================== Toast Notification ====================
function showToast(message, type = 'info') {
    // Remove existing toast if any
    const existingToast = document.querySelector('.toast');
    if (existingToast) existingToast.remove();
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);
    
    // Auto remove after 3 seconds
    setTimeout(() => {
        toast.style.animation = 'slideIn 0.3s ease-out reverse';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// ==================== Require Login Before Checkout ====================
function showCheckout() {
    // Check if user is logged in
    if (!currentUser) {
        showLoginModal();
        showToast('Please login to checkout', 'error');
        return;
    }
    
    if (cart.length === 0) {
        showToast('Your cart is empty!', 'error');
        return;
    }

    toggleCart();

    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const totalWithDelivery = subtotal + DELIVERY_CHARGE;

    const orderItems = document.getElementById('order-items');
    orderItems.innerHTML = cart.map(item => `
        <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
            <span>${item.name} x ${item.quantity}</span>
            <span>₹${(item.price * item.quantity).toLocaleString('en-IN')}</span>
        </div>
    `).join('');
    
    orderItems.innerHTML += `
        <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem; border-top: 1px solid #ddd; padding-top: 0.5rem;">
            <span>Delivery Charges</span>
            <span>₹${DELIVERY_CHARGE.toLocaleString('en-IN')}</span>
        </div>
    `;

    document.getElementById('order-total').textContent = '₹' + totalWithDelivery.toLocaleString('en-IN');

    const modal = document.getElementById('checkout-modal');
    modal.classList.add('active');
}

