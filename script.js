// =========================================================================
// 1. Core State & Seed Product Catalogs
// =========================================================================
const PRODUCTS = [
    { id: 101, name: "Premium Fountain Pen", price: 350.00, category: "School Supplies" },
    { id: 102, name: "A4 Hardbound Notebook", price: 120.00, category: "School Supplies" },
    { id: 103, name: "Wireless Ergonomic Mouse", price: 899.00, category: "Electronics" },
    { id: 104, name: "Mechanical Gaming Keyboard", price: 2450.00, category: "Electronics" },
    { id: 105, name: "Stainless Insulated Tumbler", price: 650.00, category: "Lifestyle" },
    { id: 106, name: "Minimalist Canvas Backpack", price: 1150.00, category: "Lifestyle" }
];

// Reactive Global Cart State Array Container
let cart = [];

// Instantiate Global Bootstrap Modal Component Handler reference natively
let receiptModalInstance = null;

// =========================================================================
// 2. Lifecycle Initialization Routing
// =========================================================================
document.addEventListener("DOMContentLoaded", () => {
    // Instantiate the modal reference
    receiptModalInstance = new bootstrap.Modal(document.getElementById('receiptModal'));
    
    renderProductGrid();
    renderCartView();
    setupEventListeners();
});

// =========================================================================
// 3. UI Component Render Pipeline Engines
// =========================================================================

// Generate Product cards layout inside inventory grid 
function renderProductGrid() {
    const productGrid = document.getElementById("productList");
    productGrid.innerHTML = PRODUCTS.map(product => `
        <div class="col">
            <div class="card product-card shadow-sm border-light-subtle">
                <div class="card-body d-flex flex-column justify-content-between">
                    <div>
                        <span class="badge bg-secondary-subtle text-secondary-emphasis mb-2 rounded-pill px-2.5 small">${product.category}</span>
                        <h6 class="card-title text-dark fw-bold mb-1">${product.name}</h6>
                        <p class="text-primary font-monospace fw-semibold mb-3">₱${product.price.toFixed(2)}</p>
                    </div>
                    <button class="btn btn-outline-primary btn-sm w-100 fw-medium mt-auto align-self-end" onclick="addToCart(${product.id})">
                        <i class="bi bi-plus-lg me-1"></i>Add To Cart
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

// Generate active item line arrays to DOM table body rows mapped with computational mutations
function renderCartView() {
    const tableBody = document.getElementById("cartTableBody");
    
    if (cart.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="4" class="text-center text-muted py-4 small">
                    <i class="bi bi-cart-x d-block fs-3 mb-2 text-secondary"></i>
                    Your shopping cart is completely empty.
                </td>
            </tr>
        `;
        renderTotalsBreakdown(0, 0, 0, 0, 0);
        return;
    }

    tableBody.innerHTML = cart.map(item => {
        const itemTotal = item.price * item.qty;
        return `
            <tr>
                <td class="ps-3">
                    <div class="fw-bold text-dark small text-truncate" style="max-width: 140px;">${item.name}</div>
                    <small class="text-muted text-uppercase" style="font-size: 0.7rem;">ID: ${item.id}</small>
                </div>
                </td>
                <td class="font-monospace small">₱${item.price.toFixed(2)}</td>
                <td>
                    <div class="d-flex align-items-center gap-1">
                        <button class="btn btn-xs btn-light border p-0 d-flex justify-content-center align-items-center rounded-circle" style="width:22px; height:22px;" onclick="adjustQuantity(${item.id}, -1)">-</button>
                        <span class="font-monospace fw-bold text-center small" style="min-width: 20px;">${item.qty}</span>
                        <button class="btn btn-xs btn-light border p-0 d-flex justify-content-center align-items-center rounded-circle" style="width:22px; height:22px;" onclick="adjustQuantity(${item.id}, 1)">+</button>
                    </div>
                </td>
                <td class="text-end font-monospace fw-bold pe-3 small">
                    <div class="d-flex align-items-center justify-content-end gap-2">
                        ₱${itemTotal.toFixed(2)}
                        <i class="bi bi-x-circle text-danger cursor-pointer" style="font-size: 0.9rem;" onclick="removeCartItem(${item.id})" title="Remove Item"></i>
                    </div>
                </td>
            </tr>
        `;
    }).join('');

    computeFinancialCalculations();
}

// Update the financial values on the screen
function renderTotalsBreakdown(subtotal, discount, tax, shipping, grandTotal) {
    const summaryContainer = document.getElementById("summaryList");
    summaryContainer.innerHTML = `
        <li class="list-group-item d-flex justify-content-between align-items-center px-0 bg-transparent small">
            <span class="text-muted">Subtotal:</span>
            <span class="font-monospace fw-medium">₱${subtotal.toFixed(2)}</span>
        </li>
        <li class="list-group-item d-flex justify-content-between align-items-center px-0 bg-transparent small text-success fw-medium">
            <span>Discount (Option 1):</span>
            <span class="font-monospace">-₱${discount.toFixed(2)}</span>
        </li>
        <li class="list-group-item d-flex justify-content-between align-items-center px-0 bg-transparent small">
            <span class="text-muted">VAT Tax (12%):</span>
            <span class="font-monospace fw-medium">₱${tax.toFixed(2)}</span>
        </li>
        <li class="list-group-item d-flex justify-content-between align-items-center px-0 bg-transparent small mb-2">
            <span class="text-muted">Shipping Fee:</span>
            <span class="font-monospace fw-medium">${shipping === 0 ? '<span class="badge bg-success-subtle text-success">FREE</span>' : '₱' + shipping.toFixed(2)}</span>
        </li>
        <li class="list-group-item d-flex justify-content-between align-items-center px-0 bg-transparent pt-3 border-top border-dark-subtle">
            <strong class="text-dark">Grand Total:</strong>
            <strong class="font-monospace text-primary fs-5">₱${grandTotal.toFixed(2)}</strong>
        </li>
    `;
}

// =========================================================================
// 4. Cart Processing Logic Engine
// =========================================================================

function addToCart(productId) {
    const productMatch = PRODUCTS.find(p => p.id === productId);
    if (!productMatch) return;

    const existingCartItem = cart.find(item => item.id === productId);

    if (existingCartItem) {
        existingCartItem.qty += 1;
    } else {
        cart.push({
            id: productMatch.id,
            name: productMatch.name,
            price: productMatch.price,
            category: productMatch.category,
            qty: 1
        });
    }
    renderCartView();
}

function adjustQuantity(productId, step) {
    const cartItem = cart.find(item => item.id === productId);
    if (!cartItem) return;

    cartItem.qty += step;
    if (cartItem.qty <= 0) {
        removeCartItem(productId);
    } else {
        renderCartView();
    }
}

function removeCartItem(productId) {
    cart = cart.filter(item => item.id !== productId);
    renderCartView();
}

function resetCartState() {
    cart = [];
    document.getElementById("checkoutForm").reset();
    document.getElementById("checkoutForm").classList.remove('was-validated');
    toggleAddressRequirement(); // Synchronize the shipping UI state mapping layout 
    renderCartView();
}

// =========================================================================
// 5. Transaction & Financial Ledger Calculations Engine
// =========================================================================
function computeFinancialCalculations() {
    // 1. Calculate the subtotal
    const subtotal = cart.reduce((accumulator, item) => accumulator + (item.price * item.qty), 0);
    
    // 2. Apply chosen discount rule (Option 1: 10% discount if Subtotal >= ₱1000)
    let discount = 0;
    if (subtotal >= 1000) {
        discount = subtotal * 0.10;
    }

    // 3. Compute net amount and apply 12% VAT tax
    const taxableBaseAmount = subtotal - discount;
    const tax = taxableBaseAmount * 0.12;

    // 4. Evaluate shipping cost
    let shipping = 80.00;
    if (subtotal >= 500) {
        shipping = 0.00; // Free shipping
    }

    // 5. Compute final grand total
    const grandTotal = taxableBaseAmount + tax + shipping;

    renderTotalsBreakdown(subtotal, discount, tax, shipping, grandTotal);
    
    // Return the calculated data object safely for the receipt processing script block 
    return { subtotal, discount, tax, shipping, grandTotal };
}

// =========================================================================
// 6. Validation Layer & Receipt Generation
// =========================================================================
function setupEventListeners() {
    // Clear Cart button event listener
    document.getElementById("btnClearCart").addEventListener("click", resetCartState);

    // Dynamic address field monitoring listener mapping
    document.getElementById("deliveryOption").addEventListener("change", toggleAddressRequirement);

    // Checkout form intercept processing listener mapping
    const checkoutForm = document.getElementById("checkoutForm");
    checkoutForm.addEventListener("submit", (event) => {
        event.preventDefault();
        event.stopPropagation();

        const isFormValid = checkoutForm.checkValidity();
        
        // Cart guard check validation constraint implementation
        if (cart.length === 0) {
            alert("Transactional Error: Cannot execute checkout while your cart list state is empty.");
            checkoutForm.classList.remove('was-validated');
            return;
        }

        if (!isFormValid) {
            checkoutForm.classList.add('was-validated');
        } else {
            generateReceiptModal();
        }
    });

    // Native browser window system printing access engine anchor execution
    document.getElementById("btnPrintReceipt").addEventListener("click", () => {
        window.print();
    });

    // Reset workflow state once receipt layout is dismissed by user actions
    document.getElementById("btnCloseReceipt").addEventListener("click", resetCartState);
}

function toggleAddressRequirement() {
    const deliveryOption = document.getElementById("deliveryOption").value;
    const addressFieldGroup = document.getElementById("addressFieldGroup");
    const addressInput = document.getElementById("address");

    if (deliveryOption === "Delivery") {
        addressFieldGroup.style.display = "block";
        addressInput.setAttribute("required", "required");
    } else {
        addressFieldGroup.style.display = "none";
        addressInput.removeAttribute("required");
        addressInput.value = ""; 
    }
}

function generateReceiptModal() {
    // Retrieve financial validation math properties natively from state calculation loops
    const metrics = computeFinancialCalculations();

    // 1. Generate timestamp variables matching active user runtime coordinates
    const curDate = new Date();
    const formattedDateTime = curDate.toLocaleDateString('en-US', { 
        year: 'numeric', month: 'short', day: '2-digit' 
    }) + " | " + curDate.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

    // 2. Mock systematic pseudo unique incremental receipt index value
    const uniqueRandomIdSeed = Math.floor(100000 + Math.random() * 900000);
    const invoiceOrderNoString = `ORD-${curDate.getFullYear()}-${uniqueRandomIdSeed}`;

    // 3. Extract verified user configuration elements directly from verified DOM selectors
    const fullNameValue = document.getElementById("fullName").value;
    const emailValue = document.getElementById("email").value;
    const deliveryMethodValue = document.getElementById("deliveryOption").value;
    const paymentMethodValue = document.getElementById("paymentMethod").value;
    const addressValue = document.getElementById("address").value;

    // 4. Inject safe dynamic content text into receipt nodes
    document.getElementById("receiptOrderId").innerText = invoiceOrderNoString;
    document.getElementById("receiptDateTime").innerText = formattedDateTime;
    document.getElementById("receiptCustomerName").innerText = fullNameValue;
    document.getElementById("receiptCustomerEmail").innerText = emailValue;
    document.getElementById("receiptFulfillment").innerText = `Fulfillment: ${deliveryMethodValue}`;
    document.getElementById("receiptPayment").innerText = `Payment: ${paymentMethodValue}`;

    const receiptAddressRow = document.getElementById("receiptAddressRow");
    if (deliveryMethodValue === "Delivery") {
        document.getElementById("receiptCustomerAddress").innerText = addressValue;
        receiptAddressRow.classList.remove("d-none");
    } else {
        receiptAddressRow.classList.add("d-none");
    }

    // 5. Inject lines of purchased items row by row
    const receiptItemsBody = document.getElementById("receiptItemsBody");
    receiptItemsBody.innerHTML = cart.map(item => `
        <tr>
            <td>
                <span class="fw-bold d-block text-dark">${item.name}</span>
                <span class="text-muted" style="font-size:0.75rem;">₱${item.price.toFixed(2)} each</span>
            </td>
            <td class="text-center font-monospace">${item.qty}</td>
            <td class="text-end font-monospace fw-semibold">₱${(item.price * item.qty).toFixed(2)}</td>
        </tr>
    `).join('');

    // 6. Bind financial ledger properties 
    document.getElementById("receiptSubtotal").innerText = `₱${metrics.subtotal.toFixed(2)}`;
    document.getElementById("receiptDiscount").innerText = `-₱${metrics.discount.toFixed(2)}`;
    document.getElementById("receiptTax").innerText = `₱${metrics.tax.toFixed(2)}`;
    document.getElementById("receiptShipping").innerText = metrics.shipping === 0 ? "₱0.00 (FREE)" : `₱${metrics.shipping.toFixed(2)}`;
    document.getElementById("receiptGrandTotal").innerText = `₱${metrics.grandTotal.toFixed(2)}`;

    // 7. Open the Bootstrap Modal 
    receiptModalInstance.show();
}