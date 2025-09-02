import { initializeApp } from "https://www.gstatic.com/firebasejs/9.22.1/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/9.22.1/firebase-analytics.js";
import { 
  getAuth, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signOut 
} from "https://www.gstatic.com/firebasejs/9.22.1/firebase-auth.js";
import { 
  getDatabase, 
  ref, 
  set 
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

// عناصر DOM
const loginTab = document.getElementById('loginTab');
const signupTab = document.getElementById('signupTab');
const loginForm = document.getElementById('loginForm');
const signupForm = document.getElementById('signupForm');
const userInfo = document.getElementById('userInfo');
const logoutBtn = document.getElementById('logoutBtn');

// تبديل بين علامات التبويب
loginTab.addEventListener('click', () => {
  loginTab.classList.add('active');
  signupTab.classList.remove('active');
  loginForm.classList.add('active');
  signupForm.classList.remove('active');
});

signupTab.addEventListener('click', () => {
  signupTab.classList.add('active');
  loginTab.classList.remove('active');
  signupForm.classList.add('active');
  loginForm.classList.remove('active');
});

// تسجيل الدخول
loginForm.addEventListener('submit', (e) => {
  e.preventDefault();
  
  const email = document.getElementById('loginEmail').value;
  const password = document.getElementById('loginPassword').value;
  
  signInWithEmailAndPassword(auth, email, password)
    .then((userCredential) => {
      // تم تسجيل الدخول بنجاح
      const user = userCredential.user;
      console.log('تم تسجيل الدخول:', user);
    })
    .catch((error) => {
      const errorCode = error.code;
      const errorMessage = error.message;
      alert(`خطأ في تسجيل الدخول: ${errorMessage}`);
    });
});

// إنشاء حساب
signupForm.addEventListener('submit', (e) => {
  e.preventDefault();
  
  const name = document.getElementById('signupName').value;
  const email = document.getElementById('signupEmail').value;
  const phone = document.getElementById('signupPhone').value;
  const location = document.getElementById('signupLocation').value;
  const password = document.getElementById('signupPassword').value;
  const confirmPassword = document.getElementById('signupConfirmPassword').value;
  
  // التحقق من تطابق كلمات المرور
  if (password !== confirmPassword) {
    alert('كلمات المرور غير متطابقة');
    return;
  }
  
  createUserWithEmailAndPassword(auth, email, password)
    .then((userCredential) => {
      // تم إنشاء الحساب بنجاح
      const user = userCredential.user;
      
      // حفظ بيانات المستخدم في قاعدة البيانات
      set(ref(database, 'users/' + user.uid), {
        name: name,
        email: email,
        phone: phone,
        location: location,
        createdAt: new Date().getTime()
      });
      
      console.log('تم إنشاء الحساب:', user);
    })
    .catch((error) => {
      const errorCode = error.code;
      const errorMessage = error.message;
      alert(`خطأ في إنشاء الحساب: ${errorMessage}`);
    });
});

// تسجيل الخروج
logoutBtn.addEventListener('click', () => {
  signOut(auth).then(() => {
    console.log('تم تسجيل الخروج');
  }).catch((error) => {
    console.error('خطأ في تسجيل الخروج:', error);
  });
});

// التحقق من حالة المستخدم
onAuthStateChanged(auth, (user) => {
  if (user) {
    // إذا كان المستخدم مسجلاً، إظهار معلوماته وإخفاء نماذج التسجيل
    loginForm.classList.remove('active');
    signupForm.classList.remove('active');
    userInfo.classList.remove('hidden');
    
    // عرض بيانات المستخدم
    const userRef = ref(database, 'users/' + user.uid);
    onValue(userRef, (snapshot) => {
      const userData = snapshot.val();
      if (userData) {
        document.getElementById('userName').textContent = userData.name;
        document.getElementById('userEmail').textContent = userData.email;
        document.getElementById('userPhone').textContent = userData.phone;
        document.getElementById('userLocation').textContent = userData.location;
      }
    });
  } else {
    // إذا لم يكن المستخدم مسجلاً، إظهار نماذج التسجيل وإخفاء المعلومات
    loginForm.classList.add('active');
    userInfo.classList.add('hidden');
  }
});