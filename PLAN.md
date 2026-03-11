# User Account Feature - Implementation Plan

## Information Gathered:
- Current website is a single-page e-commerce store (ShopEasy)
- Already has: Product grid, cart, checkout with EmailJS
- Tech stack: HTML, CSS, JavaScript (vanilla)
- Data storage: localStorage (for cart)
- Need to add: User authentication and personalized data storage

## Plan:

### 1. Update index.html
- Add Login modal (email, password fields)
- Add Signup modal (name, email, password, confirm password)
- Add User Account section (hidden by default, shown when logged in)
- Update header to show Login/Account buttons
- Add Order History section in account page

### 2. Update styles.css
- Add styles for Login/Signup modals
- Add styles for user account page
- Add styles for order history table
- Add styles for wishlist

### 3. Update script.js
- Add user registration (save to localStorage)
- Add user login validation
- Add user logout functionality
- Link existing cart to logged-in user
- Save order history per user
- Add wishlist functionality
- Auto-load user data on login

## User Data Storage (localStorage):
```
- users: Array of registered users
- currentUser: Currently logged in user object
- userCarts: Cart data linked to user ID
- userOrders: Order history linked to user ID
- userWishlists: Wishlist linked to user ID
```

## Features:
1. **Signup** - Create account with name, email, password
2. **Login** - Authenticate with email/password
3. **Profile** - View/edit user info
4. **Order History** - View past orders
5. **Personal Cart** - Cart synced to account
6. **Wishlist** - Save products for later
7. **Logout** - Secure sign out

## Dependent Files to be Edited:
- index.html - Add auth modals and account section
- styles.css - Add authentication UI styles
- script.js - Add all authentication logic

## Followup Steps:
1. Test user registration
2. Test user login
3. Test cart persistence with user account
4. Test order history saving
5. Test wishlist functionality

