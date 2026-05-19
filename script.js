const cartCount = document.querySelector("#cartCount");
const cartItems = document.querySelector("#cartItems");
const subtotalText = document.querySelector("#subtotalText");
const deliveryFeeText = document.querySelector("#deliveryFee");
const discountText = document.querySelector("#discountText");
const cartTotal = document.querySelector("#cartTotal");
const addButtons = document.querySelectorAll(".add-btn");
const filterButtons = document.querySelectorAll(".filter");
const menuGrid = document.querySelector("#menuGrid");
const foodCards = Array.from(document.querySelectorAll(".food-card"));
const searchInput = document.querySelector("#searchInput");
const sortMenu = document.querySelector("#sortMenu");
const promoCode = document.querySelector("#promoCode");
const applyPromo = document.querySelector("#applyPromo");
const promoMessage = document.querySelector("#promoMessage");
const deliveryOption = document.querySelector("#deliveryOption");
const deliveryAddress = document.querySelector("#deliveryAddress");
const placeOrder = document.querySelector("#placeOrder");
const orderMessage = document.querySelector("#orderMessage");
const trackingPanel = document.querySelector("#trackingPanel");
const trackingSteps = document.querySelectorAll(".tracking-steps span");
const chatToggle = document.querySelector("#chatToggle");
const chatWindow = document.querySelector("#chatWindow");
const closeChat = document.querySelector("#closeChat");
const openChatHero = document.querySelector("#openChatHero");
const chatForm = document.querySelector("#chatForm");
const chatInput = document.querySelector("#chatInput");
const chatMessages = document.querySelector("#chatMessages");
const quickReplies = document.querySelectorAll(".quick-replies button");

const cart = [];
let activeFilter = "all";
let discountRate = 0;

function money(value) {
  return `Rs. ${Math.round(value)}`;
}

function getSubtotal() {
  return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

function getDeliveryFee() {
  return deliveryOption.value === "delivery" && cart.length ? 150 : 0;
}

function renderCart() {
  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = getSubtotal();
  const deliveryFee = getDeliveryFee();
  const discount = subtotal * discountRate;
  const total = Math.max(subtotal + deliveryFee - discount, 0);

  cartCount.textContent = itemCount;
  subtotalText.textContent = money(subtotal);
  deliveryFeeText.textContent = money(deliveryFee);
  discountText.textContent = `-${money(discount)}`;
  cartTotal.textContent = money(total);

  if (!cart.length) {
    cartItems.innerHTML = '<p class="empty-cart">Your cart is empty. Add a meal to begin.</p>';
    return;
  }

  cartItems.innerHTML = cart
    .map((item) => `
      <div class="cart-item">
        <div>
          <strong>${item.name}</strong>
          <span>${money(item.price)} each</span>
        </div>
        <div class="quantity-controls">
          <button type="button" data-action="minus" data-name="${item.name}">-</button>
          <span>${item.quantity}</span>
          <button type="button" data-action="plus" data-name="${item.name}">+</button>
          <button type="button" class="remove-btn" data-action="remove" data-name="${item.name}">Remove</button>
        </div>
      </div>
    `)
    .join("");
}

function addToCart(name, price) {
  const existingItem = cart.find((item) => item.name === name);

  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({ name, price, quantity: 1 });
  }

  renderCart();
  orderMessage.textContent = `${name} added to your cart.`;
}

function updateQuantity(name, action) {
  const item = cart.find((cartItem) => cartItem.name === name);

  if (!item) {
    return;
  }

  if (action === "plus") {
    item.quantity += 1;
  }

  if (action === "minus") {
    item.quantity -= 1;
  }

  if (action === "remove" || item.quantity <= 0) {
    const index = cart.findIndex((cartItem) => cartItem.name === name);
    cart.splice(index, 1);
  }

  renderCart();
}

function filterAndSortMenu() {
  const searchTerm = searchInput.value.trim().toLowerCase();
  const sortValue = sortMenu.value;
  const sortedCards = [...foodCards].sort((first, second) => {
    if (sortValue === "low") {
      return Number(first.dataset.price) - Number(second.dataset.price);
    }

    if (sortValue === "high") {
      return Number(second.dataset.price) - Number(first.dataset.price);
    }

    return Number(second.dataset.popular) - Number(first.dataset.popular);
  });

  sortedCards.forEach((card) => {
    const matchesFilter = activeFilter === "all" || card.dataset.category === activeFilter;
    const matchesSearch = card.dataset.name.toLowerCase().includes(searchTerm);
    card.hidden = !(matchesFilter && matchesSearch);
    menuGrid.appendChild(card);
  });
}

function applyStudentPromo() {
  const code = promoCode.value.trim().toUpperCase();

  if (code === "STUDENT15") {
    discountRate = 0.15;
    promoMessage.textContent = "Promo applied: 15% student discount.";
  } else {
    discountRate = 0;
    promoMessage.textContent = "Invalid code. Try STUDENT15.";
  }

  renderCart();
}

function resetTracking() {
  trackingSteps.forEach((step, index) => {
    step.classList.toggle("active", index === 0);
  });
}

function startTrackingPreview() {
  resetTracking();

  setTimeout(() => document.querySelector("#trackPreparing").classList.add("active"), 500);
  setTimeout(() => document.querySelector("#trackReady").classList.add("active"), 1100);
  setTimeout(() => document.querySelector("#trackDelivered").classList.add("active"), 1700);
}

addButtons.forEach((button) => {
  button.addEventListener("click", () => {
    addToCart(button.dataset.name, Number(button.dataset.price));
  });
});

cartItems.addEventListener("click", (event) => {
  const button = event.target.closest("button");

  if (!button) {
    return;
  }

  updateQuantity(button.dataset.name, button.dataset.action);
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    filterButtons.forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    filterAndSortMenu();
  });
});

searchInput.addEventListener("input", filterAndSortMenu);
sortMenu.addEventListener("change", filterAndSortMenu);
deliveryOption.addEventListener("change", renderCart);
applyPromo.addEventListener("click", applyStudentPromo);

placeOrder.addEventListener("click", () => {
  if (!cart.length) {
    orderMessage.textContent = "Please add at least one item before placing an order.";
    return;
  }

  if (deliveryOption.value === "delivery" && !deliveryAddress.value.trim()) {
    orderMessage.textContent = "Please enter a delivery address.";
    return;
  }

  orderMessage.textContent = "Order placed successfully. Tracking preview has started.";
  trackingPanel.scrollIntoView({ behavior: "smooth", block: "start" });
  startTrackingPreview();
});

function openChat() {
  chatWindow.classList.add("open");
  chatInput.focus();
}

function closeChatWindow() {
  chatWindow.classList.remove("open");
}

function addMessage(text, type) {
  const message = document.createElement("div");
  message.className = type === "user" ? "user-message" : "bot-message";
  message.textContent = text;
  chatMessages.appendChild(message);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function getLocalBotReply(question) {
  const text = question.toLowerCase();

  if (text.includes("delivery") || text.includes("time")) {
    return "Delivery usually takes 20 to 30 minutes. Pickup orders are usually ready faster.";
  }

  if (text.includes("payment") || text.includes("pay")) {
    return "This prototype supports cash on delivery, card payment, and online wallet choices.";
  }

  if (text.includes("refund") || text.includes("cancel")) {
    return "Orders can be cancelled before preparation starts. For refunds, support needs the order number and payment method.";
  }

  if (text.includes("promo") || text.includes("discount") || text.includes("code")) {
    return "Use promo code STUDENT15 in checkout to apply a 15% student discount.";
  }

  if (text.includes("menu") || text.includes("food")) {
    return "Use the search bar, category filters, and sort dropdown to find meals, snacks, drinks, or healthy options.";
  }

  if (text.includes("order") || text.includes("track")) {
    return "After placing an order, the tracking preview shows placed, preparing, ready, and delivered status.";
  }

  return "I can help with delivery time, payment, refunds, promo codes, menu items, and order tracking.";
}

async function getBotReply(question) {
  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ question })
    });

    if (!response.ok) {
      throw new Error("Chat request failed");
    }

    const data = await response.json();
    return data.reply;
  } catch (error) {
    return getLocalBotReply(question);
  }
}

chatToggle.addEventListener("click", () => {
  chatWindow.classList.toggle("open");
});

closeChat.addEventListener("click", closeChatWindow);
openChatHero.addEventListener("click", openChat);

quickReplies.forEach((button) => {
  button.addEventListener("click", async () => {
    const label = button.textContent;
    addMessage(label, "user");
    addMessage(await getBotReply(button.dataset.question), "bot");
  });
});

chatForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const question = chatInput.value.trim();

  if (!question) {
    return;
  }

  addMessage(question, "user");
  addMessage(await getBotReply(question), "bot");
  chatInput.value = "";
});

renderCart();
filterAndSortMenu();
