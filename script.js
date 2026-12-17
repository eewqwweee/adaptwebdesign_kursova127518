
document.addEventListener('DOMContentLoaded', () => {

    // Чтение корзины из localStorage
    const read = () => {
        try {
            return JSON.parse(localStorage.getItem('techzoneCart') || '[]');
        } catch {
            return [];
        }
    };

    // Сохранение корзины в localStorage
    const save = cart => {
        localStorage.setItem('techzoneCart', JSON.stringify(cart));
    };

    // Отображение содержимого корзины
    const render = () => {
        const cart = read();

        // Обновление счётчика товаров
        document.querySelectorAll('#cartCount').forEach(el => {
            el.textContent = cart.reduce((n, x) => n + x.qty, 0);
        });

        const box = document.getElementById('cartItems');
        const total = document.getElementById('cartTotal');

        if (!box) return;

        // Вывод товаров или сообщения о пустой корзине
        box.innerHTML = cart.length
            ? cart.map((x, i) =>
                '<div class="d-flex justify-content-between align-items-center gap-3 border-bottom py-2">' +
                    '<div>' +
                        '<strong>' + x.name + '</strong>' +
                        '<div class="small text-secondary">' + x.price + ' € × ' + x.qty + '</div>' +
                    '</div>' +
                    '<button class="btn btn-sm btn-outline-danger" data-remove="' + i + '" aria-label="Премахни">' +
                        '<i class="bi bi-trash"></i>' +
                    '</button>' +
                '</div>'
            ).join('')
            : '<p class="text-secondary mb-0">Количката е празна.</p>';

        // Подсчёт общей стоимости
        if (total) {
            total.textContent = cart
                .reduce((s, x) => s + x.price * x.qty, 0)
                .toLocaleString('bg-BG') + ' €';
        }

        // Удаление товара из корзины
        box.querySelectorAll('[data-remove]').forEach(b => {
            b.onclick = () => {
                const c = read();
                c.splice(Number(b.dataset.remove), 1);
                save(c);
                render();
            };
        });
    };

    // Добавление товара в корзину
    document.querySelectorAll('#addToCart').forEach(btn => {
        btn.addEventListener('click', () => {

            // Список товаров и их цен
            const data = {
                'product.html': ['Компьютър TechZone Start', 1249],
                'product1.html': ['Лаптоп Lenovo IdeaPad 15', 749],
                'product2.html': ['Видеокарта ASUS GeForce RTX', 629]
            };

            const [name, price] = data[btn.dataset.product] || data['product.html'];

            const c = read();
            const found = c.find(x => x.name === name);

            // Увеличение количества или добавление нового товара
            if (found) {
                found.qty++;
            } else {
                c.push({ name, price, qty: 1 });
            }

            save(c);
            render();

            // Открытие модального окна корзины
            const modal = document.getElementById('cartModal');

            if (modal) {
                bootstrap.Modal.getOrCreateInstance(modal).show();
            }
        });
    });

    // Получение элементов фильтрации каталога
    const cats = [...document.querySelectorAll('.catalog-filter')];
    const makers = [...document.querySelectorAll('.catalog-maker')];
    const cards = [...document.querySelectorAll('.catalog-item')];

    const range = document.getElementById('priceRange');
    const value = document.getElementById('priceValue');
    const empty = document.getElementById('emptyCatalog');

    // Фильтрация товаров по категории, производителю и цене
    const filter = () => {
        if (!cards.length) return;

        const cs = cats
            .filter(x => x.checked)
            .map(x => x.value);

        const ms = makers
            .filter(x => x.checked)
            .map(x => x.value);

        const max = range ? +range.value : Infinity;

        let count = 0;

        cards.forEach(card => {
            const show =
                (!cs.length || cs.includes(card.dataset.category)) &&
                (!ms.length || ms.includes(card.dataset.manufacturer)) &&
                (+card.dataset.price <= max);

            card.classList.toggle('d-none', !show);

            if (show) count++;
        });

        // Сообщение, если товары не найдены
        if (empty) {
            empty.classList.toggle('d-none', count > 0);
        }
    };

    // Обработчики фильтров категорий и производителей
    [...cats, ...makers].forEach(x => {
        x.addEventListener('change', filter);
    });

    // Обработчик изменения максимальной цены
    if (range) {
        range.addEventListener('input', () => {
            if (value) {
                value.textContent = range.value;
            }

            filter();
        });
    }

    // Сброс всех фильтров
    const reset = document.getElementById('resetFilters');

    if (reset) {
        reset.addEventListener('click', () => {
            [...cats, ...makers].forEach(x => {
                x.checked = false;
            });

            if (range) {
                range.value = range.max;

                if (value) {
                    value.textContent = range.max;
                }
            }

            filter();
        });
    }

    // Обработка отправки контактной формы
    const form = document.getElementById('contactForm');

    if (form) {
        form.addEventListener('submit', e => {
            e.preventDefault();

            const toast = document.getElementById('formToast');

            if (toast) {
                bootstrap.Toast.getOrCreateInstance(toast).show();
            }

            form.reset();
        });
    }


    const profileForm = document.getElementById('profileForm');
    const profileFields = {
        name: document.getElementById('profileName'),
        email: document.getElementById('profileEmail'),
        phone: document.getElementById('profilePhone')
    };

    try {
        const savedProfile = JSON.parse(localStorage.getItem('techzoneProfile') || '{}');
        Object.entries(profileFields).forEach(([key, field]) => {
            if (field && savedProfile[key]) field.value = savedProfile[key];
        });
    } catch {
        localStorage.removeItem('techzoneProfile');
    }

    const loginForm = document.getElementById('loginForm');

    if (loginForm) {
        loginForm.addEventListener('submit', event => {
            event.preventDefault();
            const email = document.getElementById('loginEmail').value.trim();
            const savedProfile = JSON.parse(localStorage.getItem('techzoneProfile') || '{}');
            profileFields.email.value = email;
            if (savedProfile.name) profileFields.name.value = savedProfile.name;
            if (savedProfile.phone) profileFields.phone.value = savedProfile.phone;
            const loginModal = document.getElementById('loginModal');

            loginModal.addEventListener('hidden.bs.modal', () => {
                bootstrap.Modal.getOrCreateInstance(document.getElementById('profileModal')).show();
            }, { once: true });

            bootstrap.Modal.getOrCreateInstance(loginModal).hide();
            loginForm.reset();
        });
    }

    if (profileForm) {
        profileForm.addEventListener('submit', event => {
            event.preventDefault();
            const profile = Object.fromEntries(new FormData(profileForm).entries());
            localStorage.setItem('techzoneProfile', JSON.stringify(profile));
            document.getElementById('profileStatus').textContent = 'Профилът е актуализиран.';
        });
    }

    render();
    filter();

});
