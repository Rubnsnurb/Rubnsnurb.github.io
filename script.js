document.addEventListener('DOMContentLoaded', () => {
    // --- Navigation / Menus ---
    const menuToggleBtn = document.getElementById('menu-toggle');
    const dropdownMenu = document.getElementById('dropdown-menu');
    const dropdownItems = document.querySelectorAll('.dropdown-item');
    const leftLogos = document.querySelectorAll('.logo-text-img');
    const rightLogos = document.querySelectorAll('.logo-tribal-img');

    if (menuToggleBtn && dropdownMenu) {
        menuToggleBtn.addEventListener('click', () => {
            dropdownMenu.classList.toggle('active');
        });
    }

    dropdownItems.forEach(item => {
        item.addEventListener('click', () => {
            dropdownMenu.classList.remove('active');
        });
    });
    
    leftLogos.forEach(logo => {
        logo.addEventListener('click', (e) => {
            const aTag = logo.closest('a');
            if (!aTag) {
                window.location.href = 'index.html';
            }
        });
    });

    rightLogos.forEach(logo => {
        logo.addEventListener('click', (e) => {
            e.preventDefault(); 
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    });

    // --- Floating Cart Logic ---
    let cart = JSON.parse(localStorage.getItem('mantis_cart')) || [];
    
    const cartIconBtn = document.getElementById('floating-cart-icon');
    const cartSidebar = document.getElementById('cart-sidebar');
    const closeCartBtn = document.getElementById('close-cart');
    const cartBadge = document.getElementById('cart-badge');
    const cartItemsContainer = document.getElementById('cart-items-container');
    const cartTotalPriceEl = document.getElementById('cart-total-price');
    const addToCartBtns = document.querySelectorAll('.add-to-cart-btn');

    // Nav bar cart links
    const navCartLinks = Array.from(document.querySelectorAll('.nav-item')).filter(el => el.textContent.includes('CARRITO'));

    navCartLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            window.location.href = 'carrito.html';
        });
    });

    // Nav bar ACCESO links
    const navAccesoLinks = Array.from(document.querySelectorAll('.nav-item')).filter(el => el.textContent.includes('ACCESO'));
    navAccesoLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            window.location.href = 'acceso.html';
        });
    });

    // Open cart sidebar
    cartIconBtn.addEventListener('click', () => {
        cartSidebar.classList.add('open');
    });

    // Close cart
    closeCartBtn.addEventListener('click', () => {
        cartSidebar.classList.remove('open');
    });

    // Close menus on outside click
    document.addEventListener('click', (e) => {
        if (dropdownMenu && menuToggleBtn) {
            if (!dropdownMenu.contains(e.target) && e.target !== menuToggleBtn) {
                dropdownMenu.classList.remove('active');
            }
        }
        if (cartSidebar && cartIconBtn) {
            const isClickInsideSidebar = cartSidebar.contains(e.target);
            const isClickOnIcon = cartIconBtn.contains(e.target);
            const isClickOnAddBtn = e.target.closest('.add-to-cart-btn') || e.target.closest('.add-to-cart-detail') || e.target.closest('.qty-btn') || e.target.closest('.remove-btn');
            
            if (!isClickInsideSidebar && !isClickOnIcon && !isClickOnAddBtn) {
                cartSidebar.classList.remove('open');
            }
        }
    });

    // Add item to cart
    addToCartBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            const id = btn.getAttribute('data-id');
            const name = btn.getAttribute('data-name');
            const price = parseFloat(btn.getAttribute('data-price'));
            const img = btn.getAttribute('data-img');

            const existingItem = cart.find(item => item.id === id);
            
            if (existingItem) {
                existingItem.qty += 1;
            } else {
                cart.push({ id, name, price, img, qty: 1 });
            }
            
            updateCartUI();
            cartSidebar.classList.add('open'); // Auto open on add
        });
    });

    // Update cart DOM
    function updateCartUI() {
        cartItemsContainer.innerHTML = '';
        const fullCartItemsContainer = document.getElementById('full-cart-items-container');
        if (fullCartItemsContainer) {
            fullCartItemsContainer.innerHTML = '';
        }
        
        let totalItems = 0;
        let totalPrice = 0;

        cart.forEach((item, index) => {
            totalItems += item.qty;
            totalPrice += item.price * item.qty;

            // Format price with comma
            const formattedPrice = item.price.toFixed(2).replace('.', ',');
            
            // Build HTML
            const itemHTML = `
                <img src="${item.img}" alt="${item.name}" class="cart-item-img">
                <div class="cart-item-details">
                    <div class="cart-item-name">${item.name}</div>
                    <div class="cart-item-controls">
                        <button class="qty-btn minus" data-index="${index}">-</button>
                        <span class="qty">${item.qty}</span>
                        <button class="qty-btn plus" data-index="${index}">+</button>
                    </div>
                    <button class="remove-btn" data-index="${index}">X ELIMINAR</button>
                </div>
                <div class="cart-item-price">${formattedPrice} €</div>
            `;

            // Sidebar Item
            const sidebarItemEl = document.createElement('div');
            sidebarItemEl.classList.add('cart-item');
            sidebarItemEl.innerHTML = itemHTML;
            cartItemsContainer.appendChild(sidebarItemEl);

            // Full Page Item
            if (fullCartItemsContainer) {
                const fullItemEl = document.createElement('div');
                fullItemEl.classList.add('cart-item'); // Reusing same class for styling
                fullItemEl.innerHTML = itemHTML;
                fullCartItemsContainer.appendChild(fullItemEl);
            }
        });

        // Update total price text
        cartTotalPriceEl.textContent = totalPrice.toFixed(2).replace('.', ',') + ' €';
        
        // Update badges
        cartBadge.textContent = totalItems;
        navCartLinks.forEach(link => {
            link.textContent = `CARRITO (${totalItems})`;
        });
        
        // Save to localStorage
        localStorage.setItem('mantis_cart', JSON.stringify(cart));

        attachCartItemEvents();
    }
    
    // Initial call to render cart from localStorage on page load
    updateCartUI();

    // Sync cart across pages via BFCache/back-forward navigation and other tabs
    window.addEventListener('pageshow', (event) => {
        if (event.persisted) {
            cart = JSON.parse(localStorage.getItem('mantis_cart')) || [];
            updateCartUI();
        }
    });

    window.addEventListener('storage', (e) => {
        if (e.key === 'mantis_cart') {
            cart = JSON.parse(e.newValue) || [];
            updateCartUI();
        }
    });

    // --- Product Detail Page Logic ---
    
    // Size Selection
    const sizeBtns = document.querySelectorAll('.size-btn');
    sizeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            sizeBtns.forEach(b => b.classList.remove('selected'));
            btn.classList.add('selected');
        });
    });

    // Color Selection
    const colorBtns = document.querySelectorAll('.color-btn');
    const carouselSlides = document.querySelectorAll('.carousel-slide');
    
    // Arrays for image sources
    const imagesOrange = ['assets/Prueba ficha.jpg', 'assets/Prueba ficha 2.jpg', 'assets/Prueba ficha 3.jpg'];
    const imagesWhite = ['assets/White_1.png', 'assets/White_2.png', 'assets/White_3.png'];
    
    colorBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            colorBtns.forEach(b => b.classList.remove('selected', 'active'));
            btn.classList.add('selected', 'active');
            
            const color = btn.getAttribute('data-color');
            const detailAddBtn = document.querySelector('.add-to-cart-detail');
            
            if (color === 'white' && carouselSlides.length >= 3) {
                carouselSlides[0].src = imagesWhite[0];
                carouselSlides[1].src = imagesWhite[1];
                carouselSlides[2].src = imagesWhite[2];
                if (detailAddBtn) {
                    detailAddBtn.setAttribute('data-img', imagesWhite[0]);
                    detailAddBtn.setAttribute('data-name', 'CAMISETA NYMPH BLANCA');
                }
            } else if (color === 'orange' && carouselSlides.length >= 3) {
                carouselSlides[0].src = imagesOrange[0];
                carouselSlides[1].src = imagesOrange[1];
                carouselSlides[2].src = imagesOrange[2];
                if (detailAddBtn) {
                    detailAddBtn.setAttribute('data-img', imagesOrange[0]);
                    detailAddBtn.setAttribute('data-name', 'CAMISETA NYMPH');
                }
            }
        });
    });

    // Read URL params to select color
    const urlParams = new URLSearchParams(window.location.search);
    const targetColor = urlParams.get('color');
    if (targetColor) {
        const btnToSelect = document.querySelector(`.color-btn[data-color="${targetColor}"]`);
        if (btnToSelect) {
            btnToSelect.click();
        }
    }

    // Add to Cart from Detail Page
    const detailAddBtn = document.querySelector('.add-to-cart-detail');
    if (detailAddBtn) {
        detailAddBtn.addEventListener('click', () => {
            const id = detailAddBtn.getAttribute('data-id');
            const name = detailAddBtn.getAttribute('data-name');
            const price = parseFloat(detailAddBtn.getAttribute('data-price'));
            const img = detailAddBtn.getAttribute('data-img');
            
            // Get selected options
            const selectedSize = document.querySelector('.size-btn.selected')?.textContent || 'U';
            const selectedColor = document.querySelector('.color-btn.selected')?.getAttribute('data-color') || 'N/A';
            
            // Create a unique ID for variants
            const variantId = `${id}-${selectedSize}-${selectedColor}`;

            const existingItem = cart.find(item => item.variantId === variantId);
            
            if (existingItem) {
                existingItem.qty += 1;
            } else {
                cart.push({ id, variantId, name: `${name} (${selectedSize})`, price, img, qty: 1, size: selectedSize, color: selectedColor });
            }
            
            updateCartUI();
            cartSidebar.classList.add('open');
        });
    }

    // Carousel Scroll Indicators
    const track = document.querySelector('.carousel-track');
    const indicators = document.querySelectorAll('.indicator');
    
    if (track && indicators.length > 0) {
        track.addEventListener('scroll', () => {
            const slideWidth = track.clientWidth;
            const scrollLeft = track.scrollLeft;
            const activeIndex = Math.round(scrollLeft / slideWidth);
            
            indicators.forEach((ind, index) => {
                if (index === activeIndex) {
                    ind.classList.add('active');
                } else {
                    ind.classList.remove('active');
                }
            });
        });
    }

    // Attach events for dynamic cart items
    function attachCartItemEvents() {
        const minusBtns = document.querySelectorAll('.qty-btn.minus');
        const plusBtns = document.querySelectorAll('.qty-btn.plus');
        const removeBtns = document.querySelectorAll('.remove-btn');

        minusBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const index = btn.getAttribute('data-index');
                if (cart[index].qty > 1) {
                    cart[index].qty -= 1;
                } else {
                    cart.splice(index, 1);
                }
                updateCartUI();
            });
        });

        plusBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const index = btn.getAttribute('data-index');
                cart[index].qty += 1;
                updateCartUI();
            });
        });

        removeBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const index = btn.getAttribute('data-index');
                cart.splice(index, 1);
                updateCartUI();
            });
        });
    }

    // Checkout Navigation
    const verificarBtn = document.querySelector('.verificar-btn');
    if (verificarBtn) {
        verificarBtn.addEventListener('click', () => {
            window.location.href = 'checkout.html';
        });
    }

    // --- About Page Scroll Animation ---
    const animatedMantis = document.getElementById('animated-mantis');
    const scrollContainer = document.querySelector('.mantis-scroll-container');

    if (animatedMantis && scrollContainer) {
        window.addEventListener('scroll', () => {
            const rect = scrollContainer.getBoundingClientRect();
            const windowHeight = window.innerHeight;
            
            // Check if the scroll container is currently in the viewport
            if (rect.top < windowHeight && rect.bottom > 0) {
                // Calculate scroll progress from 0 (just entering) to 1 (just leaving)
                const totalScrollDistance = windowHeight + rect.height;
                const currentScroll = windowHeight - rect.top;
                let progress = currentScroll / totalScrollDistance;
                
                // We want the scale to peak at progress = 0.5
                // Parabola: y = 1 - 4 * (x - 0.5)^2
                let parabola = 1 - 4 * Math.pow(progress - 0.5, 2);
                parabola = Math.max(0, parabola); // clamp to 0 min
                
                // Scale ranges from 1x to ~11.7x (40% less than 19.5x max)
                // At parabola = 1 (center), scale is 1 + 10.7 = 11.7
                // At parabola = 0 (edges), scale is 1 + 0 = 1
                const currentScale = 1 + (10.7 * parabola);
                
                animatedMantis.style.transform = `scale(${currentScale})`;
            }
        });
    }
});
