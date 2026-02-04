// Global değişkenler
let currentUser = null;
let currentPanel = null;
let panelHistory = [];
let favorites = JSON.parse(localStorage.getItem('favorites')) || [];
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let orders = JSON.parse(localStorage.getItem('orders')) || [];
let currentProduct = null;
let currentRating = 0;
let currentOrderForApproval = null;
let adminTabHistory = [];
let allReviews = JSON.parse(localStorage.getItem('allReviews')) || [];
let currentReviewFilter = 'all';
let aiChatOpen = false;
let aiChatHistory = JSON.parse(localStorage.getItem('aiChatHistory')) || [];

// Sayfa yüklendiğinde
document.addEventListener('DOMContentLoaded', function() {
    // Body'ye margin-top ekle (ana bar için)
    document.body.style.paddingTop = '70px';
    
    // Admin layout'u gizle
    const adminLayout = document.getElementById('adminLayout');
    if (adminLayout) {
        adminLayout.classList.remove('active');
    }
    
    // Tema yükle
    loadTheme();
    
    // Kullanıcı durumunu kontrol et
    checkUserStatus();
    
    // Favorileri yükle
    updateFavoritesDisplay();
    
    // Sepeti yükle
    updateCartDisplay();
    updateCartCount();
    
    // Test siparişleri ekle (ilk kez)
    if (orders.length === 0) {
        orders = [
            {
                id: 'KDL001',
                date: new Date().toLocaleDateString('tr-TR'),
                time: new Date().toLocaleTimeString('tr-TR'),
                items: [
                    { name: 'Nemlendirici Krem', price: 153, quantity: 1 },
                    { name: 'Mat Ruj', price: 76, quantity: 2 }
                ],
                subtotal: 305,
                shipping: 15,
                total: 320,
                status: 'pending',
                customerInfo: {
                    fullName: 'Mustafa Karaçay',
                    phone: '+90 555 123 4567',
                    address: 'Atatürk Cad. No:45',
                    city: 'İstanbul',
                    postalCode: '34000'
                },
                paymentMethod: 'Kredi Kartı',
                cardLast4: '4242',
                needsApproval: true
            },
            {
                id: 'KDL002',
                date: new Date(Date.now() - 86400000).toLocaleDateString('tr-TR'),
                time: '14:30:00',
                items: [
                    { name: 'Vitamin C Serum', price: 240, quantity: 1 }
                ],
                subtotal: 240,
                shipping: 0,
                total: 240,
                status: 'approved',
                customerInfo: {
                    fullName: 'Ayşe Yılmaz',
                    phone: '+90 555 987 6543',
                    address: 'Cumhuriyet Cad. No:12',
                    city: 'Ankara',
                    postalCode: '06000'
                },
                paymentMethod: 'Kredi Kartı',
                cardLast4: '5555',
                needsApproval: false
            },
            {
                id: 'KDL003',
                date: new Date(Date.now() - 172800000).toLocaleDateString('tr-TR'),
                time: '10:15:00',
                items: [
                    { name: 'Mat Fondöten', price: 220, quantity: 1 }
                ],
                subtotal: 220,
                shipping: 15,
                total: 235,
                status: 'delivered',
                customerInfo: {
                    fullName: 'Fatih Müller',
                    phone: '+90 555 456 7890',
                    address: 'Taksim Cad. No:78',
                    city: 'İzmir',
                    postalCode: '35000'
                },
                paymentMethod: 'Kredi Kartı',
                cardLast4: '6666',
                needsApproval: false,
                trackingNumber: 'TRK123456789'
            }
        ];
        localStorage.setItem('orders', JSON.stringify(orders));
    }
    
    // Test yorumları ekle (ilk kez)
    if (allReviews.length === 0) {
        allReviews = [
            {
                id: 'REV001',
                productName: 'Mat Fondöten',
                username: 'Mustafa K.',
                rating: 5,
                text: 'Çok memnun kaldım, kesinlikle tavsiye ederim!',
                date: new Date(Date.now() - 86400000).toLocaleDateString('tr-TR'),
                time: '14:30:00',
                status: 'approved',
                complaints: 0,
                helpful: 5,
                isSpam: false,
                isFlagged: false
            },
            {
                id: 'REV002',
                productName: 'Mat Fondöten',
                username: 'Süleyman Y.',
                rating: 4,
                text: 'Kaliteli ürün, hızlı kargo. Teşekkürler.',
                date: new Date(Date.now() - 172800000).toLocaleDateString('tr-TR'),
                time: '10:15:00',
                status: 'approved',
                complaints: 0,
                helpful: 3,
                isSpam: false,
                isFlagged: false
            },
            {
                id: 'REV003',
                productName: 'Nemlendirici Krem',
                username: 'Ayşe M.',
                rating: 2,
                text: 'Beklediğim kadar etkili olmadı, biraz hayal kırıklığı yaşadım.',
                date: new Date().toLocaleDateString('tr-TR'),
                time: new Date().toLocaleTimeString('tr-TR'),
                status: 'pending',
                complaints: 1,
                helpful: 0,
                isSpam: false,
                isFlagged: false
            },
            {
                id: 'REV004',
                productName: 'Vitamin C Serum',
                username: 'Fatih T.',
                rating: 5,
                text: 'Cilt çok parlak ve sağlıklı görünüyor. Harika bir ürün!',
                date: new Date(Date.now() - 259200000).toLocaleDateString('tr-TR'),
                time: '09:45:00',
                status: 'approved',
                complaints: 0,
                helpful: 8,
                isSpam: false,
                isFlagged: false
            },
            {
                id: 'REV005',
                productName: 'Mat Ruj',
                username: 'Zeynep K.',
                rating: 1,
                text: 'Çok kötü kalite, para israfı. Hiç tavsiye etmem.',
                date: new Date().toLocaleDateString('tr-TR'),
                time: new Date().toLocaleTimeString('tr-TR'),
                status: 'pending',
                complaints: 3,
                helpful: 0,
                isSpam: false,
                isFlagged: false
            }
        ];
        localStorage.setItem('allReviews', JSON.stringify(allReviews));
    }
});

// Tema Yönetimi
function toggleThemeSelector() {
    const themeOptions = document.getElementById('themeOptions');
    themeOptions.classList.toggle('active');
}

function changeTheme(theme) {
    document.body.className = `theme-${theme}`;
    localStorage.setItem('selectedTheme', theme);
    
    // Aktif tema seçeneğini güncelle
    document.querySelectorAll('.theme-option').forEach(option => {
        option.classList.remove('active');
    });
    document.querySelector(`[data-theme="${theme}"]`).classList.add('active');
    
    // Tema seçiciyi kapat
    document.getElementById('themeOptions').classList.remove('active');
    
    showToast('Tema değiştirildi', 'success');
}

function loadTheme() {
    const savedTheme = localStorage.getItem('selectedTheme') || 'soft-pink';
    changeTheme(savedTheme);
}

// Panel Menüsü
function togglePanelMenu() {
    const panelMenu = document.getElementById('panelMenu');
    const hamburgerMenu = document.querySelector('.hamburger-menu');
    const userMenu = document.getElementById('userMenu');
    
    panelMenu.classList.toggle('active');
    hamburgerMenu.classList.toggle('active');
    
    // User menüsünü kapat
    userMenu.classList.remove('active');
}

// Ana Menü
function toggleMainMenu() {
    const mainMenu = document.getElementById('mainMenu');
    mainMenu.classList.toggle('active');
}

// Panel Yönetimi
function showPanel(panelId, direction = 'left') {
    // Mevcut paneli geçmişe ekle (sadece farklı panel ise)
    if (currentPanel && currentPanel !== panelId) {
        panelHistory.push(currentPanel);
    }
    
    // Tüm panelleri kapat
    closeAllPanels();
    
    // Yeni paneli aç
    const panel = document.getElementById(panelId);
    if (panel) {
        panel.classList.add('active');
        currentPanel = panelId;
        
        // Overlay'i göster
        document.getElementById('overlay').classList.add('active');
        
        // Ana menüyü ve panel menüsü kapat
        document.getElementById('mainMenu').classList.remove('active');
        document.getElementById('panelMenu').classList.remove('active');
        document.querySelector('.hamburger-menu').classList.remove('active');
    }
}

function closeAllPanels() {
    document.querySelectorAll('.side-panel').forEach(panel => {
        panel.classList.remove('active');
    });
    document.querySelectorAll('.modal').forEach(modal => {
        modal.classList.remove('active');
    });
    document.getElementById('overlay').classList.remove('active');
    document.getElementById('mainMenu').classList.remove('active');
    document.getElementById('panelMenu').classList.remove('active');
    document.getElementById('userMenu').classList.remove('active');
    document.getElementById('themeOptions').classList.remove('active');
    document.querySelector('.hamburger-menu').classList.remove('active');
    
    // Panel geçmişini temizle (sadece tüm paneller kapatılırken)
    if (arguments[0] === 'clearHistory') {
        panelHistory = [];
        currentPanel = null;
    }
}

function goBack() {
    // Ürün detay paneli açık mı kontrol et (sağ taraf)
    const productDetailPanel = document.getElementById('productDetailPanel');
    if (productDetailPanel && productDetailPanel.classList.contains('active')) {
        // Ürün detayını kapat, ürünler listesine dön
        productDetailPanel.classList.remove('active');
        return;
    }
    
    // Ürünler paneli açık mı kontrol et
    const productsPanel = document.getElementById('productsPanel');
    if (productsPanel && productsPanel.classList.contains('active')) {
        // Ürünler panelini kapat
        productsPanel.classList.remove('active');
        document.getElementById('overlay').classList.remove('active');
        currentPanel = null;
        
        // Hamburger menüyü aç
        document.getElementById('panelMenu').classList.add('active');
        document.querySelector('.hamburger-menu').classList.add('active');
        return;
    }
    
    // Tüm side-panel'ları kontrol et
    const sidePanels = ['cartPanel', 'favoritesPanel', 'ordersPanel', 'profilePanel', 'supportPanel', 'adminPanel'];
    
    for (let panelId of sidePanels) {
        const panel = document.getElementById(panelId);
        if (panel && panel.classList.contains('active')) {
            panel.classList.remove('active');
            document.getElementById('overlay').classList.remove('active');
            currentPanel = null;
            return;
        }
    }
    
    // Kategori detay paneli açık mı kontrol et
    const categoryDetailPanel = document.querySelector('.category-detail-panel');
    if (categoryDetailPanel && categoryDetailPanel.classList.contains('active')) {
        // Kategori detayını kapat, ana kategoriler sayfasına dön
        hideCategoryDetail();
        return;
    }
    
    // Hamburger menü açık mı kontrol et
    const panelMenu = document.getElementById('panelMenu');
    if (panelMenu && panelMenu.classList.contains('active')) {
        // Hamburger menüyü kapat
        panelMenu.classList.remove('active');
        document.querySelector('.hamburger-menu').classList.remove('active');
        return;
    }
    
    // Geri geçmiş varsa kullan
    if (panelHistory.length > 0) {
        const previousPanel = panelHistory.pop();
        
        if (currentPanel) {
            const currentPanelElement = document.getElementById(currentPanel);
            if (currentPanelElement) {
                currentPanelElement.classList.remove('active');
            }
        }
        
        const panel = document.getElementById(previousPanel);
        if (panel) {
            panel.classList.add('active');
            currentPanel = previousPanel;
        }
    } else {
        // Geçmiş yoksa tüm panelleri kapat
        closeAllPanels('clearHistory');
    }
}

// Kullanıcı İşlemleri
function toggleUserMenu() {
    const userMenu = document.getElementById('userMenu');
    const panelMenu = document.getElementById('panelMenu');
    
    userMenu.classList.toggle('active');
    
    // Panel menüsünü kapat
    panelMenu.classList.remove('active');
    document.querySelector('.hamburger-menu').classList.remove('active');
}

function showLogin() {
    if (currentUser) {
        // Kullanıcı giriş yapmışsa user menüsünü aç
        toggleUserMenu();
    } else {
        // Giriş yapmamışsa login modalını aç
        showModal('loginModal');
    }
}

function handleLoginKeypress(event) {
    if (event.key === 'Enter') {
        login();
    }
}

function login() {
    const username = document.getElementById('usernameInput').value;
    const password = document.getElementById('passwordInput').value;
    
    if (!username || !password) {
        showToast('Kullanıcı adı ve şifre gerekli', 'error');
        return;
    }
    
    // Basit kullanıcı kontrolü
    if (username === 'myc' && password === '123456') {
        currentUser = {
            username: 'myc',
            role: 'Admin',
            isAdmin: true
        };
    } else if (username === 'user' && password === 'user') {
        currentUser = {
            username: 'user',
            role: 'Kullanıcı',
            isAdmin: false
        };
    } else {
        showToast('Geçersiz kullanıcı adı veya şifre', 'error');
        return;
    }
    
    updateUserInterface();
    closeModal('loginModal');
    showToast(`Hoş geldin ${currentUser.username}!`, 'success');
    
    // Form temizle
    document.getElementById('usernameInput').value = '';
    document.getElementById('passwordInput').value = '';
}

function updateUserInterface() {
    const userName = document.getElementById('userName');
    const userRole = document.getElementById('userRole');
    const adminMenuItem = document.getElementById('adminMenuItem');
    const logoutBtn = document.getElementById('logoutBtn');
    
    if (currentUser) {
        userName.textContent = currentUser.username;
        userRole.textContent = currentUser.role;
        
        // Admin hesabı ise normal kullanıcı panellerini gizle
        if (currentUser.isAdmin) {
            adminMenuItem.style.display = 'block';
            document.getElementById('adminPanelMenuItem').style.display = 'block';
            
            // Normal kullanıcı menü öğelerini gizle
            document.querySelectorAll('.user-menu-item:not(.admin-only)').forEach(item => {
                item.style.display = 'none';
            });
            document.querySelectorAll('.menu-item:not(.admin-only)').forEach(item => {
                item.style.display = 'none';
            });
        } else {
            // Normal kullanıcı ise admin menüsünü gizle
            adminMenuItem.style.display = 'none';
            document.getElementById('adminPanelMenuItem').style.display = 'none';
            
            // Normal kullanıcı menü öğelerini göster
            document.querySelectorAll('.user-menu-item:not(.admin-only)').forEach(item => {
                item.style.display = 'flex';
            });
            document.querySelectorAll('.menu-item:not(.admin-only)').forEach(item => {
                item.style.display = 'flex';
            });
            
            // Profil panelini güncelle
            document.getElementById('profileName').textContent = currentUser.username;
            document.getElementById('profileRole').textContent = currentUser.role;
            document.getElementById('profileEmail').textContent = currentUser.email || 'user@example.com';
            document.getElementById('profilePhone').textContent = currentUser.phone || '+90 555 123 4567';
            document.getElementById('profileCity').textContent = currentUser.city || 'İstanbul';
            
            // İstatistikleri güncelle
            document.getElementById('totalOrders').textContent = orders.length;
            document.getElementById('totalSpent').textContent = orders.reduce((sum, order) => sum + order.total, 0) + '₺';
            document.getElementById('favoriteCount').textContent = favorites.length;
        }
        
        // Logout butonunu göster
        if (logoutBtn) logoutBtn.style.display = 'flex';
    } else {
        userName.textContent = 'Giriş Yap';
        userRole.textContent = '';
        
        // Logout butonunu gizle
        if (logoutBtn) logoutBtn.style.display = 'none';
        
        adminMenuItem.style.display = 'none';
        document.getElementById('adminPanelMenuItem').style.display = 'none';
        
        // Normal menü öğelerini göster
        document.querySelectorAll('.user-menu-item:not(.admin-only)').forEach(item => {
            item.style.display = 'flex';
        });
        document.querySelectorAll('.menu-item:not(.admin-only)').forEach(item => {
            item.style.display = 'flex';
        });
    }
}

function checkUserStatus() {
    // Sayfa yüklendiğinde kullanıcı durumunu kontrol et
    updateUserInterface();
}

// Panel Fonksiyonları
function showProfile() {
    if (!currentUser) {
        showLogin();
        return;
    }
    if (currentUser.isAdmin) {
        showToast('Admin hesabında bu işlem yapılamaz', 'error');
        return;
    }
    // User menüsünü kapat
    document.getElementById('userMenu').classList.remove('active');
    showPanel('profilePanel');
}

function showCategories() {
    if (currentUser && currentUser.isAdmin) {
        showToast('Admin hesabında bu işlem yapılamaz', 'error');
        return;
    }
    // Panel menüsünü kapat
    document.getElementById('panelMenu').classList.remove('active');
    document.querySelector('.hamburger-menu').classList.remove('active');
    showPanel('categoriesPanel');
    loadCategories();
}

function showProducts() {
    if (currentUser && currentUser.isAdmin) {
        showToast('Admin hesabında bu işlem yapılamaz', 'error');
        return;
    }
    showPanel('productsPanel');
}

function showCart() {
    if (!currentUser) {
        showLogin();
        return;
    }
    if (currentUser.isAdmin) {
        showToast('Admin hesabında bu işlem yapılamaz', 'error');
        return;
    }
    // Panel menüsünü kapat
    document.getElementById('panelMenu').classList.remove('active');
    document.querySelector('.hamburger-menu').classList.remove('active');
    showPanel('cartPanel');
    updateCartDisplay();
}

function showOrders() {
    if (!currentUser) {
        showLogin();
        return;
    }
    if (currentUser.isAdmin) {
        showToast('Admin hesabında bu işlem yapılamaz', 'error');
        return;
    }
    // Panel menüsünü kapat
    document.getElementById('panelMenu').classList.remove('active');
    document.querySelector('.hamburger-menu').classList.remove('active');
    showPanel('ordersPanel');
    updateOrdersDisplay();
}

function showFavorites() {
    if (!currentUser) {
        showLogin();
        return;
    }
    if (currentUser.isAdmin) {
        showToast('Admin hesabında bu işlem yapılamaz', 'error');
        return;
    }
    // Panel menüsünü kapat
    document.getElementById('panelMenu').classList.remove('active');
    document.querySelector('.hamburger-menu').classList.remove('active');
    showPanel('favoritesPanel');
    updateFavoritesDisplay();
}

function showSupport() {
    // User menüsünü kapat
    document.getElementById('userMenu').classList.remove('active');
    showPanel('supportPanel');
}

function showAdmin() {
    if (!currentUser || !currentUser.isAdmin) {
        showToast('Bu sayfaya erişim yetkiniz yok', 'error');
        return;
    }
    // Panel menüsünü kapat
    document.getElementById('panelMenu').classList.remove('active');
    document.querySelector('.hamburger-menu').classList.remove('active');
    
    // Yeni admin layout'unu göster
    closeAllPanels('clearHistory');
    
    // Tab geçmişini temizle
    adminTabHistory = [];
    
    // Overlay'i göster
    const overlay = document.getElementById('overlay');
    if (overlay) {
        overlay.classList.add('active');
    }
    
    const adminLayout = document.getElementById('adminLayout');
    adminLayout.classList.add('active');
    document.body.style.paddingTop = '70px';
    
    // Dashboard verilerini yükle
    setTimeout(() => {
        loadDashboardData();
    }, 100);
}

// Ürün İşlemleri
function selectProduct(name, description, price, discount, image) {
    currentProduct = {
        name: name,
        description: description,
        price: price,
        discount: discount,
        image: image
    };
    
    // Ürün detay panelini güncelle
    document.getElementById('productDetailImage').src = image;
    document.getElementById('productDetailName').textContent = name;
    document.getElementById('productDetailDescription').textContent = description;
    
    // Fiyatı hesapla ve göster
    let finalPrice = price;
    if (discount > 0) {
        finalPrice = Math.round(price * (100 - discount) / 100);
        document.getElementById('productDetailPrice').innerHTML = `
            <span style="text-decoration: line-through; color: var(--text-light); font-size: 20px; margin-right: 10px;">${price}₺</span>
            ${finalPrice}₺
        `;
    } else {
        document.getElementById('productDetailPrice').textContent = `${price}₺`;
    }
    
    // Favori durumunu kontrol et
    const isFavorite = favorites.some(fav => fav.name === name);
    const favoriteBtn = document.getElementById('detailFavoriteBtn');
    if (isFavorite) {
        favoriteBtn.classList.add('active');
        favoriteBtn.innerHTML = '<i class="fas fa-heart"></i> Favorilerden Çıkar';
    } else {
        favoriteBtn.classList.remove('active');
        favoriteBtn.innerHTML = '<i class="far fa-heart"></i> Favorilere Ekle';
    }
    
    showPanel('productDetailPanel', 'right');
    
    // Yorum formu durumunu güncelle
    setTimeout(() => {
        updateReviewFormState();
    }, 100);
}

function toggleProductFavorite(productName, buttonElement) {
    if (!currentUser) {
        showLogin();
        return;
    }
    
    // Ürün bilgilerini bul
    const productCard = buttonElement.closest('.product-card');
    const productImage = productCard.querySelector('img').src;
    const productPriceElement = productCard.querySelector('.product-price');
    let productPrice = productPriceElement.textContent;
    
    // İndirimli fiyat varsa onu al
    const discountedPrice = productCard.querySelector('.discounted-price');
    if (discountedPrice) {
        productPrice = discountedPrice.textContent;
    }
    
    const existingIndex = favorites.findIndex(fav => fav.name === productName);
    
    if (existingIndex > -1) {
        // Favorilerden çıkar
        favorites.splice(existingIndex, 1);
        buttonElement.classList.remove('active');
        buttonElement.querySelector('i').className = 'far fa-heart';
        showToast(`${productName} favorilerden çıkarıldı`, 'success');
    } else {
        // Favorilere ekle
        favorites.push({
            name: productName,
            price: productPrice,
            image: productImage
        });
        buttonElement.classList.add('active');
        buttonElement.querySelector('i').className = 'fas fa-heart';
        showToast(`${productName} favorilere eklendi`, 'success');
    }
    
    // LocalStorage'a kaydet
    localStorage.setItem('favorites', JSON.stringify(favorites));
    updateFavoritesDisplay();
}

function toggleDetailFavorite() {
    if (!currentUser) {
        showLogin();
        return;
    }
    
    if (!currentProduct) return;
    
    const existingIndex = favorites.findIndex(fav => fav.name === currentProduct.name);
    const favoriteBtn = document.getElementById('detailFavoriteBtn');
    
    if (existingIndex > -1) {
        // Favorilerden çıkar
        favorites.splice(existingIndex, 1);
        favoriteBtn.classList.remove('active');
        favoriteBtn.innerHTML = '<i class="far fa-heart"></i> Favorilere Ekle';
        showToast(`${currentProduct.name} favorilerden çıkarıldı`, 'success');
    } else {
        // Favorilere ekle
        let finalPrice = currentProduct.price;
        if (currentProduct.discount > 0) {
            finalPrice = Math.round(currentProduct.price * (100 - currentProduct.discount) / 100);
        }
        
        favorites.push({
            name: currentProduct.name,
            price: `${finalPrice}₺`,
            image: currentProduct.image
        });
        favoriteBtn.classList.add('active');
        favoriteBtn.innerHTML = '<i class="fas fa-heart"></i> Favorilerden Çıkar';
        showToast(`${currentProduct.name} favorilere eklendi`, 'success');
    }
    
    // LocalStorage'a kaydet
    localStorage.setItem('favorites', JSON.stringify(favorites));
    updateFavoritesDisplay();
    
    // Ürünler panelindeki kalp ikonunu da güncelle
    updateProductFavoriteButtons();
}

function updateProductFavoriteButtons() {
    document.querySelectorAll('.favorite-btn-small').forEach(btn => {
        const productCard = btn.closest('.product-card');
        const productName = productCard.querySelector('h4').textContent;
        const isFavorite = favorites.some(fav => fav.name === productName);
        
        if (isFavorite) {
            btn.classList.add('active');
            btn.querySelector('i').className = 'fas fa-heart';
        } else {
            btn.classList.remove('active');
            btn.querySelector('i').className = 'far fa-heart';
        }
    });
}

function updateFavoritesDisplay() {
    const favoritesGrid = document.getElementById('favoritesGrid');
    const emptyState = document.getElementById('favoritesEmptyState');
    
    if (favorites.length === 0) {
        emptyState.style.display = 'block';
        // Diğer favorite item'ları temizle
        const favoriteItems = favoritesGrid.querySelectorAll('.favorite-item');
        favoriteItems.forEach(item => item.remove());
    } else {
        emptyState.style.display = 'none';
        
        // Mevcut favorite item'ları temizle
        const favoriteItems = favoritesGrid.querySelectorAll('.favorite-item');
        favoriteItems.forEach(item => item.remove());
        
        // Yeni favorite item'ları ekle
        favorites.forEach((favorite, index) => {
            const favoriteItem = document.createElement('div');
            favoriteItem.className = 'favorite-item';
            favoriteItem.innerHTML = `
                <button class="remove-favorite-btn" onclick="removeFavorite(${index})">
                    <i class="fas fa-times"></i>
                </button>
                <img src="${favorite.image}" alt="${favorite.name}">
                <h4>${favorite.name}</h4>
                <div class="price">${favorite.price}</div>
                <div class="favorite-actions">
                    <button class="view-product-btn" onclick="viewFavoriteProduct('${favorite.name}')">
                        <i class="fas fa-eye"></i> Görüntüle
                    </button>
                    <button class="add-to-cart-small-btn" onclick="addFavoriteToCart('${favorite.name}')">
                        <i class="fas fa-cart-plus"></i> Sepet
                    </button>
                </div>
            `;
            favoritesGrid.appendChild(favoriteItem);
        });
    }
    
    // Ürünler panelindeki kalp ikonlarını güncelle
    updateProductFavoriteButtons();
}

function removeFavorite(index) {
    const removedProduct = favorites[index];
    favorites.splice(index, 1);
    localStorage.setItem('favorites', JSON.stringify(favorites));
    updateFavoritesDisplay();
    showToast(`${removedProduct.name} favorilerden çıkarıldı`, 'success');
}

function viewFavoriteProduct(productName) {
    // Ürünü bul ve detayını göster
    const productCards = document.querySelectorAll('.product-card');
    productCards.forEach(card => {
        const cardProductName = card.querySelector('h4').textContent;
        if (cardProductName === productName) {
            card.click();
        }
    });
}

function addFavoriteToCart(productName) {
    showToast(`${productName} sepete eklendi`, 'success');
}

function addToCart() {
    if (!currentUser) {
        showLogin();
        return;
    }
    
    if (!currentProduct) return;
    
    let finalPrice = currentProduct.price;
    if (currentProduct.discount > 0) {
        finalPrice = Math.round(currentProduct.price * (100 - currentProduct.discount) / 100);
    }
    
    // Miktar input'undan değeri al
    const quantityInput = document.getElementById('productQuantity');
    const quantity = quantityInput ? parseInt(quantityInput.value) || 1 : 1;
    
    const existingIndex = cart.findIndex(item => item.name === currentProduct.name);
    
    if (existingIndex > -1) {
        cart[existingIndex].quantity += quantity;
    } else {
        cart.push({
            name: currentProduct.name,
            price: finalPrice,
            originalPrice: currentProduct.price,
            discount: currentProduct.discount,
            image: currentProduct.image,
            quantity: quantity
        });
    }
    
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
    
    // Miktar input'unu sıfırla
    if (quantityInput) {
        quantityInput.value = 1;
    }
    
    showToast(`${currentProduct.name} (${quantity} adet) sepete eklendi`, 'success');
}

// Sepet İşlemleri
function addProductToCart(productName, price, discount, image) {
    if (!currentUser) {
        showLogin();
        return;
    }
    
    let finalPrice = price;
    if (discount > 0) {
        finalPrice = Math.round(price * (100 - discount) / 100);
    }
    
    // Sepette var mı kontrol et
    const existingItem = cart.find(item => item.name === productName);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            name: productName,
            price: finalPrice,
            originalPrice: price,
            discount: discount,
            quantity: 1,
            image: image
        });
    }
    
    // LocalStorage'a kaydet
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartDisplay();
    updateCartCount();
    
    showToast(`${productName} sepete eklendi`, 'success');
}

function updateCartDisplay() {
    const cartItems = document.getElementById('cartItems');
    const cartSummary = document.getElementById('cartSummary');
    const emptyState = document.getElementById('cartEmptyState');
    
    if (cart.length === 0) {
        emptyState.style.display = 'block';
        cartSummary.style.display = 'none';
        // Mevcut cart item'ları temizle
        const cartItemElements = cartItems.querySelectorAll('.cart-item');
        cartItemElements.forEach(item => item.remove());
    } else {
        emptyState.style.display = 'none';
        cartSummary.style.display = 'block';
        
        // Mevcut cart item'ları temizle
        const cartItemElements = cartItems.querySelectorAll('.cart-item');
        cartItemElements.forEach(item => item.remove());
        
        // Yeni cart item'ları ekle
        cart.forEach((item, index) => {
            const cartItem = document.createElement('div');
            cartItem.className = 'cart-item';
            cartItem.innerHTML = `
                <img src="${item.image}" alt="${item.name}">
                <div class="cart-item-info">
                    <h5>${item.name}</h5>
                    <div class="cart-item-price">${item.price}₺</div>
                </div>
                <div class="quantity-controls">
                    <button class="quantity-btn" onclick="updateQuantity(${index}, -1)">
                        <i class="fas fa-minus"></i>
                    </button>
                    <span class="quantity">${item.quantity}</span>
                    <button class="quantity-btn" onclick="updateQuantity(${index}, 1)">
                        <i class="fas fa-plus"></i>
                    </button>
                </div>
                <button class="remove-item-btn" onclick="removeFromCart(${index})">
                    <i class="fas fa-trash"></i>
                </button>
            `;
            cartItems.appendChild(cartItem);
        });
        
        updateCartSummary();
    }
}

function updateQuantity(index, change) {
    if (cart[index]) {
        cart[index].quantity += change;
        if (cart[index].quantity <= 0) {
            cart.splice(index, 1);
        }
        localStorage.setItem('cart', JSON.stringify(cart));
        updateCartDisplay();
        updateCartCount();
    }
}

function removeFromCart(index) {
    const removedItem = cart[index];
    cart.splice(index, 1);
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartDisplay();
    updateCartCount();
    showToast(`${removedItem.name} sepetten çıkarıldı`, 'success');
}

function updateCartCount() {
    const cartCount = document.getElementById('cartCount');
    const cartBadge = document.getElementById('cartBadge');
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    
    // Eski cart-count'u güncelle (panel menüsünde varsa)
    if (cartCount) {
        cartCount.textContent = totalItems;
        cartCount.style.display = totalItems > 0 ? 'inline' : 'none';
    }
    
    // Yeni cart-badge'i güncelle (header'da)
    if (cartBadge) {
        cartBadge.textContent = totalItems;
        cartBadge.style.display = totalItems > 0 ? 'flex' : 'none';
    }
}

function updateCartSummary() {
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shipping = subtotal >= 150 ? 0 : 15;
    const total = subtotal + shipping;
    
    document.getElementById('subtotal').textContent = `${subtotal}₺`;
    document.getElementById('shipping').textContent = shipping === 0 ? 'Ücretsiz' : `${shipping}₺`;
    document.getElementById('total').textContent = `${total}₺`;
}

function checkout() {
    if (cart.length === 0) {
        showToast('Sepetiniz boş', 'error');
        return;
    }
    
    // Ödeme modalını aç
    showPaymentModal();
}

function showPaymentModal() {
    const paymentItems = document.getElementById('paymentItems');
    const paymentTotal = document.getElementById('paymentTotal');
    
    // Sepet öğelerini göster
    paymentItems.innerHTML = cart.map(item => `
        <div class="payment-item">
            <span>${item.name} x${item.quantity}</span>
            <span>${item.price * item.quantity}₺</span>
        </div>
    `).join('');
    
    // Toplam tutarı hesapla
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shipping = subtotal >= 150 ? 0 : 15;
    const total = subtotal + shipping;
    
    paymentTotal.textContent = `${total}₺`;
    
    showModal('paymentModal');
}

function processPayment() {
    const cardNumber = document.getElementById('cardNumber').value;
    const expiryDate = document.getElementById('expiryDate').value;
    const cvv = document.getElementById('cvv').value;
    const cardHolder = document.getElementById('cardHolder').value;
    const fullName = document.getElementById('fullName').value;
    const phone = document.getElementById('phone').value;
    const address = document.getElementById('address').value;
    const city = document.getElementById('city').value;
    const postalCode = document.getElementById('postalCode').value;
    const agreeTerms = document.getElementById('agreeTerms').checked;
    
    if (!cardNumber || !expiryDate || !cvv || !cardHolder || !fullName || !phone || !address || !city || !postalCode) {
        showToast('Lütfen tüm alanları doldurun', 'error');
        return;
    }
    
    if (!agreeTerms) {
        showToast('Kullanım şartlarını kabul etmelisiniz', 'error');
        return;
    }
    
    // Kart numarası doğrulama
    if (cardNumber.replace(/\s/g, '').length < 16) {
        showToast('Geçerli bir kart numarası girin', 'error');
        return;
    }
    
    // CVV doğrulama
    if (cvv.length < 3) {
        showToast('Geçerli bir CVV girin', 'error');
        return;
    }
    
    // Tarih doğrulama
    const [month, year] = expiryDate.split('/');
    const currentDate = new Date();
    const currentYear = currentDate.getFullYear() % 100;
    const currentMonth = currentDate.getMonth() + 1;
    
    if (!month || !year || month < 1 || month > 12 || year < currentYear || (year == currentYear && month < currentMonth)) {
        showToast('Geçerli bir son kullanma tarihi girin', 'error');
        return;
    }
    
    // Ödeme işlemi simülasyonu
    const paymentBtn = document.getElementById('paymentBtn');
    paymentBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> İşleniyor...';
    paymentBtn.disabled = true;
    
    setTimeout(() => {
        // Sipariş oluştur
        const orderId = 'KDL' + Date.now();
        const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const shipping = subtotal >= 150 ? 0 : 15;
        const total = subtotal + shipping;
        
        // Fatura bilgileri
        const isCompany = document.getElementById('isCompany').checked;
        let invoiceInfo = {
            type: isCompany ? 'corporate' : 'individual',
            fullName: fullName,
            phone: phone,
            address: address,
            city: city,
            postalCode: postalCode
        };
        
        if (isCompany) {
            invoiceInfo.companyName = document.getElementById('companyName').value;
            invoiceInfo.taxNumber = document.getElementById('taxNumber').value;
            invoiceInfo.taxOffice = document.getElementById('taxOffice').value;
        }
        
        const order = {
            id: orderId,
            date: new Date().toLocaleDateString('tr-TR'),
            time: new Date().toLocaleTimeString('tr-TR'),
            items: [...cart],
            subtotal: subtotal,
            shipping: shipping,
            total: total,
            status: 'pending', // Admin onayı bekliyor
            customerInfo: {
                fullName: fullName,
                phone: phone,
                address: address,
                city: city,
                postalCode: postalCode
            },
            invoiceInfo: invoiceInfo,
            paymentMethod: 'Kredi Kartı',
            cardLast4: cardNumber.slice(-4),
            needsApproval: true
        };
        
        orders.push(order);
        localStorage.setItem('orders', JSON.stringify(orders));
        
        // Sepeti temizle
        cart = [];
        localStorage.setItem('cart', JSON.stringify(cart));
        updateCartDisplay();
        updateCartCount();
        
        closeModal('paymentModal');
        showToast('Ödemeniz başarıyla alındı! Sipariş admin onayı bekliyor.', 'success');
        
        // E-fatura oluştur ve göster
        generateInvoice(order);
        
        // Formu temizle
        clearPaymentForm();
        
        paymentBtn.innerHTML = '<i class="fas fa-lock"></i> Güvenli Ödeme Yap';
        paymentBtn.disabled = false;
    }, 2000);
}

function clearPaymentForm() {
    document.getElementById('cardNumber').value = '';
    document.getElementById('expiryDate').value = '';
    document.getElementById('cvv').value = '';
    document.getElementById('cardHolder').value = '';
    document.getElementById('fullName').value = '';
    document.getElementById('phone').value = '';
    document.getElementById('address').value = '';
    document.getElementById('city').value = '';
    document.getElementById('postalCode').value = '';
    document.getElementById('isCompany').checked = false;
    document.getElementById('companyName').value = '';
    document.getElementById('taxNumber').value = '';
    document.getElementById('taxOffice').value = '';
    toggleCompanyFields();
}

function toggleCompanyFields() {
    const isCompany = document.getElementById('isCompany').checked;
    const companyFields = document.getElementById('companyFields');
    companyFields.style.display = isCompany ? 'block' : 'none';
}

function generateInvoice(order) {
    const invoiceContent = document.getElementById('invoiceContent');
    const invoiceDate = new Date().toLocaleDateString('tr-TR');
    
    invoiceContent.innerHTML = `
        <div class="invoice-header">
            <div class="company-info">
                <h2>KODLAST KOZMETİK</h2>
                <p>Güzellik ve Bakım Ürünleri</p>
                <p>Adres: Atatürk Cad. No:123 İstanbul</p>
                <p>Tel: 0212 123 45 67</p>
                <p>Vergi No: 1234567890</p>
            </div>
            <div class="invoice-number">
                <h3>E-FATURA</h3>
                <p><strong>Fatura No:</strong> ${order.id}</p>
                <p><strong>Tarih:</strong> ${invoiceDate}</p>
                <p><strong>Saat:</strong> ${order.time}</p>
            </div>
        </div>
        
        <div class="invoice-details">
            <div class="customer-info">
                <h4>FATURA ADRESİ</h4>
                ${order.invoiceInfo.type === 'corporate' ? `
                    <p><strong>${order.invoiceInfo.companyName}</strong></p>
                    <p>Vergi No: ${order.invoiceInfo.taxNumber}</p>
                    <p>Vergi Dairesi: ${order.invoiceInfo.taxOffice}</p>
                ` : `
                    <p><strong>${order.invoiceInfo.fullName}</strong></p>
                `}
                <p>${order.invoiceInfo.address}</p>
                <p>${order.invoiceInfo.city} ${order.invoiceInfo.postalCode}</p>
                <p>Tel: ${order.invoiceInfo.phone}</p>
            </div>
            <div class="delivery-info">
                <h4>TESLİMAT ADRESİ</h4>
                <p><strong>${order.customerInfo.fullName}</strong></p>
                <p>${order.customerInfo.address}</p>
                <p>${order.customerInfo.city} ${order.customerInfo.postalCode}</p>
                <p>Tel: ${order.customerInfo.phone}</p>
            </div>
        </div>
        
        <table class="invoice-table">
            <thead>
                <tr>
                    <th>Ürün Adı</th>
                    <th>Adet</th>
                    <th>Birim Fiyat</th>
                    <th>Toplam</th>
                </tr>
            </thead>
            <tbody>
                ${order.items.map(item => `
                    <tr>
                        <td>${item.name}</td>
                        <td>${item.quantity}</td>
                        <td>${item.price}₺</td>
                        <td>${item.price * item.quantity}₺</td>
                    </tr>
                `).join('')}
                <tr>
                    <td colspan="3"><strong>Ara Toplam</strong></td>
                    <td><strong>${order.subtotal}₺</strong></td>
                </tr>
                <tr>
                    <td colspan="3"><strong>Kargo</strong></td>
                    <td><strong>${order.shipping === 0 ? 'Ücretsiz' : order.shipping + '₺'}</strong></td>
                </tr>
            </tbody>
        </table>
        
        <div class="invoice-total">
            <p>GENEL TOPLAM: ${order.total}₺</p>
            <p style="font-size: 14px; margin-top: 10px;">Ödeme Yöntemi: ${order.paymentMethod} (**** ${order.cardLast4})</p>
        </div>
        
        <div style="margin-top: 30px; font-size: 12px; color: #666; text-align: center;">
            <p>Bu fatura elektronik ortamda oluşturulmuş olup yasal geçerliliği vardır.</p>
            <p>Kodlast Kozmetik - www.kodlast.com</p>
        </div>
    `;
    
    showModal('invoiceModal');
}

function downloadInvoice() {
    showToast('E-Fatura PDF olarak indirildi', 'success');
}

function printInvoice() {
    window.print();
}

// Admin Sipariş Yönetimi
function loadAdminOrders() {
    const ordersList = document.getElementById('adminOrdersList');
    
    if (orders.length === 0) {
        ordersList.innerHTML = `
            <div class="empty-state">
                <p>Henüz sipariş yok</p>
            </div>
        `;
    } else {
        ordersList.innerHTML = orders.map(order => `
            <div class="admin-order-item" data-status="${order.status}">
                <div class="admin-order-info">
                    <h5>#${order.id}</h5>
                    <p><strong>Müşteri:</strong> ${order.customerInfo ? order.customerInfo.fullName : 'Bilinmiyor'}</p>
                    <p><strong>Tarih:</strong> ${order.date} ${order.time || ''}</p>
                    <p><strong>Tutar:</strong> ${order.total}₺</p>
                    <p><strong>Durum:</strong> <span class="status-badge ${order.status}">${getStatusText(order.status)}</span></p>
                </div>
                <div class="admin-order-actions">
                    <button class="view-order-btn" onclick="viewOrderDetails('${order.id}')">
                        <i class="fas fa-eye"></i> Detay
                    </button>
                    ${order.needsApproval ? `
                        <button class="approve-order-btn" onclick="showOrderApproval('${order.id}')">
                            <i class="fas fa-check"></i> Onayla
                        </button>
                        <button class="reject-order-btn" onclick="rejectOrder('${order.id}')">
                            <i class="fas fa-times"></i> Reddet
                        </button>
                    ` : ''}
                    ${order.status === 'approved' ? `
                        <button class="prepare-order-btn" onclick="prepareOrder('${order.id}')">
                            <i class="fas fa-box"></i> Hazırla
                        </button>
                    ` : ''}
                    ${order.status === 'preparing' ? `
                        <button class="ship-order-btn" onclick="shipOrder('${order.id}')">
                            <i class="fas fa-truck"></i> Kargoya Ver
                        </button>
                    ` : ''}
                    ${order.status === 'shipped' ? `
                        <button class="deliver-order-btn" onclick="deliverOrder('${order.id}')">
                            <i class="fas fa-check-circle"></i> Teslim Edildi
                        </button>
                    ` : ''}
                </div>
            </div>
        `).join('');
    }
}

function filterOrders(status) {
    // Filter butonlarını güncelle
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
    
    // Siparişleri filtrele
    const orderItems = document.querySelectorAll('.admin-order-item');
    orderItems.forEach(item => {
        if (status === 'all' || item.dataset.status === status) {
            item.style.display = 'flex';
        } else {
            item.style.display = 'none';
        }
    });
}

function viewOrderDetails(orderId) {
    const order = orders.find(o => o.id === orderId);
    if (order) {
        generateInvoice(order);
    }
}

function showOrderApproval(orderId) {
    currentOrderForApproval = orderId;
    const order = orders.find(o => o.id === orderId);
    
    if (order) {
        const approvalContent = document.getElementById('orderApprovalContent');
        approvalContent.innerHTML = `
            <div class="order-approval-details">
                <h4>Sipariş Detayları</h4>
                <p><strong>Sipariş No:</strong> #${order.id}</p>
                <p><strong>Müşteri:</strong> ${order.customerInfo.fullName}</p>
                <p><strong>Telefon:</strong> ${order.customerInfo.phone}</p>
                <p><strong>Adres:</strong> ${order.customerInfo.address}, ${order.customerInfo.city}</p>
                <p><strong>Toplam Tutar:</strong> ${order.total}₺</p>
                
                <h5>Sipariş Edilen Ürünler:</h5>
                <ul>
                    ${order.items.map(item => `
                        <li>${item.name} x${item.quantity} - ${item.price * item.quantity}₺</li>
                    `).join('')}
                </ul>
                
                <div style="margin-top: 20px; padding: 15px; background: var(--surface-color); border-radius: 10px;">
                    <p><strong>Bu siparişi onaylamak istediğinizden emin misiniz?</strong></p>
                    <p>Onaylandıktan sonra müşteriye bilgilendirme SMS'i gönderilecek ve kargo süreci başlayacaktır.</p>
                </div>
            </div>
        `;
        
        showModal('orderApprovalModal');
    }
}

function approveOrder() {
    if (currentOrderForApproval) {
        const orderIndex = orders.findIndex(o => o.id === currentOrderForApproval);
        if (orderIndex > -1) {
            orders[orderIndex].status = 'approved';
            orders[orderIndex].needsApproval = false;
            orders[orderIndex].approvedDate = new Date().toLocaleDateString('tr-TR');
            orders[orderIndex].approvedTime = new Date().toLocaleTimeString('tr-TR');
            
            localStorage.setItem('orders', JSON.stringify(orders));
            
            closeModal('orderApprovalModal');
            showToast('Sipariş başarıyla onaylandı!', 'success');
            loadAdminOrders();
            
            // Müşteriye SMS gönderildi simülasyonu
            setTimeout(() => {
                showToast('Müşteriye bilgilendirme SMS\'i gönderildi', 'success');
            }, 1000);
        }
    }
}

function rejectOrder(orderId = null) {
    const targetOrderId = orderId || currentOrderForApproval;
    
    if (targetOrderId) {
        const orderIndex = orders.findIndex(o => o.id === targetOrderId);
        if (orderIndex > -1) {
            orders[orderIndex].status = 'rejected';
            orders[orderIndex].needsApproval = false;
            orders[orderIndex].rejectedDate = new Date().toLocaleDateString('tr-TR');
            orders[orderIndex].rejectedTime = new Date().toLocaleTimeString('tr-TR');
            
            localStorage.setItem('orders', JSON.stringify(orders));
            
            if (currentOrderForApproval) {
                closeModal('orderApprovalModal');
            }
            showToast('Sipariş reddedildi', 'warning');
            loadAdminOrders();
            
            // Müşteriye bilgilendirme SMS'i
            setTimeout(() => {
                showToast('Müşteriye bilgilendirme SMS\'i gönderildi', 'success');
            }, 1000);
        }
    }
}

// Sipariş Hazırlama
function prepareOrder(orderId) {
    const orderIndex = orders.findIndex(o => o.id === orderId);
    if (orderIndex > -1) {
        orders[orderIndex].status = 'preparing';
        orders[orderIndex].preparingDate = new Date().toLocaleDateString('tr-TR');
        orders[orderIndex].preparingTime = new Date().toLocaleTimeString('tr-TR');
        
        localStorage.setItem('orders', JSON.stringify(orders));
        showToast('Sipariş hazırlanmaya başlandı', 'success');
        loadAdminOrders();
    }
}

// Kargoya Verme
function shipOrder(orderId) {
    const orderIndex = orders.findIndex(o => o.id === orderId);
    if (orderIndex > -1) {
        orders[orderIndex].status = 'shipped';
        orders[orderIndex].shippedDate = new Date().toLocaleDateString('tr-TR');
        orders[orderIndex].shippedTime = new Date().toLocaleTimeString('tr-TR');
        orders[orderIndex].trackingNumber = 'TRK' + Math.random().toString(36).substr(2, 9).toUpperCase();
        
        localStorage.setItem('orders', JSON.stringify(orders));
        showToast(`Sipariş kargoya verildi. Takip No: ${orders[orderIndex].trackingNumber}`, 'success');
        loadAdminOrders();
    }
}

// Teslim Edildi
function deliverOrder(orderId) {
    const orderIndex = orders.findIndex(o => o.id === orderId);
    if (orderIndex > -1) {
        orders[orderIndex].status = 'delivered';
        orders[orderIndex].deliveredDate = new Date().toLocaleDateString('tr-TR');
        orders[orderIndex].deliveredTime = new Date().toLocaleTimeString('tr-TR');
        
        localStorage.setItem('orders', JSON.stringify(orders));
        showToast('Sipariş teslim edildi olarak işaretlendi', 'success');
        loadAdminOrders();
    }
}

// Sipariş İşlemleri
function updateOrdersDisplay() {
    const ordersList = document.getElementById('ordersList');
    
    if (orders.length === 0) {
        ordersList.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-truck"></i>
                <p>Henüz siparişiniz yok</p>
                <small>İlk siparişinizi vererek alışverişe başlayın</small>
            </div>
        `;
    } else {
        ordersList.innerHTML = orders.map(order => `
            <div class="order-item">
                <div class="order-header">
                    <div class="order-info">
                        <h5>#${order.id}</h5>
                        <div class="order-date">${order.date}</div>
                    </div>
                    <span class="order-status ${order.status}">${getStatusText(order.status)}</span>
                </div>
                <div class="order-products">
                    ${order.items.map(item => `
                        <div class="order-product">
                            <img src="${item.image}" alt="${item.name}">
                            <div class="order-product-info">
                                <span>${item.name}</span>
                                <span>${item.price}₺ x${item.quantity}</span>
                            </div>
                        </div>
                    `).join('')}
                </div>
                <div class="order-actions">
                    <button class="order-btn track-btn" onclick="trackOrder('${order.id}')">
                        <i class="fas fa-truck"></i> Kargo Takip
                    </button>
                    <button class="order-btn reorder-btn" onclick="reorder('${order.id}')">
                        <i class="fas fa-redo"></i> Tekrar Sipariş Ver
                    </button>
                </div>
            </div>
        `).join('');
    }
}

function getStatusText(status) {
    const statusTexts = {
        'pending': 'Beklemede',
        'approved': 'Onaylandı',
        'preparing': 'Hazırlanıyor',
        'shipped': 'Kargoda',
        'delivered': 'Teslim Edildi',
        'rejected': 'Reddedildi'
    };
    return statusTexts[status] || status;
}

function trackOrder(orderId) {
    document.getElementById('trackingNumber').textContent = orderId;
    showModal('trackingModal');
}

function reorder(orderId) {
    const order = orders.find(o => o.id === orderId);
    if (order) {
        order.items.forEach(item => {
            const existingIndex = cart.findIndex(cartItem => cartItem.name === item.name);
            if (existingIndex > -1) {
                cart[existingIndex].quantity += item.quantity;
            } else {
                cart.push({...item});
            }
        });
        localStorage.setItem('cart', JSON.stringify(cart));
        updateCartCount();
        showToast('Ürünler sepete eklendi', 'success');
    }
}

// Yorum ve Puanlama Sistemi
function setRating(rating) {
    // Ürün teslim edilmemişse puanlama yapmasını engelle
    if (!isProductDelivered()) {
        showToast('Ürünü teslim aldıktan sonra puan verebilirsiniz', 'error');
        return;
    }
    
    currentRating = rating;
    const stars = document.querySelectorAll('#starRating i');
    stars.forEach((star, index) => {
        if (index < rating) {
            star.className = 'fas fa-star active';
        } else {
            star.className = 'far fa-star';
        }
    });
}

// Ürünün teslim edilip edilmediğini kontrol et
function isProductDelivered() {
    if (!currentProduct) return false;
    
    // Siparişlerde bu ürünü ara
    for (let order of orders) {
        // Ürün bu siparişte var mı?
        const hasProduct = order.items.some(item => item.name === currentProduct.name);
        
        if (hasProduct) {
            // Ürün teslim edilmiş mi?
            if (order.status === 'delivered') {
                return true;
            }
        }
    }
    
    return false;
}

// Yorum formunu güncelle (teslim durumuna göre)
function updateReviewFormState() {
    const reviewForm = document.getElementById('reviewForm');
    const submitBtn = document.querySelector('.submit-review-btn');
    const starRating = document.getElementById('starRating');
    const reviewText = document.getElementById('reviewText');
    
    if (!reviewForm) return;
    
    if (isProductDelivered()) {
        // Ürün teslim edilmişse formu aktif et
        reviewForm.style.opacity = '1';
        reviewForm.style.pointerEvents = 'auto';
        submitBtn.disabled = false;
        starRating.style.opacity = '1';
        reviewText.disabled = false;
        
        // Uyarı mesajını kaldır
        const warningMsg = reviewForm.querySelector('.delivery-warning');
        if (warningMsg) {
            warningMsg.remove();
        }
    } else {
        // Ürün teslim edilmemişse formu devre dışı bırak
        reviewForm.style.opacity = '0.5';
        reviewForm.style.pointerEvents = 'none';
        submitBtn.disabled = true;
        starRating.style.opacity = '0.5';
        reviewText.disabled = true;
        
        // Uyarı mesajı ekle (eğer yoksa)
        if (!reviewForm.querySelector('.delivery-warning')) {
            const warningDiv = document.createElement('div');
            warningDiv.className = 'delivery-warning';
            warningDiv.style.cssText = `
                background: #fff3cd;
                border: 1px solid #ffc107;
                color: #856404;
                padding: 12px 15px;
                border-radius: 8px;
                margin-bottom: 15px;
                font-size: 14px;
                display: flex;
                align-items: center;
                gap: 10px;
            `;
            warningDiv.innerHTML = `
                <i class="fas fa-info-circle"></i>
                <span>Ürünü teslim aldıktan sonra yorum yapabilirsiniz</span>
            `;
            reviewForm.insertBefore(warningDiv, reviewForm.firstChild);
        }
    }
}

function submitReview() {
    if (!currentUser) {
        showLogin();
        return;
    }
    
    // Ürünün teslim edilip edilmediğini kontrol et
    if (!isProductDelivered()) {
        showToast('Ürünü teslim aldıktan sonra yorum yapabilirsiniz', 'error');
        return;
    }
    
    const reviewText = document.getElementById('reviewText').value.trim();
    
    if (currentRating === 0) {
        showToast('Lütfen bir puan verin', 'error');
        return;
    }
    
    if (!reviewText) {
        showToast('Lütfen yorumunuzu yazın', 'error');
        return;
    }
    
    // Yorum nesnesini oluştur
    const newReviewObj = {
        id: 'REV' + Date.now(),
        productName: currentProduct.name,
        username: currentUser.username,
        rating: currentRating,
        text: reviewText,
        date: new Date().toLocaleDateString('tr-TR'),
        time: new Date().toLocaleTimeString('tr-TR'),
        status: 'pending', // pending, approved, rejected
        complaints: 0,
        helpful: 0,
        isSpam: false,
        isFlagged: false
    };
    
    // allReviews'e ekle
    allReviews.push(newReviewObj);
    localStorage.setItem('allReviews', JSON.stringify(allReviews));
    
    // Yorum ekle (UI'da)
    const reviewsList = document.getElementById('reviewsList');
    const newReview = document.createElement('div');
    newReview.className = 'review-item';
    newReview.innerHTML = `
        <div class="review-header">
            <div class="reviewer-info">
                <div class="reviewer-avatar">${currentUser.username.charAt(0).toUpperCase()}</div>
                <div class="reviewer-details">
                    <h6>${currentUser.username}</h6>
                    <div class="review-stars">
                        ${'<i class="fas fa-star"></i>'.repeat(currentRating)}
                        ${'<i class="far fa-star"></i>'.repeat(5 - currentRating)}
                    </div>
                </div>
            </div>
            <span class="review-date">Şimdi</span>
        </div>
        <p class="review-text">${reviewText}</p>
        <div class="review-actions">
            <button class="review-like" onclick="likeReview(this)">
                <i class="far fa-thumbs-up"></i> Yararlı (0)
            </button>
        </div>
    `;
    
    reviewsList.insertBefore(newReview, reviewsList.firstChild);
    
    // Formu temizle
    document.getElementById('reviewText').value = '';
    setRating(0);
    
    showToast('Yorumunuz eklendi ve onay beklemektedir', 'success');
}

function likeReview(button) {
    const currentText = button.textContent;
    const currentCount = parseInt(currentText.match(/\d+/)[0]);
    const newCount = currentCount + 1;
    button.innerHTML = `<i class="fas fa-thumbs-up"></i> Yararlı (${newCount})`;
    button.style.color = 'var(--primary-color)';
    button.onclick = null; // Tekrar tıklanmasını engelle
}

function showProductReviews() {
    const reviewsSection = document.getElementById('productReviews');
    reviewsSection.scrollIntoView({ behavior: 'smooth' });
}

// ============ ADMIN YORUM YÖNETİM SİSTEMİ ============

// Admin paneline girdiğinde yorum verilerini yükle
function loadReviewsData() {
    updateReviewsStats();
    loadReviewsList('all');
}

// Yorum istatistiklerini güncelle
function updateReviewsStats() {
    const totalReviews = allReviews.length;
    const pendingReviews = allReviews.filter(r => r.status === 'pending').length;
    const complaintReviews = allReviews.filter(r => r.complaints > 0).length;
    const avgRating = allReviews.length > 0 
        ? (allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length).toFixed(1)
        : 0;
    
    document.getElementById('totalReviewsCount').textContent = totalReviews;
    document.getElementById('pendingReviewsCount').textContent = pendingReviews;
    document.getElementById('complaintReviewsCount').textContent = complaintReviews;
    document.getElementById('avgRatingCount').textContent = avgRating;
}

// Yorumları filtrele
function filterReviews(filterType) {
    currentReviewFilter = filterType;
    
    // Aktif buton stilini güncelle
    document.querySelectorAll('.review-filters .filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.closest('.filter-btn').classList.add('active');
    
    loadReviewsList(filterType);
}

// Yorum listesini yükle
function loadReviewsList(filterType) {
    const reviewsList = document.getElementById('adminReviewsList');
    let filteredReviews = allReviews;
    
    // Filtreleme yap
    switch(filterType) {
        case 'pending':
            filteredReviews = allReviews.filter(r => r.status === 'pending');
            break;
        case 'approved':
            filteredReviews = allReviews.filter(r => r.status === 'approved');
            break;
        case 'rejected':
            filteredReviews = allReviews.filter(r => r.status === 'rejected');
            break;
        case 'complaint':
            filteredReviews = allReviews.filter(r => r.complaints > 0);
            break;
        case 'low-rating':
            filteredReviews = allReviews.filter(r => r.rating <= 2);
            break;
    }
    
    // Sıralama: En yeni önce
    filteredReviews.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    if (filteredReviews.length === 0) {
        reviewsList.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-inbox"></i>
                <p>Yorum bulunamadı</p>
            </div>
        `;
        return;
    }
    
    reviewsList.innerHTML = filteredReviews.map(review => `
        <div class="admin-review-item" data-review-id="${review.id}">
            <div class="review-header-admin">
                <div class="review-meta">
                    <div class="reviewer-info-admin">
                        <span class="reviewer-name">${review.username}</span>
                        <span class="review-product">${review.productName}</span>
                    </div>
                    <div class="review-rating">
                        ${'<i class="fas fa-star"></i>'.repeat(review.rating)}
                        ${'<i class="far fa-star"></i>'.repeat(5 - review.rating)}
                    </div>
                </div>
                <div class="review-status">
                    <span class="status-badge ${review.status}">
                        ${getReviewStatusText(review.status)}
                    </span>
                    ${review.complaints > 0 ? `<span class="complaint-badge"><i class="fas fa-flag"></i> ${review.complaints}</span>` : ''}
                </div>
            </div>
            
            <div class="review-content-admin">
                <p class="review-text">${review.text}</p>
                <div class="review-meta-info">
                    <span class="review-date"><i class="fas fa-calendar"></i> ${review.date} ${review.time}</span>
                    <span class="review-helpful"><i class="fas fa-thumbs-up"></i> ${review.helpful}</span>
                </div>
            </div>
            
            <div class="review-actions-admin">
                ${review.status === 'pending' ? `
                    <button class="admin-btn approve" onclick="approveReview('${review.id}')">
                        <i class="fas fa-check"></i> Onayla
                    </button>
                    <button class="admin-btn reject" onclick="rejectReview('${review.id}')">
                        <i class="fas fa-times"></i> Reddet
                    </button>
                ` : ''}
                <button class="admin-btn edit" onclick="editReview('${review.id}')">
                    <i class="fas fa-edit"></i> Düzenle
                </button>
                <button class="admin-btn delete" onclick="deleteReview('${review.id}')">
                    <i class="fas fa-trash"></i> Sil
                </button>
                <button class="admin-btn flag" onclick="flagReview('${review.id}')">
                    <i class="fas fa-flag"></i> Şikayet
                </button>
            </div>
        </div>
    `).join('');
}

// Yorum durumu metni
function getReviewStatusText(status) {
    const statusMap = {
        'pending': 'Onay Bekleyen',
        'approved': 'Onaylı',
        'rejected': 'Reddedilen'
    };
    return statusMap[status] || status;
}

// Yorum onayla
function approveReview(reviewId) {
    const review = allReviews.find(r => r.id === reviewId);
    if (review) {
        review.status = 'approved';
        localStorage.setItem('allReviews', JSON.stringify(allReviews));
        loadReviewsList(currentReviewFilter);
        updateReviewsStats();
        showToast('Yorum onaylandı', 'success');
    }
}

// Yorum reddet
function rejectReview(reviewId) {
    const review = allReviews.find(r => r.id === reviewId);
    if (review) {
        review.status = 'rejected';
        localStorage.setItem('allReviews', JSON.stringify(allReviews));
        loadReviewsList(currentReviewFilter);
        updateReviewsStats();
        showToast('Yorum reddedildi', 'success');
    }
}

// Yorum düzenle
function editReview(reviewId) {
    const review = allReviews.find(r => r.id === reviewId);
    if (!review) return;
    
    const newText = prompt('Yorum metnini düzenleyin:', review.text);
    if (newText && newText.trim()) {
        review.text = newText.trim();
        localStorage.setItem('allReviews', JSON.stringify(allReviews));
        loadReviewsList(currentReviewFilter);
        showToast('Yorum güncellendi', 'success');
    }
}

// Yorum sil
function deleteReview(reviewId) {
    if (confirm('Bu yorumu silmek istediğinizden emin misiniz?')) {
        allReviews = allReviews.filter(r => r.id !== reviewId);
        localStorage.setItem('allReviews', JSON.stringify(allReviews));
        loadReviewsList(currentReviewFilter);
        updateReviewsStats();
        showToast('Yorum silindi', 'success');
    }
}

// Yorum şikayet et
function flagReview(reviewId) {
    const review = allReviews.find(r => r.id === reviewId);
    if (review) {
        review.complaints += 1;
        localStorage.setItem('allReviews', JSON.stringify(allReviews));
        loadReviewsList(currentReviewFilter);
        updateReviewsStats();
        showToast('Yorum şikayet edildi', 'success');
    }
}

// Admin Panel İşlemleri
function showAdminTab(tabName) {
    // Mevcut aktif tab'ı geçmişe ekle
    const currentActiveTab = document.querySelector('.admin-tab-content.active');
    if (currentActiveTab && currentActiveTab.id !== `${tabName}-tab`) {
        const currentTabName = currentActiveTab.id.replace('-tab', '');
        adminTabHistory.push(currentTabName);
    }
    
    // Tüm tab butonlarından active sınıfını kaldır
    document.querySelectorAll('.admin-tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Tüm tab içeriklerini gizle
    document.querySelectorAll('.admin-tab-content').forEach(content => {
        content.classList.remove('active');
    });
    
    // Seçilen tab butonunu aktif et
    document.querySelector(`[onclick="showAdminTab('${tabName}')"]`).classList.add('active');
    
    // Seçilen tab içeriğini aktif et
    const tabId = `${tabName}-tab`;
    const tabContent = document.getElementById(tabId);
    if (tabContent) {
        tabContent.classList.add('active');
    }
    
    // Tab'a göre veri yükle
    if (tabName === 'orders') {
        loadAdminOrders();
    } else if (tabName === 'shipping') {
        loadShippingData();
    } else if (tabName === 'reviews') {
        loadReviewsData();
    }
}

// Kargo Yönetimi
function loadShippingData() {
    const shippingList = document.getElementById('shippingList');
    const shippingOrders = orders.filter(order => order.status !== 'pending');
    
    if (shippingOrders.length === 0) {
        shippingList.innerHTML = `
            <div class="empty-state">
                <p>Kargo bekleyen sipariş yok</p>
            </div>
        `;
    } else {
        shippingList.innerHTML = shippingOrders.map(order => `
            <div class="shipping-item" data-status="${order.status}">
                <div class="shipping-header">
                    <div class="shipping-info">
                        <h5>#${order.id}</h5>
                        <p><strong>Müşteri:</strong> ${order.customerInfo ? order.customerInfo.fullName : 'Bilinmiyor'}</p>
                        <p><strong>Adres:</strong> ${order.customerInfo ? order.customerInfo.address + ', ' + order.customerInfo.city : 'Bilinmiyor'}</p>
                        <p><strong>Telefon:</strong> ${order.customerInfo ? order.customerInfo.phone : 'Bilinmiyor'}</p>
                    </div>
                    <div class="shipping-status">
                        <span class="order-status ${order.status}">${getStatusText(order.status)}</span>
                        <p><strong>Tutar:</strong> ${order.total}₺</p>
                    </div>
                </div>
                <div class="shipping-actions">
                    <button class="admin-btn" onclick="updateShippingStatus('${order.id}', 'shipped')">
                        <i class="fas fa-truck"></i> Kargoya Ver
                    </button>
                    <button class="admin-btn" onclick="generateShippingLabel('${order.id}')">
                        <i class="fas fa-print"></i> Etiket Yazdır
                    </button>
                    <button class="admin-btn" onclick="updateShippingStatus('${order.id}', 'delivered')">
                        <i class="fas fa-check"></i> Teslim Edildi
                    </button>
                </div>
            </div>
        `).join('');
    }
}

function filterShipping(status) {
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
    
    const shippingItems = document.querySelectorAll('.shipping-item');
    shippingItems.forEach(item => {
        if (status === 'all' || item.dataset.status === status) {
            item.style.display = 'block';
        } else {
            item.style.display = 'none';
        }
    });
}

function updateShippingStatus(orderId, newStatus) {
    const orderIndex = orders.findIndex(o => o.id === orderId);
    if (orderIndex > -1) {
        orders[orderIndex].status = newStatus;
        orders[orderIndex].lastUpdated = new Date().toLocaleString('tr-TR');
        localStorage.setItem('orders', JSON.stringify(orders));
        
        showToast(`Sipariş durumu güncellendi: ${getStatusText(newStatus)}`, 'success');
        loadShippingData();
    }
}

function generateShippingLabel(orderId) {
    showToast(`#${orderId} için kargo etiketi oluşturuluyor...`, 'success');
    setTimeout(() => {
        showToast('Kargo etiketi yazdırıldı', 'success');
    }, 1500);
}

function bulkShipOrders() {
    showToast('Seçilen siparişler kargoya verildi', 'success');
}

function generateShippingLabels() {
    showToast('Kargo etiketleri yazdırılıyor...', 'success');
}

function exportShippingData() {
    showToast('Kargo verileri dışa aktarıldı', 'success');
}

// Fatura Yönetimi
function loadInvoicesData() {
    const invoicesList = document.getElementById('invoicesList');
    
    if (orders.length === 0) {
        invoicesList.innerHTML = `
            <div class="empty-state">
                <p>Henüz fatura yok</p>
            </div>
        `;
    } else {
        invoicesList.innerHTML = orders.map(order => `
            <div class="invoice-item" data-status="${order.status === 'delivered' ? 'paid' : 'pending'}">
                <div class="invoice-header">
                    <div class="invoice-info">
                        <h5>Fatura #${order.id}</h5>
                        <p><strong>Müşteri:</strong> ${order.customerInfo ? order.customerInfo.fullName : 'Bilinmiyor'}</p>
                        <p><strong>Tarih:</strong> ${order.date}</p>
                        <p><strong>Tutar:</strong> ${order.total}₺</p>
                    </div>
                    <div class="invoice-status">
                        <span class="invoice-status-badge ${order.status === 'delivered' ? 'paid' : 'pending'}">
                            ${order.status === 'delivered' ? 'Ödendi' : 'Beklemede'}
                        </span>
                    </div>
                </div>
                <div class="invoice-actions">
                    <button class="admin-btn" onclick="viewInvoice('${order.id}')">
                        <i class="fas fa-eye"></i> Görüntüle
                    </button>
                    <button class="admin-btn" onclick="downloadInvoicePDF('${order.id}')">
                        <i class="fas fa-download"></i> PDF İndir
                    </button>
                    <button class="admin-btn" onclick="sendInvoiceEmail('${order.id}')">
                        <i class="fas fa-envelope"></i> E-posta Gönder
                    </button>
                </div>
            </div>
        `).join('');
    }
}

function filterInvoices(status) {
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
    
    const invoiceItems = document.querySelectorAll('.invoice-item');
    invoiceItems.forEach(item => {
        if (status === 'all' || item.dataset.status === status) {
            item.style.display = 'block';
        } else {
            item.style.display = 'none';
        }
    });
}

function viewInvoice(orderId) {
    const order = orders.find(o => o.id === orderId);
    if (order) {
        generateInvoice(order);
    }
}

function downloadInvoicePDF(orderId) {
    showToast(`Fatura #${orderId} PDF olarak indiriliyor...`, 'success');
}

function sendInvoiceEmail(orderId) {
    showToast(`Fatura #${orderId} e-posta ile gönderildi`, 'success');
}

// Müşteri Yönetimi
function loadCustomersData() {
    const customersList = document.getElementById('customersList');
    
    // Örnek müşteri verileri
    const customers = [
        { id: 1, name: 'Mustafa K.', email: 'mustafa@example.com', phone: '+90 555 123 4567', orders: 5, totalSpent: 1250, lastOrder: '2 gün önce', status: 'active' },
        { id: 2, name: 'Süleyman Y.', email: 'suleyman@example.com', phone: '+90 555 234 5678', orders: 3, totalSpent: 890, lastOrder: '1 hafta önce', status: 'active' },
        { id: 3, name: 'Ayşe M.', email: 'ayse@example.com', phone: '+90 555 345 6789', orders: 8, totalSpent: 2150, lastOrder: '3 gün önce', status: 'active' },
        { id: 4, name: 'Mehmet T.', email: 'mehmet@example.com', phone: '+90 555 456 7890', orders: 2, totalSpent: 450, lastOrder: '2 hafta önce', status: 'inactive' }
    ];
    
    customersList.innerHTML = customers.map(customer => `
        <div class="customer-item">
            <div class="customer-header">
                <div class="customer-info">
                    <h5>${customer.name}</h5>
                    <p><strong>E-posta:</strong> ${customer.email}</p>
                    <p><strong>Telefon:</strong> ${customer.phone}</p>
                </div>
                <div class="customer-stats">
                    <span class="customer-status ${customer.status}">${customer.status === 'active' ? 'Aktif' : 'Pasif'}</span>
                    <p><strong>Sipariş:</strong> ${customer.orders}</p>
                    <p><strong>Toplam:</strong> ${customer.totalSpent}₺</p>
                    <p><strong>Son:</strong> ${customer.lastOrder}</p>
                </div>
            </div>
            <div class="customer-actions">
                <button class="admin-btn" onclick="viewCustomerDetail(${customer.id})">
                    <i class="fas fa-eye"></i> Detay
                </button>
                <button class="admin-btn" onclick="sendCustomerEmail(${customer.id})">
                    <i class="fas fa-envelope"></i> E-posta
                </button>
                <button class="admin-btn" onclick="toggleCustomerStatus(${customer.id})">
                    <i class="fas fa-user-${customer.status === 'active' ? 'slash' : 'check'}"></i> 
                    ${customer.status === 'active' ? 'Pasifleştir' : 'Aktifleştir'}
                </button>
            </div>
        </div>
    `).join('');
}

function viewCustomerDetail(customerId) {
    showToast(`Müşteri #${customerId} detayları görüntüleniyor`, 'success');
}

function sendCustomerEmail(customerId) {
    showToast(`Müşteri #${customerId}'ye e-posta gönderildi`, 'success');
}

function toggleCustomerStatus(customerId) {
    showToast(`Müşteri #${customerId} durumu güncellendi`, 'success');
}

// Analitik
function loadAnalyticsData() {
    // Basit grafik simülasyonu
    showToast('Analitik verileri yükleniyor...', 'success');
    
    const topProducts = document.getElementById('topProducts');
    const topProductsData = [
        { name: 'Vitamin C Serum', sales: 156, revenue: '37,440₺' },
        { name: 'Nemlendirici Krem', sales: 142, revenue: '21,726₺' },
        { name: 'Mat Fondöten', sales: 128, revenue: '28,160₺' },
        { name: 'Hyaluronik Asit', sales: 98, revenue: '16,268₺' },
        { name: 'Retinol Serum', sales: 87, revenue: '19,488₺' }
    ];
    
    topProducts.innerHTML = topProductsData.map((product, index) => `
        <div class="top-product-item">
            <div class="product-rank">#${index + 1}</div>
            <div class="product-info">
                <h6>${product.name}</h6>
                <p>${product.sales} satış - ${product.revenue}</p>
            </div>
            <div class="product-trend">
                <i class="fas fa-arrow-up" style="color: #27ae60;"></i>
            </div>
        </div>
    `).join('');
}

function changePeriod(period) {
    document.querySelectorAll('.period-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
    
    showToast(`${period === 'week' ? 'Bu hafta' : period === 'month' ? 'Bu ay' : 'Bu yıl'} verileri yükleniyor...`, 'success');
}

// Ayarlar
function saveSettings() {
    const storeName = document.getElementById('storeName').value;
    const storeDescription = document.getElementById('storeDescription').value;
    const storeEmail = document.getElementById('storeEmail').value;
    const storePhone = document.getElementById('storePhone').value;
    
    // Ayarları localStorage'a kaydet
    const settings = {
        storeName,
        storeDescription,
        storeEmail,
        storePhone,
        freeShippingLimit: document.getElementById('freeShippingLimit').value,
        shippingCost: document.getElementById('shippingCost').value,
        shippingCompany: document.getElementById('shippingCompany').value
    };
    
    localStorage.setItem('storeSettings', JSON.stringify(settings));
    showToast('Ayarlar başarıyla kaydedildi', 'success');
}

function resetSettings() {
    if (confirm('Tüm ayarları varsayılan değerlere döndürmek istediğinizden emin misiniz?')) {
        localStorage.removeItem('storeSettings');
        showToast('Ayarlar varsayılan değerlere döndürüldü', 'success');
        
        // Formu varsayılan değerlerle doldur
        document.getElementById('storeName').value = 'Kodlast Kozmetik';
        document.getElementById('storeDescription').value = 'En kaliteli kozmetik ürünleri ile güzelliğinizi keşfedin.';
        document.getElementById('storeEmail').value = 'info@kodlast.com';
        document.getElementById('storePhone').value = '0850 123 45 67';
        document.getElementById('freeShippingLimit').value = '150';
        document.getElementById('shippingCost').value = '15';
        document.getElementById('shippingCompany').value = 'aras';
    }
}

function loadAdminProducts() {
    const productsList = document.getElementById('adminProductsList');
    // Basit ürün listesi gösterimi
    productsList.innerHTML = `
        <div class="admin-product-item">
            <span>Nemlendirici Krem - 153₺</span>
            <button class="admin-btn" style="padding: 5px 10px; font-size: 12px;">
                <i class="fas fa-edit"></i> Düzenle
            </button>
        </div>
        <div class="admin-product-item">
            <span>Mat Fondöten - 220₺</span>
            <button class="admin-btn" style="padding: 5px 10px; font-size: 12px;">
                <i class="fas fa-edit"></i> Düzenle
            </button>
        </div>
    `;
}



function addNewProduct() {
    const name = document.getElementById('productNameInput').value.trim();
    const description = document.getElementById('productDescInput').value.trim();
    const price = document.getElementById('productPriceInput').value;
    const discount = document.getElementById('productDiscountInput').value || 0;
    const image = document.getElementById('productImageInput').value.trim();
    const category = document.getElementById('productCategoryInput').value;
    
    if (!name || !description || !price || !category) {
        showToast('Lütfen tüm gerekli alanları doldurun', 'error');
        return;
    }
    
    showToast('Ürün başarıyla eklendi', 'success');
    
    // Formu temizle
    document.getElementById('productNameInput').value = '';
    document.getElementById('productDescInput').value = '';
    document.getElementById('productPriceInput').value = '';
    document.getElementById('productDiscountInput').value = '';
    document.getElementById('productImageInput').value = '';
    document.getElementById('productCategoryInput').value = '';
    
    loadAdminProducts();
}

// Kategori İşlemleri
function loadCategories() {
    // Kategoriler zaten HTML'de tanımlı, gerekirse dinamik yükleme yapılabilir
}

function showCategoryDetail(categoryId) {
    // Kategori detayını panel geçmişine ekle
    if (currentPanel && !panelHistory.includes(currentPanel)) {
        panelHistory.push(currentPanel);
    }
    
    const categoryDetailPanel = document.querySelector('.category-detail-panel');
    const categoryDetailTitle = document.getElementById('categoryDetailTitle');
    
    // Kategori başlığını güncelle
    const categoryNames = {
        'skincare': 'Cilt Bakımı Ürünleri',
        'makeup': 'Makyaj Ürünleri',
        'hair': 'Saç Bakımı Ürünleri',
        'fragrance': 'Parfüm Ürünleri',
        'body': 'Vücut Bakımı Ürünleri',
        'sun': 'Güneş Bakımı Ürünleri'
    };
    
    categoryDetailTitle.textContent = categoryNames[categoryId] || 'Kategori Ürünleri';
    
    // Kategori ürünlerini yükle
    loadCategoryProducts(categoryId);
    
    // Detay panelini göster
    categoryDetailPanel.classList.add('active');
    
    // Mevcut panel durumunu güncelle (ama ana panel değiştirme)
    // currentPanel değişmez çünkü hala categoriesPanel içindeyiz
}

function showCategoryFromMenu(categoryId) {
    // Hamburger menüden kategori seçildiğinde
    // Panel menüsünü kapat
    document.getElementById('panelMenu').classList.remove('active');
    document.querySelector('.hamburger-menu').classList.remove('active');
    
    // Tüm panelleri kapat
    closeAllPanels();
    
    // Ürünler panelini aç
    const panel = document.getElementById('productsPanel');
    if (panel) {
        panel.classList.add('active');
        currentPanel = 'productsPanel';
        
        // Overlay'i göster
        document.getElementById('overlay').classList.add('active');
    }
    
    // Kategori ürünlerini yükle ve göster
    setTimeout(() => {
        loadCategoryProducts(categoryId);
        
        // Ürünler panelinin başlığını güncelle
        const panelHeader = document.querySelector('#productsPanel .panel-header h3');
        const categoryNames = {
            'skincare': 'Cilt Bakımı',
            'makeup': 'Makyaj',
            'hair': 'Saç Bakımı',
            'fragrance': 'Parfüm',
            'body': 'Vücut Bakımı',
            'sun': 'Güneş Bakımı'
        };
        
        if (panelHeader) {
            panelHeader.textContent = categoryNames[categoryId] || 'Ürünler';
        }
    }, 100);
}

function hideCategoryDetail() {
    const categoryDetailPanel = document.querySelector('.category-detail-panel');
    categoryDetailPanel.classList.remove('active');
    
    // Seçilen ürün detayını gizle
    const selectedProductDetail = document.getElementById('selectedProductDetail');
    if (selectedProductDetail) {
        selectedProductDetail.style.display = 'none';
    }
}

function loadCategoryProducts(categoryId) {
    // Tüm ürünler
    const allProducts = {
        'skincare': [
            { name: 'Nemlendirici Krem', price: 153, originalPrice: 180, discount: 15, image: 'https://via.placeholder.com/150x150/f8bbd9/ffffff?text=Krem', description: 'Hyaluronik asitli yoğun nemlendirici' },
            { name: 'Temizleme Jeli', price: 65, image: 'https://via.placeholder.com/150x150/f8bbd9/ffffff?text=Jel', description: 'Nazik temizleme jeli' },
            { name: 'Vitamin C Serum', price: 240, originalPrice: 320, discount: 25, image: 'https://via.placeholder.com/150x150/e879f9/ffffff?text=Serum', description: 'Aydınlatıcı vitamin C serumu' },
            { name: 'Göz Kremi', price: 135, originalPrice: 150, discount: 10, image: 'https://via.placeholder.com/150x150/f8bbd9/ffffff?text=Göz+Kremi', description: 'Yaşlanma karşıtı göz kremi' },
            { name: 'Retinol Serum', price: 224, originalPrice: 280, discount: 20, image: 'https://via.placeholder.com/150x150/f8bbd9/ffffff?text=Retinol', description: 'Yaşlanma karşıtı retinol serumu' },
            { name: 'Hyaluronik Asit', price: 166, originalPrice: 195, discount: 15, image: 'https://via.placeholder.com/150x150/e879f9/ffffff?text=HA', description: 'Yoğun nemlendirici serum' },
            { name: 'Niacinamide Serum', price: 165, image: 'https://via.placeholder.com/150x150/f8bbd9/ffffff?text=Niacinamide', description: 'Gözenek küçültücü serum' },
            { name: 'Micellar Su', price: 85, image: 'https://via.placeholder.com/150x150/f8bbd9/ffffff?text=Micellar', description: 'Nazik makyaj temizleyici' },
            { name: 'Yüz Maskesi', price: 106, originalPrice: 125, discount: 15, image: 'https://via.placeholder.com/150x150/e879f9/ffffff?text=Maske', description: 'Nemlendirici kil maskesi' },
            { name: 'Toner', price: 86, originalPrice: 95, discount: 10, image: 'https://via.placeholder.com/150x150/f8bbd9/ffffff?text=Toner', description: 'Dengeleyici yüz toneri' },
            { name: 'Peeling', price: 92, originalPrice: 115, discount: 20, image: 'https://via.placeholder.com/150x150/e879f9/ffffff?text=Peeling', description: 'Nazik yüz peelingi' }
        ],
        'makeup': [
            { name: 'Mat Fondöten', price: 220, image: 'https://via.placeholder.com/150x150/e879f9/ffffff?text=Fondöten', description: 'Tam kapatıcılık sunan mat fondöten' },
            { name: 'Mat Ruj', price: 76, originalPrice: 95, discount: 20, image: 'https://via.placeholder.com/150x150/f8bbd9/ffffff?text=Ruj', description: 'Uzun süre kalıcı mat ruj' },
            { name: 'Maskara', price: 85, image: 'https://via.placeholder.com/150x150/e879f9/ffffff?text=Maskara', description: 'Hacim veren siyah maskara' },
            { name: 'Kapatıcı', price: 94, originalPrice: 125, discount: 25, image: 'https://via.placeholder.com/150x150/e879f9/ffffff?text=Kapatıcı', description: 'Tam kapatıcılık sunan kapatıcı' },
            { name: 'Pudra', price: 110, image: 'https://via.placeholder.com/150x150/f8bbd9/ffffff?text=Pudra', description: 'Matlaştırıcı kompakt pudra' },
            { name: 'Eyeliner', price: 60, originalPrice: 75, discount: 20, image: 'https://via.placeholder.com/150x150/e879f9/ffffff?text=Eyeliner', description: 'Su geçirmez siyah eyeliner' },
            { name: 'Kaş Kalemi', price: 85, image: 'https://via.placeholder.com/150x150/f8bbd9/ffffff?text=Kaş', description: 'Doğal görünümlü kaş kalemi' },
            { name: 'Allık', price: 81, originalPrice: 95, discount: 15, image: 'https://via.placeholder.com/150x150/e879f9/ffffff?text=Allık', description: 'Doğal pembe allık' },
            { name: 'Highlighter', price: 84, originalPrice: 120, discount: 30, image: 'https://via.placeholder.com/150x150/f8bbd9/ffffff?text=Highlighter', description: 'Aydınlatıcı highlighter' },
            { name: 'Bronzer', price: 135, image: 'https://via.placeholder.com/150x150/e879f9/ffffff?text=Bronzer', description: 'Doğal bronzlaştırıcı' },
            { name: 'Primer', price: 116, originalPrice: 145, discount: 20, image: 'https://via.placeholder.com/150x150/f8bbd9/ffffff?text=Primer', description: 'Makyaj bazı primer' },
            { name: 'Setting Spray', price: 116, originalPrice: 155, discount: 25, image: 'https://via.placeholder.com/150x150/e879f9/ffffff?text=Spray', description: 'Makyaj sabitleyici sprey' }
        ],
        'hair': [
            { name: 'Şampuan', price: 35, image: 'https://via.placeholder.com/150x150/f8bbd9/ffffff?text=Şampuan', description: 'Besleyici şampuan' },
            { name: 'Saç Kremi', price: 40, image: 'https://via.placeholder.com/150x150/f8bbd9/ffffff?text=Krem', description: 'Onarıcı saç kremi' },
            { name: 'Saç Maskesi', price: 45, image: 'https://via.placeholder.com/150x150/e879f9/ffffff?text=Maske', description: 'Yoğun besleyici maske' },
            { name: 'Saç Yağı', price: 50, image: 'https://via.placeholder.com/150x150/f8bbd9/ffffff?text=Yağı', description: 'Doğal saç yağı' },
            { name: 'Saç Spreyi', price: 30, image: 'https://via.placeholder.com/150x150/e879f9/ffffff?text=Sprey', description: 'Styling saç spreyi' }
        ],
        'fragrance': [
            { name: 'Kadın Parfümü', price: 150, image: 'https://via.placeholder.com/150x150/f8bbd9/ffffff?text=Kadın', description: 'Çiçeksi kadın parfümü' },
            { name: 'Erkek Parfümü', price: 140, image: 'https://via.placeholder.com/150x150/e879f9/ffffff?text=Erkek', description: 'Odunsu erkek parfümü' },
            { name: 'Unisex Parfüm', price: 160, image: 'https://via.placeholder.com/150x150/f8bbd9/ffffff?text=Unisex', description: 'Nötr unisex parfüm' }
        ],
        'body': [
            { name: 'Vücut Losyonu', price: 45, image: 'https://via.placeholder.com/150x150/f8bbd9/ffffff?text=Losyon', description: 'Nemlendirici vücut losyonu' },
            { name: 'Vücut Kremi', price: 55, image: 'https://via.placeholder.com/150x150/e879f9/ffffff?text=Krem', description: 'Yoğun vücut kremi' },
            { name: 'Duş Jeli', price: 25, image: 'https://via.placeholder.com/150x150/f8bbd9/ffffff?text=Duş', description: 'Aromatik duş jeli' }
        ],
        'sun': [
            { name: 'Güneş Kremi SPF50', price: 67, originalPrice: 95, discount: 30, image: 'https://via.placeholder.com/150x150/e879f9/ffffff?text=SPF50', description: 'SPF 50+ güneş koruma' },
            { name: 'Güneş Kremi SPF30', price: 50, image: 'https://via.placeholder.com/150x150/f8bbd9/ffffff?text=SPF30', description: 'SPF 30 güneş koruma' },
            { name: 'Bronzlaştırıcı', price: 60, image: 'https://via.placeholder.com/150x150/e879f9/ffffff?text=Bronz', description: 'Doğal bronzlaştırıcı' }
        ]
    };
    
    const products = allProducts[categoryId] || [];
    const productsGrid = document.getElementById('productsGrid');
    productsGrid.innerHTML = '';
    
    products.forEach(product => {
        const productCard = document.createElement('div');
        productCard.className = 'product-card';
        productCard.onclick = () => selectProduct(product.name, product.description, product.originalPrice || product.price, product.discount || 0, product.image);
        
        let priceHTML = `${product.price}₺`;
        if (product.originalPrice) {
            priceHTML = `<span class="original-price">${product.originalPrice}₺</span><span class="discounted-price">${product.price}₺</span>`;
        }
        
        const discountBadge = product.discount ? `<div class="discount-badge">%${product.discount}</div>` : '';
        
        productCard.innerHTML = `
            ${discountBadge}
            <img src="${product.image}" alt="${product.name}">
            <div class="product-info">
                <h4>${product.name}</h4>
                <p class="product-price">${priceHTML}</p>
                <div class="product-actions-bottom">
                    <button class="product-action-icon" onclick="event.stopPropagation(); toggleProductFavorite('${product.name}', this)" title="Favorilere Ekle">
                        <i class="far fa-heart"></i>
                    </button>
                    <button class="product-action-icon" onclick="event.stopPropagation(); addProductToCart('${product.name}', ${product.price}, ${product.discount || 0}, '${product.image}')" title="Sepete Ekle">
                        <i class="fas fa-shopping-cart"></i>
                    </button>
                </div>
            </div>
        `;
        productsGrid.appendChild(productCard);
    });
}

function selectCategoryProduct(name, description, price, image, originalPrice, discount) {
    // Ürün detayını güncelle
    document.getElementById('productDetailImage').src = image;
    document.getElementById('productDetailName').textContent = name;
    document.getElementById('productDetailDescription').textContent = description;
    
    // Fiyatı hesapla ve göster
    let finalPrice = parseInt(price.replace('₺', ''));
    if (originalPrice && discount > 0) {
        document.getElementById('productDetailPrice').innerHTML = `
            <span style="text-decoration: line-through; color: var(--text-light); font-size: 20px; margin-right: 10px;">${originalPrice}</span>
            ${price}
        `;
    } else {
        document.getElementById('productDetailPrice').textContent = price;
    }
    
    // Favori durumunu kontrol et
    const isFavorite = favorites.some(fav => fav.name === name);
    const favoriteBtn = document.getElementById('detailFavoriteBtn');
    if (isFavorite) {
        favoriteBtn.classList.add('active');
        favoriteBtn.innerHTML = '<i class="fas fa-heart"></i> Favorilerden Çıkar';
    } else {
        favoriteBtn.classList.remove('active');
        favoriteBtn.innerHTML = '<i class="far fa-heart"></i> Favorilere Ekle';
    }
    
    // Seçilen ürünü global değişkene kaydet
    currentProduct = {
        name: name,
        description: description,
        price: finalPrice,
        discount: parseInt(discount) || 0,
        image: image
    };
    
    // Sağ tarafta ürün detay panelini aç
    showPanel('productDetailPanel', 'right');
}

function addCategoryProductToCart() {
    addToCart();
}

function toggleCategoryFavorite() {
    toggleDetailFavorite();
}

// Modal İşlemleri
function showModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('active');
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('active');
    }
}

// Arama İşlemi
function handleSearch(event) {
    if (event.key === 'Enter') {
        const searchTerm = event.target.value.trim().toLowerCase();
        if (searchTerm) {
            // Panel menüsünü kapat
            document.getElementById('panelMenu').classList.remove('active');
            document.querySelector('.hamburger-menu').classList.remove('active');
            
            // Tüm panelleri kapat
            closeAllPanels();
            
            // Ürünler panelini aç
            const panel = document.getElementById('productsPanel');
            if (panel) {
                panel.classList.add('active');
                currentPanel = 'productsPanel';
                
                // Overlay'i göster
                document.getElementById('overlay').classList.add('active');
            }
            
            // Arama sonuçlarını göster
            setTimeout(() => {
                const panelHeader = document.querySelector('#productsPanel .panel-header h3');
                if (panelHeader) {
                    panelHeader.textContent = `"${searchTerm}" Arama Sonuçları`;
                }
                
                filterProductsBySearch(searchTerm);
                showToast(`"${searchTerm}" için arama yapıldı`, 'success');
            }, 100);
        }
    }
}

function filterProductsBySearch(searchTerm) {
    // Tüm ürünler
    const allProducts = {
        'skincare': [
            { name: 'Nemlendirici Krem', price: 153, originalPrice: 180, discount: 15, image: 'https://via.placeholder.com/150x150/f8bbd9/ffffff?text=Krem', description: 'Hyaluronik asitli yoğun nemlendirici' },
            { name: 'Temizleme Jeli', price: 65, image: 'https://via.placeholder.com/150x150/f8bbd9/ffffff?text=Jel', description: 'Nazik temizleme jeli' },
            { name: 'Vitamin C Serum', price: 240, originalPrice: 320, discount: 25, image: 'https://via.placeholder.com/150x150/e879f9/ffffff?text=Serum', description: 'Aydınlatıcı vitamin C serumu' },
            { name: 'Göz Kremi', price: 135, originalPrice: 150, discount: 10, image: 'https://via.placeholder.com/150x150/f8bbd9/ffffff?text=Göz+Kremi', description: 'Yaşlanma karşıtı göz kremi' },
            { name: 'Retinol Serum', price: 224, originalPrice: 280, discount: 20, image: 'https://via.placeholder.com/150x150/f8bbd9/ffffff?text=Retinol', description: 'Yaşlanma karşıtı retinol serumu' },
            { name: 'Hyaluronik Asit', price: 166, originalPrice: 195, discount: 15, image: 'https://via.placeholder.com/150x150/e879f9/ffffff?text=HA', description: 'Yoğun nemlendirici serum' },
            { name: 'Niacinamide Serum', price: 165, image: 'https://via.placeholder.com/150x150/f8bbd9/ffffff?text=Niacinamide', description: 'Gözenek küçültücü serum' },
            { name: 'Micellar Su', price: 85, image: 'https://via.placeholder.com/150x150/f8bbd9/ffffff?text=Micellar', description: 'Nazik makyaj temizleyici' },
            { name: 'Yüz Maskesi', price: 106, originalPrice: 125, discount: 15, image: 'https://via.placeholder.com/150x150/e879f9/ffffff?text=Maske', description: 'Nemlendirici kil maskesi' },
            { name: 'Toner', price: 86, originalPrice: 95, discount: 10, image: 'https://via.placeholder.com/150x150/f8bbd9/ffffff?text=Toner', description: 'Dengeleyici yüz toneri' },
            { name: 'Peeling', price: 92, originalPrice: 115, discount: 20, image: 'https://via.placeholder.com/150x150/e879f9/ffffff?text=Peeling', description: 'Nazik yüz peelingi' }
        ],
        'makeup': [
            { name: 'Mat Fondöten', price: 220, image: 'https://via.placeholder.com/150x150/e879f9/ffffff?text=Fondöten', description: 'Tam kapatıcılık sunan mat fondöten' },
            { name: 'Mat Ruj', price: 76, originalPrice: 95, discount: 20, image: 'https://via.placeholder.com/150x150/f8bbd9/ffffff?text=Ruj', description: 'Uzun süre kalıcı mat ruj' },
            { name: 'Maskara', price: 85, image: 'https://via.placeholder.com/150x150/e879f9/ffffff?text=Maskara', description: 'Hacim veren siyah maskara' },
            { name: 'Kapatıcı', price: 94, originalPrice: 125, discount: 25, image: 'https://via.placeholder.com/150x150/e879f9/ffffff?text=Kapatıcı', description: 'Tam kapatıcılık sunan kapatıcı' },
            { name: 'Pudra', price: 110, image: 'https://via.placeholder.com/150x150/f8bbd9/ffffff?text=Pudra', description: 'Matlaştırıcı kompakt pudra' },
            { name: 'Eyeliner', price: 60, originalPrice: 75, discount: 20, image: 'https://via.placeholder.com/150x150/e879f9/ffffff?text=Eyeliner', description: 'Su geçirmez siyah eyeliner' },
            { name: 'Kaş Kalemi', price: 85, image: 'https://via.placeholder.com/150x150/f8bbd9/ffffff?text=Kaş', description: 'Doğal görünümlü kaş kalemi' },
            { name: 'Allık', price: 81, originalPrice: 95, discount: 15, image: 'https://via.placeholder.com/150x150/e879f9/ffffff?text=Allık', description: 'Doğal pembe allık' },
            { name: 'Highlighter', price: 84, originalPrice: 120, discount: 30, image: 'https://via.placeholder.com/150x150/f8bbd9/ffffff?text=Highlighter', description: 'Aydınlatıcı highlighter' },
            { name: 'Bronzer', price: 135, image: 'https://via.placeholder.com/150x150/e879f9/ffffff?text=Bronzer', description: 'Doğal bronzlaştırıcı' },
            { name: 'Primer', price: 116, originalPrice: 145, discount: 20, image: 'https://via.placeholder.com/150x150/f8bbd9/ffffff?text=Primer', description: 'Makyaj bazı primer' },
            { name: 'Setting Spray', price: 116, originalPrice: 155, discount: 25, image: 'https://via.placeholder.com/150x150/e879f9/ffffff?text=Spray', description: 'Makyaj sabitleyici sprey' }
        ],
        'hair': [
            { name: 'Şampuan', price: 35, image: 'https://via.placeholder.com/150x150/f8bbd9/ffffff?text=Şampuan', description: 'Besleyici şampuan' },
            { name: 'Saç Kremi', price: 40, image: 'https://via.placeholder.com/150x150/f8bbd9/ffffff?text=Krem', description: 'Onarıcı saç kremi' },
            { name: 'Saç Maskesi', price: 45, image: 'https://via.placeholder.com/150x150/e879f9/ffffff?text=Maske', description: 'Yoğun besleyici maske' },
            { name: 'Saç Yağı', price: 50, image: 'https://via.placeholder.com/150x150/f8bbd9/ffffff?text=Yağı', description: 'Doğal saç yağı' },
            { name: 'Saç Spreyi', price: 30, image: 'https://via.placeholder.com/150x150/e879f9/ffffff?text=Sprey', description: 'Styling saç spreyi' }
        ],
        'fragrance': [
            { name: 'Kadın Parfümü', price: 150, image: 'https://via.placeholder.com/150x150/f8bbd9/ffffff?text=Kadın', description: 'Çiçeksi kadın parfümü' },
            { name: 'Erkek Parfümü', price: 140, image: 'https://via.placeholder.com/150x150/e879f9/ffffff?text=Erkek', description: 'Odunsu erkek parfümü' },
            { name: 'Unisex Parfüm', price: 160, image: 'https://via.placeholder.com/150x150/f8bbd9/ffffff?text=Unisex', description: 'Nötr unisex parfüm' }
        ],
        'body': [
            { name: 'Vücut Losyonu', price: 45, image: 'https://via.placeholder.com/150x150/f8bbd9/ffffff?text=Losyon', description: 'Nemlendirici vücut losyonu' },
            { name: 'Vücut Kremi', price: 55, image: 'https://via.placeholder.com/150x150/e879f9/ffffff?text=Krem', description: 'Yoğun vücut kremi' },
            { name: 'Duş Jeli', price: 25, image: 'https://via.placeholder.com/150x150/f8bbd9/ffffff?text=Duş', description: 'Aromatik duş jeli' }
        ],
        'sun': [
            { name: 'Güneş Kremi SPF50', price: 67, originalPrice: 95, discount: 30, image: 'https://via.placeholder.com/150x150/e879f9/ffffff?text=SPF50', description: 'SPF 50+ güneş koruma' },
            { name: 'Güneş Kremi SPF30', price: 50, image: 'https://via.placeholder.com/150x150/f8bbd9/ffffff?text=SPF30', description: 'SPF 30 güneş koruma' },
            { name: 'Bronzlaştırıcı', price: 60, image: 'https://via.placeholder.com/150x150/e879f9/ffffff?text=Bronz', description: 'Doğal bronzlaştırıcı' }
        ]
    };
    
    // Tüm ürünleri birleştir
    let allProductsList = [];
    Object.values(allProducts).forEach(categoryProducts => {
        allProductsList = allProductsList.concat(categoryProducts);
    });
    
    // Arama terimine göre filtrele
    const filteredProducts = allProductsList.filter(product => 
        product.name.toLowerCase().includes(searchTerm) || 
        product.description.toLowerCase().includes(searchTerm)
    );
    
    // Ürünleri göster
    const productsGrid = document.getElementById('productsGrid');
    productsGrid.innerHTML = '';
    
    if (filteredProducts.length === 0) {
        productsGrid.innerHTML = `
            <div style="grid-column: 1/-1; text-align: center; padding: 40px 20px;">
                <i class="fas fa-search" style="font-size: 48px; color: var(--text-light); margin-bottom: 20px;"></i>
                <p style="color: var(--text-light); font-size: 16px;">Arama sonucu bulunamadı</p>
            </div>
        `;
        return;
    }
    
    filteredProducts.forEach(product => {
        const productCard = document.createElement('div');
        productCard.className = 'product-card';
        productCard.onclick = () => selectProduct(product.name, product.description, product.originalPrice || product.price, product.discount || 0, product.image);
        
        let priceHTML = `${product.price}₺`;
        if (product.originalPrice) {
            priceHTML = `<span class="original-price">${product.originalPrice}₺</span><span class="discounted-price">${product.price}₺</span>`;
        }
        
        const discountBadge = product.discount ? `<div class="discount-badge">%${product.discount}</div>` : '';
        
        productCard.innerHTML = `
            ${discountBadge}
            <img src="${product.image}" alt="${product.name}">
            <div class="product-info">
                <h4>${product.name}</h4>
                <p class="product-price">${priceHTML}</p>
                <div class="product-actions-bottom">
                    <button class="product-action-icon" onclick="event.stopPropagation(); toggleProductFavorite('${product.name}', this)" title="Favorilere Ekle">
                        <i class="far fa-heart"></i>
                    </button>
                    <button class="product-action-icon" onclick="event.stopPropagation(); addProductToCart('${product.name}', ${product.price}, ${product.discount || 0}, '${product.image}')" title="Sepete Ekle">
                        <i class="fas fa-shopping-cart"></i>
                    </button>
                </div>
            </div>
        `;
        productsGrid.appendChild(productCard);
    });
}

// Toast Bildirimleri
function showToast(message, type = 'info') {
    const toastContainer = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <div style="display: flex; align-items: center; gap: 10px;">
            <i class="fas fa-${getToastIcon(type)}"></i>
            <span>${message}</span>
        </div>
    `;
    
    toastContainer.appendChild(toast);
    
    // Animasyon için kısa gecikme
    setTimeout(() => {
        toast.classList.add('show');
    }, 100);
    
    // 3 saniye sonra kaldır
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => {
            if (toast.parentNode) {
                toast.parentNode.removeChild(toast);
            }
        }, 300);
    }, 3000);
}

function getToastIcon(type) {
    switch (type) {
        case 'success': return 'check-circle';
        case 'error': return 'exclamation-circle';
        case 'warning': return 'exclamation-triangle';
        default: return 'info-circle';
    }
}

// Dış tıklama ile panelleri kapat
document.addEventListener('click', function(event) {
    const mainMenu = document.getElementById('mainMenu');
    const panelMenu = document.getElementById('panelMenu');
    const themeOptions = document.getElementById('themeOptions');
    const menuDots = document.querySelector('.menu-dots');
    const hamburgerMenu = document.querySelector('.hamburger-menu');
    const themeBtn = document.querySelector('.theme-btn');
    
    // Ana menü dışına tıklanırsa kapat
    if (!mainMenu.contains(event.target) && !menuDots.contains(event.target)) {
        mainMenu.classList.remove('active');
    }
    
    // Panel menü dışına tıklanırsa kapat
    if (!panelMenu.contains(event.target) && !hamburgerMenu.contains(event.target)) {
        panelMenu.classList.remove('active');
        hamburgerMenu.classList.remove('active');
    }
    
    // Tema seçici dışına tıklanırsa kapat
    if (!themeOptions.contains(event.target) && !themeBtn.contains(event.target)) {
        themeOptions.classList.remove('active');
    }
});

// Klavye kısayolları
document.addEventListener('keydown', function(event) {
    // ESC tuşu ile panelleri kapat
    if (event.key === 'Escape') {
        closeAllPanels();
    }
});

// Kart numarası formatlama
function formatCardNumber(input) {
    let value = input.value.replace(/\s/g, '').replace(/[^0-9]/gi, '');
    let formattedValue = value.match(/.{1,4}/g)?.join(' ') || value;
    input.value = formattedValue;
}

// Son kullanma tarihi formatlama
function formatExpiryDate(input) {
    let value = input.value.replace(/\D/g, '');
    if (value.length >= 2) {
        value = value.substring(0, 2) + '/' + value.substring(2, 4);
    }
    input.value = value;
}

// CVV formatlama
function formatCVV(input) {
    input.value = input.value.replace(/[^0-9]/g, '');
}

// Logout İşlemi
function logout() {
    if (confirm('Çıkış yapmak istediğinizden emin misiniz?')) {
        currentUser = null;
        updateUserInterface();
        closeAllPanels('clearHistory');
        showToast('Başarıyla çıkış yaptınız', 'success');
    }
}


// ===== ADMIN LAYOUT FUNCTIONS =====

function exitAdminPanel() {
    const adminLayout = document.getElementById('adminLayout');
    
    // Admin panelini kapat
    adminLayout.classList.remove('active');
    document.body.style.paddingTop = '70px';
    
    // Overlay'i gizle
    const overlay = document.getElementById('overlay');
    if (overlay) {
        overlay.classList.remove('active');
    }
    
    // Tab geçmişini temizle
    adminTabHistory = [];
    
    closeAllPanels('clearHistory');
    showToast('Admin panelinden çıkıldı', 'success');
}

function toggleAdminNotifications() {
    const dropdown = document.getElementById('adminNotificationsDropdown');
    dropdown.classList.toggle('active');
    
    // Profil dropdown'ını kapat
    document.getElementById('adminProfileDropdown').classList.remove('active');
}

function toggleAdminProfile() {
    const dropdown = document.getElementById('adminProfileDropdown');
    dropdown.classList.toggle('active');
    
    // Bildirim dropdown'ını kapat
    document.getElementById('adminNotificationsDropdown').classList.remove('active');
}

function showAdminSection(sectionName) {
    // Tüm section'ları gizle
    document.querySelectorAll('.admin-section-content').forEach(section => {
        section.classList.remove('active');
    });
    
    // Tüm nav item'larından active sınıfını kaldır
    document.querySelectorAll('.admin-nav-item').forEach(item => {
        item.classList.remove('active');
    });
    
    // Seçilen section'ı göster
    const sectionId = `admin${sectionName.charAt(0).toUpperCase() + sectionName.slice(1)}Section`;
    const section = document.getElementById(sectionId);
    if (section) {
        section.classList.add('active');
        
        // Dashboard açıldığında grafikleri çiz
        if (sectionName === 'dashboard') {
            setTimeout(() => {
                loadDashboardData();
            }, 100);
        }
    }
    
    // Seçilen nav item'ı aktif yap
    event.target.closest('.admin-nav-item').classList.add('active');
}

// Dışarıya tıklandığında dropdown'ları kapat
document.addEventListener('click', function(event) {
    if (!event.target.closest('.admin-notifications') && !event.target.closest('.admin-notification-btn')) {
        document.getElementById('adminNotificationsDropdown').classList.remove('active');
    }
    if (!event.target.closest('.admin-profile') && !event.target.closest('.admin-profile-btn')) {
        document.getElementById('adminProfileDropdown').classList.remove('active');
    }
});


// ===== DASHBOARD FUNCTIONS =====

// Dashboard verilerini yükle
function loadDashboardData() {
    // Toplam kullanıcı sayısı
    const totalUsers = 1247;
    document.getElementById('dashTotalUsers').textContent = totalUsers.toLocaleString('tr-TR');
    
    // Toplam sipariş
    const totalOrders = orders.length || 156;
    document.getElementById('dashTotalOrders').textContent = totalOrders;
    
    // Toplam ürün
    document.getElementById('dashTotalProducts').textContent = '24';
    
    // Aylık gelir
    const monthlyRevenue = orders.reduce((sum, order) => sum + order.total, 0) || 47850;
    document.getElementById('dashMonthlyRevenue').textContent = monthlyRevenue.toLocaleString('tr-TR') + '₺';
    
    // Siparişleri yükle
    loadAdminOrders();
    
    // Grafikleri çiz
    drawSalesTrendChart();
    drawCategoryChart();
    drawRevenueChart();
}

// Satış Trendi Grafiği
function drawSalesTrendChart() {
    const canvas = document.getElementById('salesTrendChart');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const width = canvas.offsetWidth;
    const height = canvas.offsetHeight;
    
    // Canvas boyutlarını ayarla
    canvas.width = width;
    canvas.height = height;
    
    // Örnek veriler (Son 7 gün)
    const data = [120, 150, 180, 160, 200, 220, 240];
    const labels = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
    
    const padding = 40;
    const chartWidth = width - padding * 2;
    const chartHeight = height - padding * 2;
    
    // Maksimum değer
    const maxValue = Math.max(...data);
    
    // Arka plan
    ctx.fillStyle = '#f8f9fa';
    ctx.fillRect(0, 0, width, height);
    
    // Grid çizgileri
    ctx.strokeStyle = '#e9ecef';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 5; i++) {
        const y = padding + (chartHeight / 5) * i;
        ctx.beginPath();
        ctx.moveTo(padding, y);
        ctx.lineTo(width - padding, y);
        ctx.stroke();
    }
    
    // Eksenler
    ctx.strokeStyle = '#2d3436';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(padding, padding);
    ctx.lineTo(padding, height - padding);
    ctx.lineTo(width - padding, height - padding);
    ctx.stroke();
    
    // Veri noktaları ve çizgiler
    ctx.strokeStyle = 'linear-gradient(135deg, #ff6b9d, #c44569)';
    ctx.lineWidth = 3;
    ctx.fillStyle = '#ff6b9d';
    
    const pointSpacing = chartWidth / (data.length - 1);
    
    ctx.beginPath();
    for (let i = 0; i < data.length; i++) {
        const x = padding + i * pointSpacing;
        const y = height - padding - (data[i] / maxValue) * chartHeight;
        
        if (i === 0) {
            ctx.moveTo(x, y);
        } else {
            ctx.lineTo(x, y);
        }
    }
    ctx.stroke();
    
    // Noktalar
    for (let i = 0; i < data.length; i++) {
        const x = padding + i * pointSpacing;
        const y = height - padding - (data[i] / maxValue) * chartHeight;
        
        ctx.beginPath();
        ctx.arc(x, y, 5, 0, Math.PI * 2);
        ctx.fill();
    }
    
    // X ekseni etiketleri
    ctx.fillStyle = '#636e72';
    ctx.font = '12px Arial';
    ctx.textAlign = 'center';
    for (let i = 0; i < labels.length; i++) {
        const x = padding + i * pointSpacing;
        ctx.fillText(labels[i], x, height - padding + 20);
    }
    
    // Y ekseni etiketleri
    ctx.textAlign = 'right';
    for (let i = 0; i <= 5; i++) {
        const value = Math.round((maxValue / 5) * i);
        const y = height - padding - (chartHeight / 5) * i;
        ctx.fillText(value, padding - 10, y + 4);
    }
}

// Kategori Dağılımı Grafiği (Pie Chart)
function drawCategoryChart() {
    const canvas = document.getElementById('categoryChart');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const width = canvas.offsetWidth;
    const height = canvas.offsetHeight;
    
    canvas.width = width;
    canvas.height = height;
    
    const categories = [
        { name: 'Cilt Bakımı', value: 35, color: '#ff6b9d' },
        { name: 'Makyaj', value: 25, color: '#6c5ce7' },
        { name: 'Saç Bakımı', value: 20, color: '#0984e3' },
        { name: 'Parfüm', value: 12, color: '#00b894' },
        { name: 'Diğer', value: 8, color: '#f39c12' }
    ];
    
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(width, height) / 2 - 20;
    
    let currentAngle = -Math.PI / 2;
    
    categories.forEach(category => {
        const sliceAngle = (category.value / 100) * Math.PI * 2;
        
        // Dilim çiz
        ctx.fillStyle = category.color;
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.arc(centerX, centerY, radius, currentAngle, currentAngle + sliceAngle);
        ctx.closePath();
        ctx.fill();
        
        // Sınır
        ctx.strokeStyle = 'white';
        ctx.lineWidth = 2;
        ctx.stroke();
        
        currentAngle += sliceAngle;
    });
    
    // Efsane
    let legendY = 20;
    categories.forEach(category => {
        ctx.fillStyle = category.color;
        ctx.fillRect(width - 150, legendY, 12, 12);
        
        ctx.fillStyle = '#2d3436';
        ctx.font = '12px Arial';
        ctx.textAlign = 'left';
        ctx.fillText(`${category.name} (${category.value}%)`, width - 130, legendY + 10);
        
        legendY += 20;
    });
}

// Aylık Gelir Grafiği (Bar Chart)
function drawRevenueChart() {
    const canvas = document.getElementById('revenueChart');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const width = canvas.offsetWidth;
    const height = canvas.offsetHeight;
    
    canvas.width = width;
    canvas.height = height;
    
    const months = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz'];
    const revenues = [35000, 42000, 38000, 45000, 47850, 52000];
    
    const padding = 40;
    const chartWidth = width - padding * 2;
    const chartHeight = height - padding * 2;
    const barWidth = chartWidth / months.length * 0.7;
    const barSpacing = chartWidth / months.length;
    
    const maxRevenue = Math.max(...revenues);
    
    // Arka plan
    ctx.fillStyle = '#f8f9fa';
    ctx.fillRect(0, 0, width, height);
    
    // Grid çizgileri
    ctx.strokeStyle = '#e9ecef';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 5; i++) {
        const y = padding + (chartHeight / 5) * i;
        ctx.beginPath();
        ctx.moveTo(padding, y);
        ctx.lineTo(width - padding, y);
        ctx.stroke();
    }
    
    // Eksenler
    ctx.strokeStyle = '#2d3436';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(padding, padding);
    ctx.lineTo(padding, height - padding);
    ctx.lineTo(width - padding, height - padding);
    ctx.stroke();
    
    // Barlar
    const gradient = ctx.createLinearGradient(0, padding, 0, height - padding);
    gradient.addColorStop(0, '#ff6b9d');
    gradient.addColorStop(1, '#c44569');
    
    for (let i = 0; i < months.length; i++) {
        const x = padding + i * barSpacing + (barSpacing - barWidth) / 2;
        const barHeight = (revenues[i] / maxRevenue) * chartHeight;
        const y = height - padding - barHeight;
        
        ctx.fillStyle = gradient;
        ctx.fillRect(x, y, barWidth, barHeight);
        
        // Değer etiketi
        ctx.fillStyle = '#2d3436';
        ctx.font = 'bold 11px Arial';
        ctx.textAlign = 'center';
        ctx.fillText((revenues[i] / 1000).toFixed(0) + 'K', x + barWidth / 2, y - 5);
    }
    
    // X ekseni etiketleri
    ctx.fillStyle = '#636e72';
    ctx.font = '12px Arial';
    ctx.textAlign = 'center';
    for (let i = 0; i < months.length; i++) {
        const x = padding + i * barSpacing + barSpacing / 2;
        ctx.fillText(months[i], x, height - padding + 20);
    }
    
    // Y ekseni etiketleri
    ctx.textAlign = 'right';
    for (let i = 0; i <= 5; i++) {
        const value = Math.round((maxRevenue / 5) * i / 1000);
        const y = height - padding - (chartHeight / 5) * i;
        ctx.fillText(value + 'K₺', padding - 10, y + 4);
    }
}

// Admin paneli açıldığında dashboard verilerini yükle
function initAdminDashboard() {
    loadDashboardData();
}

// Resim Değiştirme
function changeMainImage(imageSrc) {
    const mainImage = document.getElementById('productDetailImage');
    mainImage.src = imageSrc;
}

// Miktar Kontrolleri
function increaseQuantity() {
    const quantityInput = document.getElementById('productQuantity');
    quantityInput.value = parseInt(quantityInput.value) + 1;
}

function decreaseQuantity() {
    const quantityInput = document.getElementById('productQuantity');
    if (parseInt(quantityInput.value) > 1) {
        quantityInput.value = parseInt(quantityInput.value) - 1;
    }
}


// ============ KODLAST AI ASISTAN SİSTEMİ ============

// AI Chat Fonksiyonları
function showAIChat() {
    showModal('aiChatModal');
    aiChatOpen = true;
    
    // Geçmiş mesajları yükle
    loadAIChatHistory();
}

function closeAIChat() {
    closeModal('aiChatModal');
    aiChatOpen = false;
}

function loadAIChatHistory() {
    const messagesContainer = document.getElementById('aiChatMessages');
    
    // Mevcut mesajları temizle (hoş geldin mesajı hariç)
    const welcomeMessage = messagesContainer.querySelector('.ai-message.bot-message');
    messagesContainer.innerHTML = '';
    messagesContainer.appendChild(welcomeMessage);
    
    // Geçmiş mesajları ekle
    aiChatHistory.forEach(msg => {
        addAIChatMessage(msg.message, msg.sender);
    });
}

function handleAIChatKeypress(event) {
    if (event.key === 'Enter') {
        sendAIMessage();
    }
}

function sendAIMessage() {
    const input = document.getElementById('aiChatInput');
    const message = input.value.trim();
    
    if (!message) return;
    
    // Kullanıcı mesajını ekle
    addAIChatMessage(message, 'user');
    input.value = '';
    
    // AI yanıtını gecikmeyle ekle
    setTimeout(() => {
        const aiResponse = generateAIResponse(message);
        addAIChatMessage(aiResponse, 'bot');
    }, 1000);
}

function sendQuickMessage(message) {
    const input = document.getElementById('aiChatInput');
    input.value = message;
    sendAIMessage();
}

// AI Chat mesajı ekle
function addAIChatMessage(message, sender) {
    const messagesContainer = document.getElementById('aiChatMessages');
    const messageDiv = document.createElement('div');
    messageDiv.className = `ai-message ${sender}-message`;
    
    if (sender === 'user') {
        messageDiv.innerHTML = `
            <div class="user-message-content">
                <p>${message}</p>
            </div>
        `;
    } else {
        messageDiv.innerHTML = `
            <div class="ai-message-avatar">
                <i class="fas fa-robot"></i>
            </div>
            <div class="ai-message-content">
                <p>${message}</p>
            </div>
        `;
    }
    
    messagesContainer.appendChild(messageDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
    
    // Geçmişe kaydet
    aiChatHistory.push({ sender, message, timestamp: new Date().toLocaleTimeString('tr-TR') });
    localStorage.setItem('aiChatHistory', JSON.stringify(aiChatHistory));
}

// AI yanıtı oluştur
function generateAIResponse(userMessage) {
    const message = userMessage.toLowerCase();
    
    // Ürün önerisi
    if (message.includes('ürün') && message.includes('öner')) {
        return `Harika! 🎁 Cilt tipiniz hakkında bilgi verebilir misiniz? Böylece size en uygun ürünleri önerebilirim.\n\n• Kuru cilt\n• Yağlı cilt\n• Karma cilt\n• Hassas cilt`;
    }
    
    // Cilt analizi
    if (message.includes('cilt') && (message.includes('analiz') || message.includes('tip') || message.includes('nedir'))) {
        return `Cilt Analizi Yapıyorum... 🔍\n\nCilt tipinizi belirlemek için lütfen aşağıdakilerden birini seçin:\n\n• Kuru Cilt: Sıkı, mat görünüm, kaşıntı\n• Yağlı Cilt: Parlak, gözenekli, sivilce eğilimi\n• Karma Cilt: T-bölgesinde yağlı, yanaklar kuru\n• Hassas Cilt: Kızarıklık, tahriş, reaksiyon eğilimi`;
    }
    
    // Sorun çözme
    if (message.includes('sorun') || message.includes('problem') || message.includes('çöz')) {
        return `Sorun Çözme Asistanı 🔧\n\nYaşadığınız sorunu seçin:\n\n• Sivilce ve akne\n• Kırışıklık ve yaşlanma\n• Leke ve renk eşitsizliği\n• Kaşıntı ve kızarıklık\n• Kuruluk ve soyulma`;
    }
    
    // Kuru cilt
    if (message.includes('kuru')) {
        return `Kuru Cilt İçin Öneriler 💧\n\nSize önerdiğim ürünler:\n\n✓ Nemlendirici Krem - 153₺\n✓ Vitamin C Serum - 240₺\n✓ Göz Kremi - 135₺\n\nBu ürünler yoğun nemlendirme sağlar ve cildin nem bariyerini güçlendirir. Sabah ve akşam kullanabilirsiniz.`;
    }
    
    // Yağlı cilt
    if (message.includes('yağlı')) {
        return `Yağlı Cilt İçin Öneriler ✨\n\nSize önerdiğim ürünler:\n\n✓ Mat Fondöten - 220₺\n✓ Temizleme Jeli - 65₺\n✓ Mat Ruj - 76₺\n\nBu ürünler sebum kontrolü sağlar ve cildi mat tutarak sivilce oluşumunu azaltır.`;
    }
    
    // Sivilce sorunu
    if (message.includes('sivilce') || message.includes('akne')) {
        return `Sivilce Çözüm Programı 🎯\n\nÖnerilen Rutini:\n\n1. Sabah: Temizleme Jeli (65₺) + Vitamin C Serum (240₺)\n2. Akşam: Temizleme Jeli + Nemlendirici Krem (153₺)\n\nHaftada 2-3 kez: Göz Kremi (135₺) ile masaj\n\nSonuç: 4-6 hafta içinde belirgin iyileşme göreceksiniz.`;
    }
    
    // Yaşlanma karşıtı
    if (message.includes('kırışıklık') || message.includes('yaşlanma') || message.includes('anti-age')) {
        return `Anti-Aging Programı ⏰\n\nYaşlanma Karşıtı Rutini:\n\n1. Sabah: Vitamin C Serum (240₺) + Güneş Kremi (67₺)\n2. Akşam: Göz Kremi (135₺) + Nemlendirici Krem (153₺)\n\nEtkili İçerikler:\n• Vitamin C: Parlaklık ve sıkılık\n• Hyaluronik Asit: Derin nemlendirme\n• Retinol: Hücre yenilenmesi`;
    }
    
    // Ürün karşılaştırması
    if (message.includes('karşılaştır') || message.includes('hangisi')) {
        return `Ürün Karşılaştırması 📊\n\nNemlendirici Krem vs Vitamin C Serum:\n\n🏆 Nemlendirici Krem (153₺):\n• Tüm cilt türlerine uygun\n• Yoğun nemlendirme\n• Gece kullanımı ideal\n\n🏆 Vitamin C Serum (240₺):\n• Aydınlatıcı etki\n• Antioksidan koruma\n• Sabah kullanımı ideal\n\n💡 İkisini birlikte kullanmanız en etkili sonuç verir!`;
    }
    
    // Fiyat sorgusu
    if (message.includes('fiyat') || message.includes('kaç') || message.includes('₺')) {
        return `Ürün Fiyatları 💰\n\n• Nemlendirici Krem: 153₺ (İndirimli)\n• Mat Fondöten: 220₺\n• Mat Ruj: 76₺ (İndirimli)\n• Vitamin C Serum: 240₺ (İndirimli)\n• Göz Kremi: 135₺ (İndirimli)\n• Maskara: 85₺\n• Temizleme Jeli: 65₺\n• Güneş Kremi: 67₺ (İndirimli)\n\n🎁 Sepete 3+ ürün eklerseniz %10 indirim kazanırsınız!`;
    }
    
    // Kargo ve teslimat
    if (message.includes('kargo') || message.includes('teslimat') || message.includes('gönder')) {
        return `Kargo ve Teslimat Bilgileri 📦\n\n✓ Kargo Ücreti: 15₺\n✓ Teslimat Süresi: 2-3 iş günü\n✓ Ücretsiz Kargo: 200₺ üzeri siparişlerde\n\n📍 Tüm Türkiye'ye gönderim yapıyoruz.\n\nSorunuz varsa destek ekibimize ulaşabilirsiniz.`;
    }
    
    // Ödeme yöntemleri
    if (message.includes('ödeme') || message.includes('kredi') || message.includes('kart')) {
        return `Ödeme Yöntemleri 💳\n\nKabul ettiğimiz ödeme yöntemleri:\n\n✓ Kredi Kartı (Visa, Mastercard, Amex)\n✓ Banka Transferi\n✓ Kapıda Ödeme\n✓ Dijital Cüzdanlar\n\n🔒 Tüm işlemler 256-bit SSL şifreleme ile korunur.`;
    }
    
    // İade ve değişim
    if (message.includes('iade') || message.includes('değişim') || message.includes('geri')) {
        return `İade ve Değişim Politikası 🔄\n\n✓ 30 gün içinde iade hakkı\n✓ Ürün açılmamış ve orijinal ambalajında olmalı\n✓ Kargo ücreti müşteri tarafından karşılanır\n✓ Değişim tamamen ücretsiz\n\nİade talebiniz için destek ekibimize yazabilirsiniz.`;
    }
    
    // Varsayılan yanıt
    return `Merhaba! 👋 Sorunuzu daha iyi anlayabilir misiniz?\n\nYardımcı olabileceğim konular:\n\n• Ürün önerileri\n• Cilt analizi\n• Sorun çözme\n• Fiyat bilgileri\n• Kargo ve teslimat\n• İade ve değişim\n\nLütfen daha spesifik bir soru sorun.`;
}