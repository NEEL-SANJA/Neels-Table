(function () {
    const CART_KEY = "neelsTableCart";
    const readCart = () => JSON.parse(localStorage.getItem(CART_KEY) || "[]");
    const saveCart = cart => localStorage.setItem(CART_KEY, JSON.stringify(cart));
    const money = value => "₹" + Number(value).toLocaleString("en-IN");

    document.addEventListener("click", function (event) {
        const addButton = event.target.closest(".card.food a.btn, .card.food button");
        if (!addButton || !/add\s+to\s+cart/i.test(addButton.textContent)) return;
        const card = addButton.closest(".card.food");
        if (!card) return;
        event.preventDefault();
        const title = card.querySelector("h3")?.textContent.trim();
        const priceText = card.querySelector(".price")?.textContent || "0";
        const price = Number(priceText.replace(/[^0-9.]/g, ""));
        const image = card.querySelector("img")?.getAttribute("src") || "";
        if (!title || !price) return;
        const cart = readCart();
        const existing = cart.find(item => item.name === title);
        if (existing) existing.quantity += 1;
        else cart.push({ name: title, price, image, quantity: 1 });
        saveCart(cart);
        window.location.href = "cart.html";
    });

    function renderCart() {
        const container = document.getElementById("cartItems");
        if (!container) return;
        const cart = readCart();
        const subtotalEl = document.getElementById("cartSubtotal");
        const deliveryEl = document.getElementById("cartDelivery");
        const totalEl = document.getElementById("cartTotal");
        const checkout = document.getElementById("checkoutButton");
        if (!cart.length) {
            container.innerHTML = '<div class="form"><h2>Your cart is empty</h2><p class="muted">Add your favourite food items from the menu.</p><a class="btn" href="menu.html">Explore Menu</a></div>';
            subtotalEl.textContent = money(0);
            deliveryEl.textContent = money(0);
            totalEl.textContent = money(0);
            if (checkout) { checkout.style.pointerEvents = "none"; checkout.style.opacity = ".5"; }
            return;
        }
        container.innerHTML = cart.map((item, index) => `
            <div class="list-item" data-cart-index="${index}" style="display:flex;align-items:center;gap:15px;flex-wrap:wrap">
                <img src="${escapeAttribute(item.image)}" alt="${escapeAttribute(item.name)}" style="width:90px;height:75px;object-fit:cover;border-radius:10px">
                <div style="flex:1;min-width:120px"><b>${escapeHTML(item.name)}</b><div class="muted">${money(item.price)} each</div>
                <div style="display:flex;align-items:center;gap:10px;margin-top:8px"><button type="button" class="quantity-btn" data-quantity="minus" aria-label="Decrease quantity">−</button><b>${item.quantity}</b><button type="button" class="quantity-btn" data-quantity="plus" aria-label="Increase quantity">+</button><button type="button" data-remove="true" style="margin-left:8px">Remove</button></div></div>
                <span class="price">${money(item.price * item.quantity)}</span>
            </div>`).join("");
        const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
        const delivery = subtotal ? 20 : 0;
        subtotalEl.textContent = money(subtotal);
        deliveryEl.textContent = money(delivery);
        totalEl.textContent = money(subtotal + delivery);
        if (checkout) { checkout.style.pointerEvents = "auto"; checkout.style.opacity = "1"; }
    }

    function escapeHTML(value) { return String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
    function escapeAttribute(value) { return escapeHTML(value); }

    document.addEventListener("click", function (event) {
        const row = event.target.closest("[data-cart-index]");
        if (!row) return;
        const index = Number(row.dataset.cartIndex);
        const cart = readCart();
        if (!cart[index]) return;
        if (event.target.closest('[data-quantity="plus"]')) cart[index].quantity += 1;
        else if (event.target.closest('[data-quantity="minus"]')) cart[index].quantity -= 1;
        else if (event.target.closest("[data-remove]")) cart.splice(index, 1);
        else return;
        if (cart[index] && cart[index].quantity <= 0) cart.splice(index, 1);
        saveCart(cart);
        renderCart();
    });

    document.addEventListener("DOMContentLoaded", function () {
        const pending = sessionStorage.getItem("neelsTablePendingCartItem");
        if (pending && location.pathname.toLowerCase().endsWith("cart.html")) {
            try {
                const item = JSON.parse(pending);
                const cart = readCart();
                const existing = cart.find(product => product.name === item.name);
                if (existing) existing.quantity += 1;
                else cart.push({ ...item, quantity: 1 });
                saveCart(cart);
            } catch (error) { /* Ignore invalid pending cart data. */ }
            sessionStorage.removeItem("neelsTablePendingCartItem");
        }
        renderCart();
    });
    window.NeelsTableCart = { clear: function () { saveCart([]); renderCart(); }, get: readCart };
})();
