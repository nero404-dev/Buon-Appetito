        
        //  js loading - loads the whole code

        window.addEventListener("load", () => {
            const preloader = document.getElementById("preloader");
            const content = document.getElementById("content");

            const sources = new Set();

            // 1. All <img> tags
            document.querySelectorAll("img").forEach(img => {
                if (img.src) sources.add(img.src);
            });

            // 2. All elements with inline background-image
            document.querySelectorAll("*").forEach(el => {
                const style = getComputedStyle(el);
                const bg = style.backgroundImage;
                if (bg && bg !== "none") {
                    const matches = bg.match(/url\((['"])?(.*?)\1\)/g);
                    if (matches) {
                        matches.forEach(m => {
                            const url = m.replace(/^url\((['"])?(.*?)\1\)$/, "$2");
                            sources.add(url);
                        });
                    }
                }
            });

            // 3. All data-bg attributes (like in your sidenav)
            document.querySelectorAll("[data-bg]").forEach(el => {
                const bg = el.getAttribute("data-bg");
                if (bg) {
                    const url = bg.replace(/^url\((['"])?(.*?)\1\)$/, "$2");
                    sources.add(url);
                }
            });

            // Turn into array
            const images = Array.from(sources);
            let loaded = 0;

            if (images.length === 0) {
                // no images? just hide loader immediately
                preloader.style.opacity = "0";
                setTimeout(() => {
                    preloader.style.display = "none";
                    content.style.display = "block";
                    content.style.opacity = "1";
                }, 600);
                return;
            }

            // Preload them all
            images.forEach(src => {
                const img = new Image();
                img.onload = img.onerror = () => {
                    loaded++;
                    if (loaded === images.length) {
                        preloader.style.opacity = "0";
                        setTimeout(() => {
                            preloader.style.display = "none";
                            content.style.display = "block";
                            content.style.opacity = "1";
                        }, 600);
                    }
                };
                img.src = src;
            });
        });

        // dark mode theme

        const themeCheckbox = document.getElementById('theme-toggle');

        themeCheckbox.addEventListener('change', () => {
            document.body.classList.toggle('dark-mode');
        });

        // filter

        function filterMenu(category) {
            const sections = document.querySelectorAll('.menu-section');
            sections.forEach(section => {
                section.style.display = 'none'; // Hide all sections
            });

            if (category === 'all') {
                sections.forEach(section => {
                    section.style.display = 'block'; // Show all sections
                });
            } else {
                const activeSection = document.querySelector(`.${category}`);
                if (activeSection) {
                    activeSection.style.display = 'block'; // Show selected category
                }
            }

            // Remove active class from all buttons
            const buttons = document.querySelectorAll('.filter-btn');
            buttons.forEach(button => {
                button.classList.remove('active');
            });

            // Add active class to the clicked button
            const activeButton = Array.from(buttons).find(button => button.textContent.toLowerCase() === category.replace('-', ' '));
            if (activeButton) {
                activeButton.classList.add('active');
            }
        }

        // Toggle
        const dashes = document.getElementById("dashes");
        const filterBtns = document.getElementById("filter-btns");

        // with css
        
        // dashes.addEventListener("click", () => {
        //     filterBtns.classList.toggle("hidden");
        // });

        // without css
        
        // dashes.addEventListener("click", () => {
        //     filterBtns.style.display =
        //       filterBtns.style.display === "block" ? "none" : "block";
        // });

        dashes.addEventListener("click", () => {
            filterBtns.classList.toggle("visible");
        });

        // Initial display of all menu items
        filterMenu('all'); // Show all items by default

        // Create and insert the "Not found" message
        const notFoundMsg = document.createElement('p');
        notFoundMsg.textContent = 'Sorry, Not Found.';
        notFoundMsg.style.textAlign = 'center';
        notFoundMsg.style.fontSize = '28px';
        notFoundMsg.style.color = 'var(--green-d)';
        notFoundMsg.style.margin = '2em 0';
        notFoundMsg.style.padding = '0.5em 0';
        notFoundMsg.style.border = '1px solid var(--red)';
        notFoundMsg.style.borderRadius = '10px';
        notFoundMsg.style.display = 'none'; // hidden by default
        document.querySelector('.menu').after(notFoundMsg);

        // Live search function
        // --- Live search function ---
const searchInput = document.querySelector('input[type="search"]');
searchInput.addEventListener('input', function () {
    const query = this.value.toLowerCase().trim();
    const sections = document.querySelectorAll('.menu-section');
    let anyMatch = false;

    sections.forEach(section => {
        const heading = section.querySelector('h2').textContent.toLowerCase();
        const items = section.querySelectorAll('.inside-section'); // updated selector
        let sectionHasMatch = false;

        items.forEach(item => {
            const nameEl = item.querySelector('.item-name');
            const descEl = item.querySelector('.item-description');
            const image = item.querySelector('.image');
            const button = item.querySelector('.add-to-cart');

            const name = nameEl ? nameEl.textContent.toLowerCase() : '';
            const desc = descEl ? descEl.textContent.toLowerCase() : '';

            if (heading.includes(query) || name.includes(query) || desc.includes(query) || query === '') {
                item.style.display = '';
                if (image) image.style.display = '';
                if (button) button.style.display = '';
                sectionHasMatch = true;
                anyMatch = true;
            } else {
                item.style.display = 'none';
                if (image) image.style.display = 'none';
                if (button) button.style.display = 'none';
            }
        });

        section.style.display = sectionHasMatch || query === '' ? 'block' : 'none';
    });

    notFoundMsg.style.display = !anyMatch && query !== '' ? 'block' : 'none';
});

        let total = 0;
        let cartItems = [];
        const cartTotalDisplay = document.getElementById('cart-total');
        const cartPopupTotal = document.getElementById('cart-popup-total');
        const cartList = document.getElementById('cart-items');
        const resetBtnOne = document.getElementById('reset-cart-one');
        const resetBtnTwo = document.getElementById('reset-cart-two');
        const viewCartBtn = document.getElementById('view-cart');
        const cartPopup = document.getElementById('cart-popup');
        const closeCartBtn = document.getElementById('close-cart');

        // When "Add to Cart" clicked
        // --- Add to cart ---
document.addEventListener('click', function (e) {
    if (e.target.classList.contains('add-to-cart')) {
        const sectionEl = e.target.closest('.inside-section');
        const nameEl = sectionEl.querySelector('.item-name');
        const name = nameEl ? nameEl.textContent : '';

        const selectedSize = sectionEl.querySelector('input[type="radio"]:checked');
        let price, sizeLabel;

        if (selectedSize) {
            price = parseFloat(selectedSize.getAttribute('data-price'));
            sizeLabel = selectedSize.value;
        } else {
            alert('Please select a size before adding to cart.');
            return;
        }

        const itemKey = sizeLabel ? `${name} (${sizeLabel})` : name;

        const existing = cartItems.find(item => item.name === itemKey);
        if (existing) {
            existing.quantity += 1;
        } else {
            cartItems.push({ name: itemKey, price, quantity: 1 });
        }

        total += price;
        updateCartDisplay();
    }
});

        function updateCartDisplay() {
            cartTotalDisplay.textContent = `Total: $${total.toFixed(2)}`;
            cartPopupTotal.textContent = `Total: $${total.toFixed(2)}`;
            cartList.innerHTML = '';

            cartItems.forEach((item, i) => {
                const li = document.createElement('li');
                li.innerHTML = `
                ${item.name} - $${(item.price * item.quantity).toFixed(2)}
                <button class="decrease" data-index="${i}">-</button>
                <span>${item.quantity}</span>
                <button class="increase" data-index="${i}">+</button>
            `;
                cartList.appendChild(li);
            });
        }

        cartList.addEventListener('click', (e) => {
            if (e.target.classList.contains('increase') || e.target.classList.contains('decrease')) {
                const index = e.target.getAttribute('data-index');
                const item = cartItems[index];

                if (e.target.classList.contains('increase')) {
                    item.quantity++;
                    total += item.price;
                } else if (e.target.classList.contains('decrease')) {
                    if (item.quantity > 1) {
                        item.quantity--;
                        total -= item.price;
                    } else {
                        // Remove item completely if 0
                        total -= item.price;
                        cartItems.splice(index, 1);
                    }
                }

                updateCartDisplay();
            }
        });

        // Reset carts
        resetBtnOne.addEventListener('click', () => {
            total = 0;
            cartItems = [];
            updateCartDisplay();
        });

        resetBtnTwo.addEventListener('click', () => {
            total = 0;
            cartItems = [];
            updateCartDisplay();
        });

        const overlay = document.getElementById('overlay');

        viewCartBtn.addEventListener('click', () => {
            if (cartItems.length === 0) {
                cartList.innerHTML = '<li>No items added yet.</li>';
            }
            cartPopup.classList.remove('hidden');
            overlay.classList.add('show');
        });

        closeCartBtn.addEventListener('click', () => {
            cartPopup.classList.add('hidden');
            overlay.classList.remove('show');
        });

        // View Cart popup
        viewCartBtn.addEventListener('click', () => {
            if (cartItems.length === 0) {
                cartList.innerHTML = '<li>No items added yet.</li>';
            }
            cartPopup.classList.remove('hidden');
        });

        // Close Cart popup
        closeCartBtn.addEventListener('click', () => {
            cartPopup.classList.add('hidden');
        });


        // 1. Arabic translations only
        
        const translations = {
            ar: {
                big_title: "بون ابيتيتو",
                small_title: "كل لقمة تقول بون ابيتيتو",
                menu: "قائمتنا",
                // add more keys...

                // Filter buttons
                filter_all: "الكل",
                filter_salad: "سلطة",
                filter_pizza: "بيتزا",
                filter_pasta: "باستا",
                filter_cold_appetizers: "مقبلات باردة",
                filter_hot_appetizers: "مقبلات ساخنة",
                filter_bbq: "مشاوي",
                filter_main_course: "الطبق الرئيسي",
                filter_raw_fish: "سمك نيء",
                filter_cold_beverage: "مشروبات باردة",
                filter_hot_beverage: "مشروبات ساخنة",
                filter_argile: "أركيلة",
                filter_desserts: "حلويات",
                filter_beers_arak: "بيرة وعَرَق",

                // Cart and search
                search_placeholder: "ابحث...",
                cart_total_label: "الإجمالي: $0.00",
                reset_btn: "إعادة تعيين",
                view_cart: "عرض السلة",
                cart_title: "سلتك",
                cart_popup_total: "الإجمالي: $0.00",
                close_btn: "إغلاق",
                add_to_cart: "أضف إلى السلة",
                size_small: "صغير",
                size_medium: "متوسط",
                size_large: "كبير",


                // Section titles
                section_pizza: "بيتزا",
                section_pasta: "باستا",
                section_salad: "سلطة",
                section_appetizers: "مقبلات باردة",

                // Dishes and descriptions
                pizza_margherita_name: "مارجيريتا",
                pizza_margherita_desc: "جبنة جودة ،صلصة بندورة ،أوريغانو",

                pizza_pepperoni_name: "ببيروني",
                pizza_pepperoni_desc: "جبنة جودة ،صلصة بندورة ،أوريغانو ,ببيروني",

                pasta_quattro_cheese_name: "جبنة كواترو",
                pasta_quattro_cheese_desc: "اربع انواع من الجبنة مع فريش كريم",

                pasta_bolognese_name: "بولوجنيز",
                pasta_bolognese_desc: "لحمة مفرومة ,صلصة بندورة",
            }
        };

        // 2. Select the switch
        const langSwitch = document.getElementById("color_mode");
        let currentLang = "en";

        // 3. Save original English text on load
        const originalText = {};
        document.querySelectorAll("[data-translate]").forEach(el => {
            const key = el.getAttribute("data-translate");
            originalText[key] = el.textContent; // store the English version
        });

        // 4. Function to update language
        function updateLanguage() {
            document.querySelectorAll("[data-translate]").forEach(el => {
                const key = el.getAttribute("data-translate");

                if (currentLang === "ar") {
                    el.textContent = translations.ar[key] || originalText[key];
                } else {
                    el.textContent = originalText[key];
                }
            });

            // Optional styling and direction
            document.body.dir = currentLang === "ar" ? "rtl" : "ltr";
            // document.body.style.fontFamily =
            //     currentLang === "ar" ? "'Cairo', sans-serif" : "inherit";
        }

        // 5. Toggle event
        langSwitch.addEventListener("change", () => {
            currentLang = langSwitch.checked ? "ar" : "en";
            updateLanguage();
            localStorage.setItem("lang", currentLang);
        });

        // 6. Load saved preference
        window.addEventListener("load", () => {
            const saved = localStorage.getItem("lang");
            if (saved) {
                currentLang = saved;
                langSwitch.checked = currentLang === "ar";
            }
            updateLanguage();
        });