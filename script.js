import { initializeApp } from "https://www.gstatic.com/firebasejs/9.22.1/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/9.22.1/firebase-analytics.js";
import { 
  getAuth, 
  onAuthStateChanged,
  signOut 
} from "https://www.gstatic.com/firebasejs/9.22.1/firebase-auth.js";
import { 
  getDatabase, 
  ref, 
  onValue,
  query,
  orderByChild,
  equalTo 
} from "https://www.gstatic.com/firebasejs/9.22.1/firebase-database.js";

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAzYZMxqNmnLMGYnCyiJYPg2MbxZMt0co0",
  authDomain: "osama-91b95.firebaseapp.com",
  databaseURL: "https://osama-91b95-default-rtdb.firebaseio.com",
  projectId: "osama-91b95",
  storageBucket: "osama-91b95.appspot.com",
  messagingSenderId: "118875905722",
  appId: "1:118875905722:web:200bff1bd99db2c1caac83",
  measurementId: "G-LEM5PVPJZC"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const auth = getAuth(app);
const database = getDatabase(app);

// التحقق من حالة المستخدم
onAuthStateChanged(auth, (user) => {
  const userIcon = document.getElementById('userIcon');
  if (user) {
    // إذا كان المستخدم مسجلاً
    userIcon.innerHTML = '<i class="fas fa-user"></i>';
    userIcon.href = "#";
    userIcon.onclick = () => {
      // عرض معلومات المستخدم أو تسجيل الخروج
      if (confirm('هل تريد تسجيل الخروج؟')) {
        signOut(auth).then(() => {
          window.location.reload();
        });
      }
    };
  } else {
    // إذا لم يكن المستخدم مسجلاً
    userIcon.innerHTML = '<i class="far fa-user"></i>';
    userIcon.href = "login.html";
    userIcon.onclick = null;
  }
});

// عرض المنتجات
function loadProducts() {
  const productsContainer = document.getElementById('productsContainer');
  const productsRef = ref(database, 'products');
  
  onValue(productsRef, (snapshot) => {
    productsContainer.innerHTML = '';
    const data = snapshot.val();
    
    if (data) {
      Object.keys(data).forEach(key => {
        const product = data[key];
        const productCard = document.createElement('div');
        productCard.className = 'product-card';
        
        productCard.innerHTML = `
          <div class="product-image">
            <img src="${product.imageUrl}" alt="${product.title}">
          </div>
          <div class="product-info">
            <h3 class="product-title">${product.title}</h3>
            <p class="product-price">${product.price} ر.س</p>
            <p class="product-location"><i class="fas fa-map-marker-alt"></i> ${product.location}</p>
            <p class="product-date"><i class="far fa-clock"></i> قبل ${getTimeAgo(product.timestamp)}</p>
          </div>
        `;
        
        productsContainer.appendChild(productCard);
      });
    } else {
      productsContainer.innerHTML = '<p class="no-products">لا توجد منتجات لعرضها</p>';
    }
  });
}

// حساب الوقت المنقضي منذ النشر
function getTimeAgo(timestamp) {
  const now = new Date().getTime();
  const diff = now - timestamp;
  
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  
  if (minutes < 60) {
    return `${minutes} دقيقة`;
  } else if (hours < 24) {
    return `${hours} ساعة`;
  } else {
    return `${days} يوم`;
  }
}

// البحث والتصفية
function setupFilters() {
  const searchInput = document.querySelector('.search-bar input');
  const typeFilter = document.getElementById('typeFilter');
  const locationFilter = document.getElementById('locationFilter');
  
  // سيتم تطبيق البحث والتصفية لاحقاً
  searchInput.addEventListener('input', filterProducts);
  typeFilter.addEventListener('change', filterProducts);
  locationFilter.addEventListener('change', filterProducts);
}

function filterProducts() {
  // سيتم تنفيذ وظيفة التصفية لاحقاً
  console.log('تصفية المنتجات...');
}

// تهيئة الصفحة
document.addEventListener('DOMContentLoaded', () => {
  loadProducts();
  setupFilters();
});