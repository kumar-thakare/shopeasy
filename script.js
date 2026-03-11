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

// Initialize the app
document.addEventListener('DOMContentLoaded', () => {
    // Initialize EmailJS
    if (typeof emailjs !== 'undefined') {
        emailjs.init(EMAILJS_PUBLIC_KEY);
    }
    displayProducts();
    loadCartFromStorage();
    loadUserFromStorage();
    updateCartUI();
    updateUserUI();
});

// Display products in the grid
function displayProducts() {
    const productGrid = document.getElementById('product-grid');
    productGrid.innerHTML = products.map(product => `
        <div class="product-card">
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
        if (btn.onclick.toString().includes(productId)) {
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
    // Update cart count
    const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    document.getElementById('cart-count').textContent = cartCount;

    // Update cart items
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

    // Calculate totals
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const totalWithDelivery = subtotal + DELIVERY_CHARGE;
    
    // Show total with delivery charge (formatted in INR)
    document.getElementById('cart-total').textContent = '₹' + totalWithDelivery.toLocaleString('en-IN');
}

// Show checkout modal
function showCheckout() {
    if (cart.length === 0) {
        alert('Your cart is empty!');
        return;
    }

    toggleCart();

    // Calculate totals
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const totalWithDelivery = subtotal + DELIVERY_CHARGE;

    // Update order summary with items
    const orderItems = document.getElementById('order-items');
    orderItems.innerHTML = cart.map(item => `
        <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
            <span>${item.name} x ${item.quantity}</span>
            <span>₹${(item.price * item.quantity).toLocaleString('en-IN')}</span>
        </div>
    `).join('');
    
    // Add delivery charge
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

// Close checkout modal
function closeCheckout() {
    const modal = document.getElementById('checkout-modal');
    modal.classList.remove('active');
    document.getElementById('checkout-form').reset();
}

// Submit order
function submitOrder(event) {
    event.preventDefault();

    // Get form data
    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const phone = document.getElementById('phone').value;
    const address = document.getElementById('address').value;

    // Calculate totals
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const totalWithDelivery = subtotal + DELIVERY_CHARGE;

    // Generate order ID
    const orderId = 'ORD-' + Date.now();

    // Build order items text for customer template
    let orderItemsText = '';
    cart.forEach(item => {
        orderItemsText += `${item.name} x ${item.quantity} = ₹${(item.price * item.quantity).toLocaleString('en-IN')}\n`;
    });

    // Send email using EmailJS
    if (typeof emailjs !== 'undefined') {
        // Customer template parameters - Using simple flat variables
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
                // Pass orderItemsText directly to owner notification (not cart)
                sendOwnerNotification(name, email, phone, address, orderItemsText, subtotal, totalWithDelivery, orderId);
            }, function(error) {
                console.log('Customer email send failed:', error);
                alert('Order placed! Note: Email delivery may have issues. Please check your EmailJS dashboard for errors.');
                // Pass orderItemsText directly to owner notification (not cart)
                sendOwnerNotification(name, email, phone, address, orderItemsText, subtotal, totalWithDelivery, orderId);
            });
    } else {
        sendOwnerNotification(name, email, phone, address, orderItemsText, subtotal, totalWithDelivery, orderId);
    }

    // Log order details to console
    console.log('Order submitted:', {
        customer: { name, email, phone, address },
        items: cart,
        subtotal: subtotal,
        delivery: DELIVERY_CHARGE,
        total: totalWithDelivery
    });

    // Save order to user history if logged in
    saveOrderToUserHistory(orderId, cart, totalWithDelivery);

    // Show success message
    closeCheckout();
    const successMessage = document.getElementById('success-message');
    successMessage.classList.add('active');

    // Clear cart
    cart = [];
    saveCartToStorage();
    updateCartUI();
}

// Send notification to store owner
// Note: orderItemsText is now passed directly (not cart array)
function sendOwnerNotification(customerName, customerEmail, customerPhone, customerAddress, orderItemsText, subtotal, totalWithDelivery, orderId) {
    console.log('Starting owner notification for order:', orderId);
    
    if (typeof emailjs !== 'undefined') {
        // Owner template parameters - include common EmailJS template variables
        const ownerParams = {
            to_name: 'Owner',
            from_name: customerName,
            order_id: orderId,
            customer_name: customerName,
            customer_email: customerEmail,
            customer_phone: customerPhone,
            customer_address: customerAddress,
            order_items: orderItemsText,  // Now passed directly, not empty!
            subtotal: subtotal.toLocaleString('en-IN'),
            delivery_charge: DELIVERY_CHARGE.toLocaleString('en-IN'),
            total: totalWithDelivery.toLocaleString('en-IN')
        };

        console.log('Sending owner notification with params:', JSON.stringify(ownerParams, null, 2));
        console.log('Template ID:', OWNER_TEMPLATE_ID, 'Service ID:', EMAILJS_SERVICE_ID);

        // Send immediately (no timeout needed now)
        emailjs.send(EMAILJS_SERVICE_ID, OWNER_TEMPLATE_ID, ownerParams)
            .then(function(response) {
                console.log('Owner notification sent successfully!', response.status, response.text);
            }, function(error) {
                console.log('Owner notification FAILED:', error);
                console.log('Error status:', error.status);
                console.log('Error text:', error.text);
            });
    } else {
        console.log('EmailJS not loaded - owner notification skipped');
    }
}

// Close success message
function closeSuccess() {
    const successMessage = document.getElementById('success-message');
    successMessage.classList.remove('active');
}

// Save cart to localStorage
function saveCartToStorage() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

// Load cart from localStorage
function loadCartFromStorage() {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
        cart = JSON.parse(savedCart);
    }
}

// ==================== User Authentication Functions ====================

// Get users from localStorage
function getUsers() {
    const users = localStorage.getItem('users');
    return users ? JSON.parse(users) : [];
}

// Save users to localStorage
function saveUsers(users) {
    localStorage.setItem('users', JSON.stringify(users));
}

// Load current user from localStorage
function loadUserFromStorage() {
    const user = localStorage.getItem('currentUser');
    if (user) {
        currentUser = JSON.parse(user);
        // Load user's cart
        if (currentUser) {
            const userCart = localStorage.getItem('userCart_' + currentUser.id);
            if (userCart) {
                cart = JSON.parse(userCart);
            }
        }
    }
}

// Save current user to localStorage
function saveUserToStorage() {
    if (currentUser) {
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
    } else {
        localStorage.removeItem('currentUser');
    }
}

// Update user UI based on login state
function updateUserUI() {
    const loginBtn = document.getElementById('login-btn');
    const userDropdown = document.getElementById('user-dropdown');
    const userName = document.getElementById('user-name');

    if (currentUser) {
        loginBtn.style.display = 'none';
        userDropdown.style.display = 'block';
        userName.textContent = currentUser.name.split(' ')[0]; // First name only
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

// Handle signup
function handleSignup(event) {
    event.preventDefault();
    
    const name = document.getElementById('signup-name').value;
    const email = document.getElementById('signup-email').value;
    const password = document.getElementById('signup-password').value;
    const confirm = document.getElementById('signup-confirm').value;

    // Validation
    if (password !== confirm) {
        alert('Passwords do not match!');
        return;
    }

    if (password.length < 6) {
        alert('Password must be at least 6 characters!');
        return;
    }

    // Check if user already exists
    const users = getUsers();
    const existingUser = users.find(u => u.email === email);
    
    if (existingUser) {
        alert('An account with this email already exists!');
        return;
    }

    // Create new user
    const newUser = {
        id: 'user_' + Date.now(),
        name: name,
        email: email,
        password: password,
        createdAt: new Date().toISOString()
    };

    // Save user
    users.push(newUser);
    saveUsers(users);

    // Auto login
    currentUser = { id: newUser.id, name: newUser.name, email: newUser.email };
    saveUserToStorage();
    
    // Initialize empty cart and wishlist for new user
    localStorage.setItem('userCart_' + newUser.id, JSON.stringify([]));
    localStorage.setItem('userWishlist_' + newUser.id, JSON.stringify([]));
    localStorage.setItem('userOrders_' + newUser.id, JSON.stringify([]));

    // Close modal and update UI
    closeSignupModal();
    updateUserUI();
    
    alert('Account created successfully! Welcome to ShopEasy!');
}

// Handle login
function handleLogin(event) {
    event.preventDefault();
    
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;

    // Find user
    const users = getUsers();
    const user = users.find(u => u.email === email && u.password === password);

    if (!user) {
        alert('Invalid email or password!');
        return;
    }

    // Save current user
    currentUser = { id: user.id, name: user.name, email: user.email };
    saveUserToStorage();

    // Load user's cart
    const userCart = localStorage.getItem('userCart_' + user.id);
    if (userCart) {
        cart = JSON.parse(userCart);
    } else {
        cart = [];
    }
    saveCartToStorage();
    updateCartUI();

    // Close modal and update UI
    closeLoginModal();
    updateUserUI();
    
    alert('Welcome back, ' + user.name.split(' ')[0] + '!');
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

    const users = getUsers();
    const user = users.find(u => u.id === currentUser.id);
    
    if (user) {
        document.getElementById('account-name').textContent = user.name;
        document.getElementById('account-email').textContent = user.email;
        document.getElementById('account-date').textContent = new Date(user.createdAt).toLocaleDateString();
    }

    const modal = document.getElementById('account-modal');
    modal.classList.add('active');
    
    // Close dropdown
    document.getElementById('dropdown-content').classList.remove('show');
}

// Close account modal
function closeAccountModal() {
    const modal = document.getElementById('account-modal');
    modal.classList.remove('active');
}

// Show order history
function showOrderHistory() {
    if (!currentUser) {
        showLoginModal();
        return;
    }

    const orders = JSON.parse(localStorage.getItem('userOrders_' + currentUser.id) || '[]');
    const orderList = document.getElementById('order-history-list');

    if (orders.length === 0) {
        orderList.innerHTML = `
            <div class="no-orders">
                <i class="fas fa-box-open"></i>
                <p>No orders yet</p>
            </div>
        `;
    } else {
        orderList.innerHTML = orders.map(order => `
            <div class="order-history-item">
                <div class="order-history-header">
                    <span class="order-id">${order.orderId}</span>
                    <span class="order-date">${new Date(order.date).toLocaleDateString()}</span>
                    <span class="order-status ${order.status}">${order.status}</span>
                </div>
                <div class="order-history-items">${order.items}</div>
                <div class="order-history-total">Total: ₹${order.total.toLocaleString('en-IN')}</div>
            </div>
        `).join('');
    }

    const modal = document.getElementById('order-history-modal');
    modal.classList.add('active');
    
    // Close dropdown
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

    const wishlist = JSON.parse(localStorage.getItem('userWishlist_' + currentUser.id) || '[]');
    const wishlistGrid = document.getElementById('wishlist-grid');

    if (wishlist.length === 0) {
        wishlistGrid.innerHTML = `
            <div class="no-wishlist">
                <i class="fas fa-heart"></i>
                <p>Your wishlist is empty</p>
            </div>
        `;
    } else {
        wishlistGrid.innerHTML = wishlist.map(productId => {
            const product = products.find(p => p.id === productId);
            if (!product) return '';
            return `
                <div class="wishlist-item">
                    <img src="${product.image}" alt="${product.name}">
                    <div class="wishlist-item-details">
                        <h4>${product.name}</h4>
                        <p>₹${product.price.toLocaleString('en-IN')}</p>
                        <div class="wishlist-item-actions">
                            <button class="move-to-cart" onclick="addToCartFromWishlist(${product.id})">Add to Cart</button>
                            <button class="remove-wishlist" onclick="removeFromWishlist(${product.id})">Remove</button>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }

    const modal = document.getElementById('wishlist-modal');
    modal.classList.add('active');
    
    // Close dropdown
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
    removeFromWishlist(productId);
    alert('Product added to cart!');
}

// Remove from wishlist
function removeFromWishlist(productId) {
    if (!currentUser) return;
    
    let wishlist = JSON.parse(localStorage.getItem('userWishlist_' + currentUser.id) || '[]');
    wishlist = wishlist.filter(id => id !== productId);
    localStorage.setItem('userWishlist_' + currentUser.id, JSON.stringify(wishlist));
    
    // Refresh wishlist display
    showWishlist();
}

// Toggle wishlist for a product
function toggleWishlist(productId) {
    if (!currentUser) {
        showLoginModal();
        return;
    }

    let wishlist = JSON.parse(localStorage.getItem('userWishlist_' + currentUser.id) || '[]');
    
    if (wishlist.includes(productId)) {
        wishlist = wishlist.filter(id => id !== productId);
    } else {
        wishlist.push(productId);
    }
    
    localStorage.setItem('userWishlist_' + currentUser.id, JSON.stringify(wishlist));
}

// Save order to user history
function saveOrderToUserHistory(orderId, items, total) {
    if (!currentUser) return;

    let orders = JSON.parse(localStorage.getItem('userOrders_' + currentUser.id) || '[]');
    
    // Build items string
    let itemsText = '';
    items.forEach(item => {
        itemsText += `${item.name} x ${item.quantity} = ₹${(item.price * item.quantity).toLocaleString('en-IN')}\n`;
    });

    orders.unshift({
        orderId: orderId,
        date: new Date().toISOString(),
        items: itemsText,
        total: total,
        status: 'pending'
    });

    localStorage.setItem('userOrders_' + currentUser.id, JSON.stringify(orders));
}

// Logout
function logout() {
    // Save current cart to user storage before logging out
    if (currentUser) {
        localStorage.setItem('userCart_' + currentUser.id, JSON.stringify(cart));
    }

    currentUser = null;
    cart = [];
    localStorage.removeItem('currentUser');
    localStorage.setItem('cart', JSON.stringify([]));
    
    updateUserUI();
    updateCartUI();
    
    // Close dropdown
    document.getElementById('dropdown-content').classList.remove('show');
    
    alert('You have been logged out successfully!');
}

