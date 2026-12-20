// =================================
// 1. PRODUCT DATA
// =================================

const products = [
  {
    id: 1,
    sku: "PROD-001",
    name: "Product A",
    price: 250,
    stock: 10,
    status: "ACTIVE",
  },
  {
    id: 2,
    sku: "PROD-002",
    name: "Product B",
    price: 350,
    stock: 8,
    status: "ACTIVE",
  },
  {
    id: 3,
    sku: "PROD-003",
    name: "Product C",
    price: 150,
    stock: 15,
    status: "ACTIVE",
  },
  {
    id: 4,
    sku: "PROD-004",
    name: "Product D",
    price: 450,
    stock: 5,
    status: "ACTIVE",
  },
];

// =================================
// STOCK LOCAL STORAGE
// =================================

function loadProductStock() {
  const savedStock = localStorage.getItem("osms_product_stock");

  if (!savedStock) return;

  try {
    const stockData = JSON.parse(savedStock);

    products.forEach((product) => {
      const savedQuantity = stockData[product.id];

      if (Number.isInteger(savedQuantity) && savedQuantity >= 0) {
        product.stock = savedQuantity;
      }
    });
  } catch (error) {
    console.error("Could not load product stock:", error);
  }
}

function saveProductStock() {
  const stockData = {};

  products.forEach((product) => {
    stockData[product.id] = product.stock;
  });

  localStorage.setItem("osms_product_stock", JSON.stringify(stockData));
}

// =================================
// PRODUCT LOCAL STORAGE
// =================================

function loadProducts() {
  const savedProducts = localStorage.getItem("osms_products");

  if (!savedProducts) return;

  try {
    const parsedProducts = JSON.parse(savedProducts);

    if (Array.isArray(parsedProducts)) {
      products.splice(0, products.length, ...parsedProducts);
    }
  } catch (error) {
    console.error("Could not load products:", error);
  }
}

function saveProducts() {
  localStorage.setItem("osms_products", JSON.stringify(products));
}

// Load products first, then load stock
loadProducts();
loadProductStock();

// Set default status for existing products
products.forEach((product) => {
  if (!product.status) {
    product.status = "ACTIVE";
  }
});

// Set default values for existing products
products.forEach((product) => {
  if (!product.status) {
    product.status = "ACTIVE";
  }

  // Existing products will track stock by default
  if (product.trackStock === undefined) {
    product.trackStock = true;
  }
});

saveProducts();

saveProducts();

// =================================
// 2. SHOPPING CART
// =================================

let cart = [];

// Load sales history
function loadSalesHistory() {
  const savedSales = localStorage.getItem("osms_sales_history");

  if (!savedSales) return [];

  try {
    return JSON.parse(savedSales).map((order) => ({
      ...order,
      date: new Date(order.date),
    }));
  } catch (error) {
    console.error("Could not load sales history:", error);
    return [];
  }
}

let salesHistory = loadSalesHistory();

// Save sales history
function saveSalesHistory() {
  localStorage.setItem("osms_sales_history", JSON.stringify(salesHistory));
}

// =================================
// 3. RENDER PRODUCTS
// =================================

const productList = document.getElementById("product-list");

function renderProducts() {
  productList.innerHTML = "";

  products.forEach((product) => {
    if (product.status !== "ACTIVE") return;
    const productCard = document.createElement("div");

    productCard.className = "col-12 col-sm-6 col-lg-4";

    productCard.innerHTML = `
      <div class="card h-100 shadow-sm">
        <div class="card-body">
          <h5 class="card-title">${product.name}</h5>

          <p class="text-secondary mb-1">
            SKU: ${product.sku}
          </p>

          <h4 class="text-primary">
            ฿${product.price.toLocaleString("en-US")}
          </h4>

          ${
            product.trackStock === false
              ? `<span class="badge text-bg-info">Made to Order</span>`
              : `<span class="badge text-bg-success">Stock: ${product.stock}</span>`
          }

          <button
            class="btn btn-primary w-100 mt-3"
            onclick="addToCart(${product.id})">
            Add to Cart
          </button>
        </div>
      </div>
    `;

    productList.appendChild(productCard);
  });
}

function loadStockMovements() {
  const savedMovements = localStorage.getItem("osms_stock_movements");

  if (!savedMovements) return [];

  try {
    return JSON.parse(savedMovements).map((movement) => ({
      ...movement,
      date: new Date(movement.date),
    }));
  } catch (error) {
    console.error("Could not load stock movements:", error);
    return [];
  }
}

let stockMovements = loadStockMovements();

function saveStockMovements() {
  localStorage.setItem("osms_stock_movements", JSON.stringify(stockMovements));
}

// =================================
// INVENTORY MANAGEMENT
// =================================

function renderInventory() {
  const productCount = document.getElementById("inventory-product-count");

  const totalStock = document.getElementById("inventory-total-stock");

  const stockList = document.getElementById("inventory-stock-list");

  const stockProduct = document.getElementById("stock-product");

  // Products that track stock only
  const stockProducts = products.filter(
    (product) => product.trackStock !== false,
  );

  // Product count
  productCount.textContent = stockProducts.length;

  // Total stock
  const total = stockProducts.reduce(
    (sum, product) => sum + Number(product.stock || 0),
    0,
  );

  totalStock.textContent = total;
  totalStock.textContent = total;

  // Stock overview
  stockList.innerHTML = "";

  stockProducts.forEach((product) => {
    const row = document.createElement("tr");

    row.innerHTML = `
      <td>${product.name}</td>
      <td>${product.sku}</td>
      <td>${product.stock}</td>
    `;

    stockList.appendChild(row);
  });

  // Product dropdown
  stockProduct.innerHTML = `
    <option value="">Select Product</option>
  `;

  products.forEach((product) => {
    const option = document.createElement("option");

    option.value = product.id;
    option.textContent = product.name;

    stockProduct.appendChild(option);
  });
}

function renderStockMovements() {
  const movementList = document.getElementById("stock-movement-list");

  movementList.innerHTML = "";

  stockMovements.forEach((movement) => {
    const row = document.createElement("tr");

    row.innerHTML = `
      <td>${movement.date.toLocaleString()}</td>
      <td>${movement.productName}</td>
      <td>${movement.type}</td>
      <td>${movement.quantity}</td>
      <td>${movement.reason}</td>
    `;

    movementList.appendChild(row);
  });
}

function addStock() {
  const productId = Number(document.getElementById("stock-product").value);

  const quantity = Number(document.getElementById("stock-quantity").value);

  const reason = document.getElementById("stock-reason").value.trim();

  const product = products.find((item) => item.id === productId);

  // Validate product
  if (!product) {
    alert("Please select a product.");
    return;
  }

  // Prevent adding stock to Made to Order products
  if (product.trackStock === false) {
    alert("This product does not track stock.");
    return;
  }

  // Validate quantity
  if (!Number.isInteger(quantity) || quantity <= 0) {
    alert("Please enter a valid quantity.");
    return;
  }

  // Validate reason
  if (!reason) {
    alert("Please enter a reason.");
    return;
  }

  // Increase stock
  product.stock += quantity;

  // Save stock
  saveProductStock();

  // Record stock movement
  stockMovements.unshift({
    id: "STK-" + Date.now(),
    date: new Date(),
    productId: product.id,
    productName: product.name,
    type: "IN",
    quantity: quantity,
    reason: reason,
  });

  saveStockMovements();

  // Refresh UI
  renderProducts();
  renderInventory();
  renderStockMovements();
  renderDashboard();

  // Clear form
  document.getElementById("stock-quantity").value = "";
  document.getElementById("stock-reason").value = "";

  alert("Stock added successfully!");
}

// =================================
// INVENTORY MANAGEMENT
// =================================

function renderInventory() {
  const productCount = document.getElementById("inventory-product-count");

  const totalStock = document.getElementById("inventory-total-stock");

  const stockList = document.getElementById("inventory-stock-list");

  const stockProduct = document.getElementById("stock-product");

  // Products that track stock only
  const stockProducts = products.filter(
    (product) => product.trackStock !== false,
  );

  // Product count
  productCount.textContent = stockProducts.length;

  // Total stock
  const total = stockProducts.reduce(
    (sum, product) => sum + Number(product.stock || 0),
    0,
  );

  totalStock.textContent = total;

  // Stock overview
  stockList.innerHTML = "";

  stockProducts.forEach((product) => {
    const row = document.createElement("tr");

    row.innerHTML = `
    <td>${product.name}</td>
    <td>${product.sku}</td>
    <td>${product.stock}</td>
  `;

    stockList.appendChild(row);
  });

  // Product dropdown
  stockProduct.innerHTML = `
  <option value="">Select Product</option>
`;

  stockProducts.forEach((product) => {
    const option = document.createElement("option");

    option.value = product.id;
    option.textContent = product.name;

    stockProduct.appendChild(option);
  });
}

// =================================
// 4. ADD TO CART
// =================================

function addToCart(productId) {
  const product = products.find((p) => p.id === productId);

  if (!product || product.status !== "ACTIVE") {
    alert("This product is inactive.");
    return;
  }

  const cartItem = cart.find((item) => item.id === productId);

  const currentQuantity = cartItem ? cartItem.quantity : 0;

  if (product.trackStock !== false && currentQuantity >= product.stock) {
    alert("Not enough stock!");
    return;
  }

  if (cartItem) {
    cartItem.quantity++;
  } else {
    cart.push({
      ...product,
      quantity: 1,
    });
  }

  renderCart();
}

// =================================
// SALES HISTORY
// =================================

function renderSalesHistory() {
  const historyElement = document.getElementById("sales-history");
  const countElement = document.getElementById("sales-count");
  const totalElement = document.getElementById("total-sales");

  historyElement.innerHTML = "";

  countElement.textContent = `${salesHistory.length} Orders`;

  const totalSales = salesHistory.reduce((sum, order) => sum + order.total, 0);

  totalElement.textContent = `฿${totalSales.toLocaleString("en-US", {
    minimumFractionDigits: 2,
  })}`;

  if (salesHistory.length === 0) {
    historyElement.innerHTML = `
      <tr>
        <td colspan="5" class="text-center text-secondary">
          No sales yet.
        </td>
      </tr>
    `;
    return;
  }

  salesHistory.forEach((order) => {
    const row = document.createElement("tr");

    row.innerHTML = `
      <td>${order.id}</td>
      <td>${order.date.toLocaleString("en-GB")}</td>
      <td>${order.method}</td>
      <td>฿${order.total.toLocaleString("en-US")}</td>
      <td>
        <button class="btn btn-sm btn-outline-primary"
          onclick="viewSale('${order.id}')">
          View
        </button>
      </td>
    `;

    historyElement.appendChild(row);
  });
}
// =================================
// DASHBOARD
// =================================

function renderDashboard() {
  const today = new Date();

  // Today's Sales
  const todaySales = salesHistory.reduce((sum, order) => {
    const orderDate = new Date(order.date);

    const isToday =
      orderDate.getFullYear() === today.getFullYear() &&
      orderDate.getMonth() === today.getMonth() &&
      orderDate.getDate() === today.getDate();

    return isToday ? sum + Number(order.total || 0) : sum;
  }, 0);

  document.getElementById("dashboard-today-sales").textContent =
    `฿${todaySales.toLocaleString("en-US", {
      minimumFractionDigits: 2,
    })}`;

  // Total Orders
  document.getElementById("dashboard-total-orders").textContent =
    salesHistory.length;

  // Total Products
  document.getElementById("dashboard-total-products").textContent =
    products.length;

  // Total Stock (stock-tracked products only)
  const stockProducts = products.filter(
    (product) => product.trackStock !== false,
  );

  const totalStock = stockProducts.reduce(
    (sum, product) => sum + Number(product.stock || 0),
    0,
  );

  document.getElementById("dashboard-total-stock").textContent =
    totalStock.toLocaleString("en-US");

  renderSalesChart();
}

// =================================
// SALES CHART
// =================================

let salesChart = null;

function renderSalesChart() {
  const canvas = document.getElementById("sales-chart");

  if (!canvas) return;

  const labels = [];
  const salesData = [];

  for (let i = 6; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);

    const daySales = salesHistory.reduce((sum, order) => {
      const orderDate = new Date(order.date);

      const isSameDay =
        orderDate.getFullYear() === date.getFullYear() &&
        orderDate.getMonth() === date.getMonth() &&
        orderDate.getDate() === date.getDate();

      return isSameDay ? sum + Number(order.total || 0) : sum;
    }, 0);

    labels.push(
      date.toLocaleDateString("en-US", {
        day: "2-digit",
        month: "short",
      }),
    );

    salesData.push(daySales);
  }

  if (salesChart) {
    salesChart.destroy();
  }

  salesChart = new Chart(canvas, {
    type: "bar",
    data: {
      labels: labels,
      datasets: [
        {
          label: "Sales (฿)",
          data: salesData,
          backgroundColor: "#b89b72",
          borderRadius: 6,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: {
          display: true,
        },
      },
      scales: {
        y: {
          beginAtZero: true,
        },
      },
    },
  });
}

function exportSales() {
  if (salesHistory.length === 0) {
    alert("No sales data to export.");
    return;
  }

  const headers = [
    "Order No.",
    "Date",
    "Payment",
    "Product SKU",
    "Product Name",
    "Quantity",
    "Unit Price",
    "Line Total",
    "Order Total",
  ];

  const rows = [];

  salesHistory.forEach((order) => {
    order.items.forEach((item) => {
      rows.push([
        order.id,
        order.date.toLocaleString("en-GB"),
        order.method,
        item.sku || "",
        item.name || "",
        item.quantity,
        item.price,
        item.price * item.quantity,
        order.total,
      ]);
    });
  });

  const csvContent = [headers, ...rows]
    .map((row) =>
      row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(","),
    )
    .join("\r\n");

  const blob = new Blob(["\uFEFF" + csvContent], {
    type: "text/csv;charset=utf-8;",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "KAORI_Sales_History.csv";
  link.click();

  URL.revokeObjectURL(url);

  alert("Sales data exported successfully!");
}

function viewSale(orderId) {
  const order = salesHistory.find((item) => item.id === orderId);

  if (!order) return;

  renderReceipt(order);

  bootstrap.Modal.getOrCreateInstance(
    document.getElementById("receiptModal"),
  ).show();
}

// =================================
// 5. RENDER CART
// =================================

function renderCart() {
  const cartItems = document.getElementById("cart-items");
  const cartTotal = document.getElementById("cart-total");

  cartItems.innerHTML = "";

  if (cart.length === 0) {
    cartItems.innerHTML = '<p class="text-secondary">Your cart is empty.</p>';
  }

  cart.forEach((item) => {
    const itemElement = document.createElement("div");

    itemElement.className =
      "d-flex justify-content-between align-items-center border-bottom py-3";

    itemElement.innerHTML = `
      <div>
        <strong>${item.name}</strong>

        <div class="text-secondary small">
          ฿${item.price} × ${item.quantity}
        </div>
      </div>

      <div class="d-flex align-items-center gap-2">

        <button
          class="btn btn-outline-secondary btn-sm"
          onclick="updateQuantity(${item.id}, -1)">
          −
        </button>

        <span class="fw-bold">${item.quantity}</span>

        <button
          class="btn btn-outline-secondary btn-sm"
          onclick="updateQuantity(${item.id}, 1)">
          +
        </button>

        <button
          class="btn btn-outline-danger btn-sm"
          onclick="removeFromCart(${item.id})">
          Remove
        </button>

      </div>
    `;

    cartItems.appendChild(itemElement);
  });

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  cartTotal.textContent = `฿${total.toLocaleString("en-US", {
    minimumFractionDigits: 2,
  })}`;
}

// =================================
// 6. UPDATE QUANTITY
// =================================

function updateQuantity(productId, change) {
  const cartItem = cart.find((item) => item.id === productId);

  const product = products.find((item) => item.id === productId);

  if (!cartItem || !product) return;

  const newQuantity = cartItem.quantity + change;

  if (product.trackStock !== false && newQuantity > product.stock) {
    alert("Not enough stock!");
    return;
  }

  if (newQuantity <= 0) {
    removeFromCart(productId);
    return;
  }

  cartItem.quantity = newQuantity;

  renderCart();
}

// =================================
// 7. REMOVE FROM CART
// =================================

function removeFromCart(productId) {
  cart = cart.filter((item) => item.id !== productId);

  renderCart();
}

// =================================
// 9. CHECKOUT SYSTEM
// =================================

let checkoutModal;

// Open Checkout
function openCheckout() {
  if (cart.length === 0) {
    alert("Your cart is empty!");
    return;
  }

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  document.getElementById("checkout-total").textContent =
    `฿${total.toLocaleString("en-US", {
      minimumFractionDigits: 2,
    })}`;

  document.getElementById("payment-method").value = "CASH";
  document.getElementById("cash-received").value = "";
  document.getElementById("cash-change").textContent = "฿0.00";
  document.getElementById("transfer-verified").checked = false;

  handlePaymentMethod();

  checkoutModal = bootstrap.Modal.getOrCreateInstance(
    document.getElementById("checkoutModal"),
  );

  checkoutModal.show();
}

// Switch Payment Method
function handlePaymentMethod() {
  const method = document.getElementById("payment-method").value;

  document
    .getElementById("cash-section")
    .classList.toggle("d-none", method !== "CASH");

  document
    .getElementById("transfer-section")
    .classList.toggle("d-none", method !== "TRANSFER");
}

// Calculate Change
function calculateChange() {
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const received = Number(document.getElementById("cash-received").value);

  const change = received - total;

  document.getElementById("cash-change").textContent = `฿${Math.max(
    0,
    change,
  ).toLocaleString("en-US", {
    minimumFractionDigits: 2,
  })}`;
}

// Confirm Checkout

function confirmCheckout() {
  if (cart.length === 0) {
    alert("Your cart is empty!");
    return;
  }

  const method = document.getElementById("payment-method").value;

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  let received = total;

  if (method === "CASH") {
    received = Number(document.getElementById("cash-received").value);

    if (!Number.isFinite(received) || received < total) {
      alert("Cash received is insufficient!");
      return;
    }
  }

  if (method === "TRANSFER") {
    const verified = document.getElementById("transfer-verified").checked;

    if (!verified) {
      alert("Please verify the transfer first!");
      return;
    }
  }

  // Check stock again before completing sale
  for (const item of cart) {
    const product = products.find((p) => p.id === item.id);

    if (!product) {
      alert("Product not found!");
      return;
    }

    if (product.trackStock !== false && item.quantity > product.stock) {
      alert("Insufficient stock!");
      return;
    }
  }

  // Create order information
  const order = {
    id: "POS-" + Date.now(),
    date: new Date(),
    method: method,
    total: total,
    received: received,
    change: received - total,
    items: cart.map((item) => ({ ...item })),
  };

  // Deduct stock and record stock movement
  order.items.forEach((item) => {
    const product = products.find((p) => p.id === item.id);

    // Skip stock deduction for Made to Order products
    if (product.trackStock === false) return;

    product.stock -= item.quantity;

    stockMovements.unshift({
      id: "STK-" + Date.now() + "-" + product.id,
      date: new Date(),
      productId: product.id,
      productName: product.name,
      type: "OUT",
      quantity: item.quantity,
      reason: "POS Sale " + order.id,
    });
  });

  // Save stock and movements
  saveProductStock();
  saveStockMovements();

  // Save order to Sales History
  salesHistory.unshift(order);
  saveSalesHistory();

  // Refresh all related sections
  renderSalesHistory();
  renderProducts();
  renderInventory();
  renderDashboard();
  renderStockMovements();

  // Prepare receipt
  renderReceipt(order);

  // Clear cart
  cart = [];
  renderCart();

  // Close Checkout and open Receipt
  const checkoutElement = document.getElementById("checkoutModal");
  const receiptElement = document.getElementById("receiptModal");

  checkoutElement.addEventListener(
    "hidden.bs.modal",
    function () {
      bootstrap.Modal.getOrCreateInstance(receiptElement).show();
    },
    { once: true },
  );

  checkoutModal.hide();
}

// =================================
// RECEIPT SYSTEM
// =================================

function renderReceipt(order) {
  document.getElementById("receipt-order").textContent = order.id;

  document.getElementById("receipt-date").textContent =
    order.date.toLocaleString("en-GB");

  document.getElementById("receipt-payment").textContent =
    order.method === "CASH" ? "Cash" : "Bank Transfer";

  const receiptItems = document.getElementById("receipt-items");

  receiptItems.innerHTML = "";

  order.items.forEach((item) => {
    const row = document.createElement("div");

    row.className = "d-flex justify-content-between mb-2";

    row.innerHTML = `
      <div>
        ${item.name}
        <div class="text-secondary small">
          ${item.quantity} × ฿${item.price}
        </div>
      </div>

      <strong>
        ฿${(item.price * item.quantity).toLocaleString("en-US")}
      </strong>
    `;

    receiptItems.appendChild(row);
  });

  document.getElementById("receipt-total").textContent =
    `฿${order.total.toLocaleString("en-US", {
      minimumFractionDigits: 2,
    })}`;
}

// New Sale

function newSale() {
  // Clear cart
  cart = [];

  // Reset payment fields
  document.getElementById("payment-method").value = "CASH";
  document.getElementById("cash-received").value = "";
  document.getElementById("cash-change").textContent = "฿0.00";
  document.getElementById("transfer-verified").checked = false;

  // Reset payment method display
  handlePaymentMethod();

  // Refresh POS
  renderProducts();
  renderCart();

  // Close receipt
  const receiptElement = document.getElementById("receiptModal");
  const modal = bootstrap.Modal.getOrCreateInstance(receiptElement);
  modal.hide();
}

// Print Receipt
function printReceipt() {
  const receiptContent = document.getElementById("receipt-content").innerHTML;

  const printWindow = window.open("", "_blank");

  if (!printWindow) {
    alert("Please allow pop-ups to print the receipt.");
    return;
  }

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>KAORI STORE Receipt</title>
      <style>
        body {
          font-family: Arial, sans-serif;
          padding: 20px;
          max-width: 400px;
          margin: auto;
        }

        .text-center { text-align: center; }
        .text-secondary { color: #777; }
        .text-success { color: green; }
        .d-flex {
          display: flex;
          justify-content: space-between;
        }
        .mb-2 { margin-bottom: 10px; }
        hr { border: 0; border-top: 1px dashed #ccc; }
      </style>
    </head>
    <body>
      ${receiptContent}
      <script>
        window.onload = function() {
          window.print();
        };
      <\/script>
    </body>
    </html>
  `);

  printWindow.document.close();
}

renderProducts();
renderCart();
renderSalesHistory();
renderInventory();
renderStockMovements();
renderProductManagement();
renderDashboard();

// =================================
// SIDEBAR NAVIGATION
// =================================

const sidebarLinks = document.querySelectorAll(".sidebar-link");
const pages = document.querySelectorAll(".pos-page");

sidebarLinks.forEach((link) => {
  link.addEventListener("click", function (event) {
    event.preventDefault();

    const pageName = this.dataset.page;

    if (!pageName) return;

    const selectedPage = document.getElementById(`page-${pageName}`);

    if (!selectedPage) {
      console.warn("Page not found:", pageName);
      return;
    }

    pages.forEach((page) => {
      page.classList.add("d-none");
    });

    selectedPage.classList.remove("d-none");

    sidebarLinks.forEach((item) => {
      item.classList.remove("active");
    });

    this.classList.add("active");
  });
});

// =================================
// PRODUCT MANAGEMENT
// =================================

// =================================
// ADD PRODUCT
// =================================

let editingProductId = null;

function openProductModal() {
  // Clear previous values
  document.getElementById("product-sku").value = "";
  document.getElementById("product-name").value = "";
  document.getElementById("product-price").value = "";
  document.getElementById("product-stock").value = "";

  // Reset Track Stock
  document.getElementById("product-track-stock").value = "true";
  handleTrackStockChange();

  // Reset editing mode
  editingProductId = null;

  // Reset modal title
  document.getElementById("product-modal-title").textContent = "Add Product";

  // Open modal
  const modal = bootstrap.Modal.getOrCreateInstance(
    document.getElementById("productModal"),
  );

  modal.show();
}

function editProduct(productId) {
  const product = products.find((item) => item.id === productId);

  if (!product) return;

  editingProductId = productId;

  document.getElementById("product-sku").value = product.sku;
  document.getElementById("product-name").value = product.name;
  document.getElementById("product-price").value = product.price;
  document.getElementById("product-stock").value = product.stock;

  // Load Track Stock setting
  document.getElementById("product-track-stock").value =
    product.trackStock === false ? "false" : "true";

  handleTrackStockChange();

  document.getElementById("product-modal-title").textContent = "Edit Product";

  const modal = bootstrap.Modal.getOrCreateInstance(
    document.getElementById("productModal"),
  );

  modal.show();
}

function saveProduct() {
  const sku = document.getElementById("product-sku").value.trim();
  const name = document.getElementById("product-name").value.trim();
  const price = Number(document.getElementById("product-price").value);

  const trackStock =
    document.getElementById("product-track-stock").value === "true";

  const stockInput = document.getElementById("product-stock");
  const stock = trackStock ? Number(stockInput.value) : 0;

  if (!sku || !name) {
    alert("Please enter SKU and Product Name.");
    return;
  }

  if (
    document.getElementById("product-price").value.trim() === "" ||
    !Number.isFinite(price) ||
    price < 0
  ) {
    alert("Please enter a valid price.");
    return;
  }

  if (
    trackStock &&
    (stockInput.value.trim() === "" || !Number.isInteger(stock) || stock < 0)
  ) {
    alert("Please enter a valid stock quantity.");
    return;
  }

  const duplicateSKU = products.some(
    (product) =>
      product.sku.toLowerCase() === sku.toLowerCase() &&
      product.id !== editingProductId,
  );

  if (duplicateSKU) {
    alert("This SKU already exists.");
    return;
  }

  // EDIT EXISTING PRODUCT
  if (editingProductId !== null) {
    const product = products.find((item) => item.id === editingProductId);

    if (!product) return;

    const oldStock = product.stock;
    const oldTrackStock = product.trackStock !== false;

    product.sku = sku;
    product.name = name;
    product.price = price;
    product.trackStock = trackStock;
    product.stock = stock;

    // Record stock adjustment only when stock tracking is enabled
    if (trackStock) {
      const stockDifference = oldTrackStock ? stock - oldStock : stock;

      if (stockDifference !== 0) {
        stockMovements.unshift({
          id: "STK-" + Date.now(),
          date: new Date(),
          productId: product.id,
          productName: name,
          type: "IN",
          quantity: stockDifference,
          reason: "Product Edit",
        });
      }
    }

    editingProductId = null;
  } else {
    // ADD NEW PRODUCT
    const newId =
      products.length > 0
        ? Math.max(...products.map((product) => product.id)) + 1
        : 1;

    products.push({
      id: newId,
      sku,
      name,
      price,
      stock,
      trackStock,
      status: "ACTIVE",
    });

    if (trackStock && stock > 0) {
      stockMovements.unshift({
        id: "STK-" + Date.now(),
        date: new Date(),
        productId: newId,
        productName: name,
        type: "IN",
        quantity: stock,
        reason: "Initial Stock",
      });
    }
  }

  saveProducts();
  saveProductStock();
  saveStockMovements();

  renderProducts();
  renderProductManagement();
  renderInventory();
  renderStockMovements();
  renderDashboard();

  bootstrap.Modal.getOrCreateInstance(
    document.getElementById("productModal"),
  ).hide();

  document.getElementById("product-modal-title").textContent = "Add Product";

  alert("Product saved successfully!");
}

function renderProductManagement() {
  const container = document.getElementById("product-management-list");

  if (!container) return;

  container.innerHTML = products
    .map((product) => {
      return `
        <tr>
          <td>${product.sku}</td>
          <td>${product.name}</td>
          <td>฿${Number(product.price).toFixed(2)}</td>
          <td>${
            product.trackStock === false ? "Made to Order" : product.stock
          }</td>
          <td>
          <span class="badge ${
            product.status === "ACTIVE"
              ? "text-bg-success"
              : "text-bg-secondary"
          }">
          ${product.status}
          </span>
          </td>
          <td>
            <button class="btn btn-sm btn-outline-secondary" onclick="editProduct(${product.id})"> Edit </button>
            <button class="btn btn-sm btn-outline-danger" onclick="deleteProduct(${product.id})"> Delete </button>
            <button class="btn btn-sm btn-outline-warning" onclick="toggleProductStatus(${product.id})"> ${product.status === "ACTIVE" ? "Deactivate" : "Activate"} </button>
          </td>
        </tr>
      `;
    })
    .join("");
}

function deleteProduct(productId) {
  const product = products.find((item) => item.id === productId);

  if (!product) return;

  // Prevent deleting products with sales history
  const hasSales = salesHistory.some((order) =>
    order.items.some((item) => item.id === productId),
  );

  if (hasSales) {
    alert("Cannot delete a product with sales history.");
    return;
  }

  // Confirm deletion
  const confirmed = confirm(`Are you sure you want to delete ${product.name}?`);

  if (!confirmed) return;

  // Remove product
  const productIndex = products.findIndex((item) => item.id === productId);

  products.splice(productIndex, 1);

  // Save updated data
  saveProducts();
  saveProductStock();

  // Refresh UI
  // Refresh UI
  renderProducts();
  renderProductManagement();
  renderInventory();
  renderStockMovements();
  renderDashboard();

  alert("Product deleted successfully!");
}

function toggleProductStatus(productId) {
  const product = products.find((item) => item.id === productId);

  if (!product) return;

  const newStatus = product.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";

  const action = newStatus === "ACTIVE" ? "activate" : "deactivate";

  const confirmed = confirm(
    `Are you sure you want to ${action} ${product.name}?`,
  );

  if (!confirmed) return;

  product.status = newStatus;

  saveProducts();

  renderProducts();
  renderProductManagement();
  renderInventory();

  alert(`Product ${action}d successfully!`);
}

// =================================
// TRACK STOCK CONTROL
// =================================

function handleTrackStockChange() {
  const trackStock = document.getElementById("product-track-stock").value;
  const stockInput = document.getElementById("product-stock");

  if (trackStock === "false") {
    stockInput.value = 0;
    stockInput.disabled = true;
  } else {
    stockInput.disabled = false;
  }
}
