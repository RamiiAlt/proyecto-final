// Variables de estado
let products = [];
let cart = JSON.parse(localStorage.getItem('freshmarket_cart')) || [];

// Referencias al DOM
const productContainer = document.getElementById('product-container');
const categoryTitle = document.getElementById('category-title');
const filterBtns = document.querySelectorAll('.filter-btn');
const loadingSpinner = document.getElementById('loading-spinner');


const cartButton = document.getElementById('cart-button');
const cartOverlay = document.getElementById('cart-overlay');
const closeCartBtn = document.getElementById('close-cart');
const cartItemsContainer = document.getElementById('cart-items-container');
const cartCounter = document.getElementById('cart-counter');
const cartTotalPrice = document.getElementById('cart-total-price');
const checkoutBtn = document.getElementById('checkout-btn');
const emptyCartBtn = document.getElementById('empty-cart-btn');


document.addEventListener('DOMContentLoaded', () => {
    fetchProducts();
    updateCartIcon();
    renderCart();

    
    filterBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            
            filterBtns.forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            
            const category = e.target.getAttribute('data-category');
            filterProducts(category);
        });
    });

    
    cartButton.addEventListener('click', toggleCart);
    closeCartBtn.addEventListener('click', toggleCart);
    cartOverlay.addEventListener('click', (e) => {
        if(e.target === cartOverlay) toggleCart();
    });

    
    checkoutBtn.addEventListener('click', processCheckout);
    emptyCartBtn.addEventListener('click', emptyCart);
});


async function fetchProducts() {
    try {
        loadingSpinner.style.display = 'block';
        
        await new Promise(resolve => setTimeout(resolve, 600)); 

        const response = await fetch('data.json');
        if (!response.ok) throw new Error("No se pudo cargar la base de datos de productos");
        
        products = await response.json();
        renderProducts(products);

    } catch (error) {
        console.error(error);
        productContainer.innerHTML = `<div style="text-align:center;width:100%;color:red;"><p>Error cargando los productos.</p></div>`;
    } finally {
        loadingSpinner.style.display = 'none';
    }
}


function renderProducts(productsToRender) {
    productContainer.innerHTML = '';
    
    if (productsToRender.length === 0) {
        productContainer.innerHTML = `<p style="grid-column: 1/-1; text-align: center;">No se encontraron productos en esta categoría.</p>`;
        return;
    }

    productsToRender.forEach(prod => {
        const div = document.createElement('div');
        div.classList.add('card');
        div.innerHTML = `
            <span class="card-badge">${prod.category}</span>
            <img src="${prod.image}" alt="${prod.name}" class="card-img" loading="lazy">
            <div class="card-body">
                <h3 class="card-title">${prod.name}</h3>
                <p class="card-price">$${prod.price}</p>
                <button class="add-btn" onclick="addToCart(${prod.id})">
                    <i class="bi bi-cart-plus"></i> Agregar
                </button>
            </div>
        `;
        productContainer.appendChild(div);
    });
}


function filterProducts(category) {
    categoryTitle.textContent = category === 'Todos' ? 'Todos los Productos' : category;
    
    if (category === 'Todos') {
        renderProducts(products);
    } else {
        const filtered = products.filter(p => p.category === category);
        renderProducts(filtered);
    }
}

// LÓGICA DEL CARRITO

function toggleCart() {
    cartOverlay.classList.toggle('show');
}

function addToCart(id) {
    const productToAdd = products.find(p => p.id === id);
    if (!productToAdd) return;

    // Chequear si ya existe en el carrito
    const itemInCart = cart.find(item => item.id === id);

    if (itemInCart) {
        itemInCart.quantity++;
    } else {
        cart.push({
            ...productToAdd,
            quantity: 1
        });
    }

    saveCart();
    updateCartIcon();
    renderCart();

    // Notificación Toastify
    Toastify({
        text: `Agregado: ${productToAdd.name}`,
        duration: 2000,
        gravity: "bottom", 
        position: "right", 
        style: {
            background: "#2ecc71",
            borderRadius: "10px",
            boxShadow: "0 4px 6px rgba(0,0,0,0.1)"
        }
    }).showToast();
}

function renderCart() {
    cartItemsContainer.innerHTML = '';
    
    if (cart.length === 0) {
        cartItemsContainer.innerHTML = `<p style="text-align:center; margin-top: 2rem; color: #6c757d;">Tu carrito está vacío.</p>`;
        cartTotalPrice.textContent = '$0';
        checkoutBtn.disabled = true;
        emptyCartBtn.style.display = 'none';
        return;
    }

    checkoutBtn.disabled = false;
    emptyCartBtn.style.display = 'block';
    
    let total = 0;

    cart.forEach(item => {
        total += item.price * item.quantity;
        
        const div = document.createElement('div');
        div.classList.add('cart-item');
        div.innerHTML = `
            <img src="${item.image}" alt="${item.name}" class="cart-item-img">
            <div class="cart-item-info">
                <div class="cart-item-title">${item.name}</div>
                <div class="cart-item-price">$${item.price}</div>
                <div class="cart-item-actions">
                    <button class="qty-btn" onclick="updateQuantity(${item.id}, -1)">-</button>
                    <span class="qty-input">${item.quantity}</span>
                    <button class="qty-btn" onclick="updateQuantity(${item.id}, 1)">+</button>
                </div>
            </div>
            <button class="remove-btn" onclick="removeFromCart(${item.id})">
                <i class="bi bi-trash"></i>
            </button>
        `;
        cartItemsContainer.appendChild(div);
    });

    cartTotalPrice.textContent = `$${total.toLocaleString('es-AR')}`;
}

function updateQuantity(id, change) {
    const item = cart.find(i => i.id === id);
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            removeFromCart(id);
        } else {
            saveCart();
            updateCartIcon();
            renderCart();
        }
    }
}

function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    saveCart();
    updateCartIcon();
    renderCart();
}

function updateCartIcon() {
    const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);
    cartCounter.textContent = totalItems;
    
    // Animación pequeña
    cartCounter.style.transform = 'scale(1.2)';
    setTimeout(() => {
        cartCounter.style.transform = 'scale(1)';
    }, 200);
}

function saveCart() {
    localStorage.setItem('freshmarket_cart', JSON.stringify(cart));
}

function emptyCart() {
    Swal.fire({
        title: '¿Estás seguro?',
        text: "Se eliminarán todos los productos de tu carrito",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#e74c3c',
        cancelButtonColor: '#6c757d',
        confirmButtonText: 'Sí, vaciar',
        cancelButtonText: 'Cancelar'
    }).then((result) => {
        if (result.isConfirmed) {
            cart = [];
            saveCart();
            updateCartIcon();
            renderCart();
            Toastify({
                text: "Carrito vaciado",
                duration: 2000,
                style: { background: "#e74c3c" }
            }).showToast();
        }
    });
}

// Checkout simulation con Promises y Formulario precargado simulado mediante SweetAlert Multiple Inputs
async function processCheckout() {
    toggleCart(); // Cierra el sidebar
    
    // SweetAlert2 Form Simulator
    const { value: formValues } = await Swal.fire({
        title: 'Detalles de Facturación',
        html:
            '<input id="swal-input1" class="swal2-input" placeholder="Nombre completo" value="Juan Pérez">' +
            '<input id="swal-input2" class="swal2-input" placeholder="Email" type="email" value="juan@ejemplo.com">' +
            '<input id="swal-input3" class="swal2-input" placeholder="Dirección de Envío" value="Av. Siempre Viva 123">',
        focusConfirm: false,
        showCancelButton: true,
        confirmButtonText: 'Ir a Pagar',
        cancelButtonText: 'Cancelar',
        confirmButtonColor: '#2ecc71',
        preConfirm: () => {
            return [
                document.getElementById('swal-input1').value,
                document.getElementById('swal-input2').value,
                document.getElementById('swal-input3').value
            ]
        }
    });

    if (formValues) {
        // Simular procesamiento asíncrono
        Swal.fire({
            title: 'Procesando pago...',
            text: 'Conectando con la pasarela del banco',
            allowOutsideClick: false,
            didOpen: () => {
                Swal.showLoading();
            }
        });

        // Promesa para simular delay
        await new Promise(resolve => setTimeout(resolve, 2500));

        // Completar la compra
        Swal.fire({
            title: '¡Compra exitosa!',
            text: `Gracias ${formValues[0]} por comprar en FreshMarket. Recibirás tu pedido en ${formValues[2]}.`,
            icon: 'success',
            confirmButtonColor: '#2ecc71'
        });

        // Limpiar
        cart = [];
        saveCart();
        updateCartIcon();
        renderCart();
    } else {
        toggleCart(); // Si cancela, volvemos a mostrar el carrito
    }
}
