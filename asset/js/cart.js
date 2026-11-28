const bookStock = {
    1: 20, 2: 15, 3: 30, 4: 10, 5: 8, 6: 12, 7: 5, 8: 18,
    9: 20, 10: 15, 11: 12, 12: 18, 13: 10, 14: 14, 15: 8, 16: 25,
    17: 20, 18: 12, 19: 15, 20: 9, 21: 18, 22: 11, 23: 7, 24: 13,
    25: 20, 26: 15, 27: 25, 28: 16, 29: 19, 30: 14, 31: 10, 32: 12,
    33: 20, 34: 15, 35: 18, 36: 10, 37: 13, 38: 17, 39: 9, 40: 11,
    41: 20, 42: 15, 43: 12, 44: 8, 45: 14, 46: 7, 47: 10, 48: 9
};

function showToast(message) {
    const toast = document.createElement("div");
    toast.textContent = message;
    toast.className = "position-fixed bottom-0 start-50 translate-middle-x mb-4 px-4 py-2 rounded bg-dark text-white shadow";
    toast.style.zIndex = 2000;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 2000);
}
// ===============================
// CART DATA
// ===============================

let cart = [];

let couponApplied = false;

const cartItems = document.getElementById("cartItems");
const emptyCart = document.getElementById("emptyCart");
const cartBadge = document.getElementById("cartBadge");

// ========================================
// ADD TO CART WITH STOCK CHECK
// ========================================

document.querySelectorAll("[data-add]").forEach(button => {

    button.addEventListener("click", function () {

        const card = this.closest(".card");

        const id = this.dataset.add;

        const name = card.querySelector(".card-title").textContent.trim();

        const price = parseFloat(
            card.querySelector(".text-success").textContent.replace("$", "")
        );

        const image = card.querySelector("img").src;

        // Check stock
        if (bookStock[id] <= 0) {

            alert(name + " is out of stock!");

            this.disabled = true;

            this.innerHTML = "Out of Stock";

            return;
        }

        // Reduce stock by 1
        bookStock[id]--;

        // Update stock display
        updateStockDisplay(id);

        // Check existing cart
        const existingBook = cart.find(book => book.id === id);

        if (existingBook) {

            existingBook.qty++;

        } else {

            cart.push({
                id: id,
                name: name,
                price: price,
                image: image,
                qty: 1
            });

        }

        renderCart();

        showToast(name + " added to cart!");

    });

});

// ========================================
// UPDATE STOCK DISPLAY
// ========================================

function updateStockDisplay(id) {

    const button = document.querySelector(`[data-add="${id}"]`);
    if (!button) return;

    const card = button.closest(".card");
    const stockText = card.querySelector("small.text-muted, small.text-danger");

    if (bookStock[id] <= 0) {

        // Out of stock
        stockText.textContent = "Out of Stock";
        stockText.classList.remove("text-muted");
        stockText.classList.add("text-danger");

        button.disabled = true;
        button.innerHTML = "Out of Stock";
        button.classList.remove("btn-primary");
        button.classList.add("btn-secondary");

    } else {

        // Back in stock
        stockText.textContent = "In stock: " + bookStock[id];
        stockText.classList.remove("text-danger");
        stockText.classList.add("text-muted");

        button.disabled = false;
        button.innerHTML = '<i class="bi bi-cart-plus me-1"></i>Add to cart';
        button.classList.remove("btn-secondary");
        button.classList.add("btn-primary");
    }
}


// ===============================
// DISPLAY CART
// ===============================

function renderCart() {

    cartItems.innerHTML = "";

    if (cart.length === 0) {

        cartItems.innerHTML = `
            <div class="text-center py-5">
                <i class="bi bi-cart3 text-secondary"
                    style="font-size:55px"></i>

                <p class="fs-5 text-secondary mt-3">
                    Your cart is empty
                </p>
            </div>
        `;

    } else {

        cart.forEach(book => {

            cartItems.innerHTML += `

                <div class="d-flex gap-3 border-bottom py-3 align-items-center">

                    <img src="${book.image}"
                        style="width:75px;height:95px;object-fit:contain">

                    <div class="flex-grow-1">

                        <h6 class="fw-bold mb-1">
                            ${book.name}
                        </h6>

                        <p class="text-success fw-bold mb-2">
                            $${book.price.toFixed(2)}
                        </p>

                        <div class="d-flex align-items-center gap-2">

                            <button class="btn btn-sm btn-outline-secondary"
                                onclick="changeQty('${book.id}', -1)">
                                -
                            </button>

                            <span>${book.qty}</span>

                            <button class="btn btn-sm btn-outline-secondary"
                                onclick="changeQty('${book.id}', 1)">
                                +
                            </button>

                        </div>

                    </div>

                    <button class="btn btn-sm text-danger"
                        onclick="removeBook('${book.id}')">

                        <i class="bi bi-trash"></i>

                    </button>

                </div>

            `;

        });

    }

    updateTotal();

}


// ========================================
// CHANGE QUANTITY WITH STOCK CHECK
// ========================================

function changeQty(id, amount) {

    const book = cart.find(item => item.id === id);

    if (!book) return;

    if (amount > 0 && bookStock[id] <= 0) {

        alert(book.name + " is out of stock!");

        return;

    }

    if (amount > 0) {

        bookStock[id]--;

    } else {

        bookStock[id]++;

    }

    book.qty += amount;

    if (book.qty <= 0) {

        cart = cart.filter(item => item.id !== id);

    }

    updateStockDisplay(id);

    renderCart();

}


/// ========================================
// REMOVE BOOK AND RESTORE STOCK
// ========================================

function removeBook(id) {

    const book = cart.find(item => item.id === id);

    if (!book) return;

    // Return quantity to stock
    bookStock[id] += book.qty;

    // Remove from cart
    cart = cart.filter(item => item.id !== id);

    // Update stock display
    updateStockDisplay(id);

    renderCart();

}


// ===============================
// CALCULATE TOTAL
// ===============================

function updateTotal() {

    const subtotal = cart.reduce((sum, book) => {
        return sum + book.price * book.qty;
    }, 0);

    const discount = couponApplied ? subtotal * 0.10 : 0;

    const vat = (subtotal - discount) * 0.10;

    const delivery = parseFloat(
        document.getElementById("deliverySelect").value
    );

    const total = subtotal - discount + vat + delivery;

    // Update price
    document.getElementById("subtotal").textContent =
        "$" + subtotal.toFixed(2);

    document.getElementById("discount").textContent =
        "-$" + discount.toFixed(2);

    document.getElementById("vat").textContent =
        "$" + vat.toFixed(2);

    document.getElementById("deliveryPrice").textContent =
        "$" + (cart.length > 0 ? delivery : 0).toFixed(2);

    document.getElementById("total").textContent =
        "$" + (cart.length > 0 ? total : 0).toFixed(2);

    // USD to KHR (example rate: 4,000 riel)
    document.getElementById("totalRiel").textContent =
        Math.round(cart.length > 0 ? total * 4000 : 0).toLocaleString() + " ៛";

    // Update badge
    const totalQty = cart.reduce((sum, book) => {
        return sum + book.qty;
    }, 0);

    cartBadge.textContent = totalQty;

}


// ===============================
// APPLY COUPON
// ===============================

document.getElementById("applyCoupon").addEventListener("click", function () {

    const code = document.getElementById("couponInput")
        .value.trim().toUpperCase();

    const message = document.getElementById("couponMessage");

    if (code === "SAVE10") {

        couponApplied = true;

        message.textContent = "Coupon applied! 10% discount.";

        message.className = "text-success d-block mb-2";

    } else {

        couponApplied = false;

        message.textContent = "Invalid coupon code!";

        message.className = "text-danger d-block mb-2";

    }

    updateTotal();

});


// ===============================
// CHANGE DELIVERY
// ===============================

document.getElementById("deliverySelect")
    .addEventListener("change", updateTotal);


// ========================================
// CLEAR CART AND RESTORE STOCK
// ========================================

document.getElementById("clearCart").addEventListener("click", function () {

    // Return all books to stock
    cart.forEach(book => {

        bookStock[book.id] += book.qty;

        updateStockDisplay(book.id);

    });

    cart = [];

    couponApplied = false;

    document.getElementById("couponInput").value = "";

    document.getElementById("couponMessage").textContent = "";

    renderCart();

    showToast("Cart cleared!");

});


// ===============================
// CHECKOUT
// ===============================

document.getElementById("checkoutBtn").addEventListener("click", function () {

    if (cart.length === 0) {

        alert("Your cart is empty!");

        return;

    }

    alert("Checkout successful! Thank you for shopping.");

});


// INITIAL DISPLAY
renderCart();

