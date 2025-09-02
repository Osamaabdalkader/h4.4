import { initializeApp } from "https://www.gstatic.com/firebasejs/9.22.1/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/9.22.1/firebase-analytics.js";
import { 
  getAuth, 
  onAuthStateChanged 
} from "https://www.gstatic.com/firebasejs/9.22.1/firebase-auth.js";
import { 
  getDatabase, 
  ref, 
  push 
} from "https://www.gstatic.com/firebasejs/9.22.1/firebase-database.js";
import { 
  getStorage, 
  ref as storageRef,
  uploadBytesResumable,
  getDownloadURL 
} from "https://www.gstatic.com/firebasejs/9.22.1/firebase-storage.js";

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
const storage = getStorage(app);

// عناصر DOM
const postForm = document.getElementById('postForm');
const productImage = document.getElementById('productImage');
const imagePreview = document.getElementById('imagePreview');
const successMessage = document.getElementById('successMessage');

// معاينة الصورة
productImage.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = (e) => {
      imagePreview.innerHTML = `<img src="${e.target.result}" alt="معاينة الصورة">`;
      imagePreview.classList.remove('hidden');
    };
    reader.readAsDataURL(file);
  }
});

// نشر المنتج
postForm.addEventListener('submit', (e) => {
  e.preventDefault();
  
  // التحقق من تسجيل الدخول
  const user = auth.currentUser;
  if (!user) {
    alert('يجب تسجيل الدخول أولاً');
    window.location.href = 'login.html';
    return;
  }
  
  const title = document.getElementById('productTitle').value;
  const description = document.getElementById('productDescription').value;
  const price = document.getElementById('productPrice').value;
  const location = document.getElementById('productLocation').value;
  const category = document.getElementById('productCategory').value;
  const imageFile = productImage.files[0];
  
  if (!imageFile) {
    alert('يرجى اختيار صورة للمنتج');
    return;
  }
  
  // رفع الصورة إلى Firebase Storage
  const storageReference = storageRef(storage, `products/${Date.now()}_${imageFile.name}`);
  const uploadTask = uploadBytesResumable(storageReference, imageFile);
  
  uploadTask.on('state_changed', 
    (snapshot) => {
      // تتبع تقدم الرفع
      const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
      console.log(`جاري الرفع: ${progress}%`);
    }, 
    (error) => {
      // معالجة الأخطاء
      console.error('خطأ في رفع الصورة:', error);
      alert('حدث خطأ أثناء رفع الصورة');
    }, 
    () => {
      // الرفع اكتمل بنجاح، الحصول على رابط التنزيل
      getDownloadURL(uploadTask.snapshot.ref).then((downloadURL) => {
        // حفظ بيانات المنتج في قاعدة البيانات
        const newProductRef = push(ref(database, 'products'));
        set(newProductRef, {
          title: title,
          description: description,
          price: price,
          location: location,
          category: category,
          imageUrl: downloadURL,
          userId: user.uid,
          timestamp: new Date().getTime()
        }).then(() => {
          // إظهار رسالة النجاح وإخفاء النموذج
          postForm.classList.add('hidden');
          successMessage.classList.remove('hidden');
        }).catch((error) => {
          console.error('خطأ في حفظ البيانات:', error);
          alert('حدث خطأ أثناء حفظ البيانات');
        });
      });
    }
  );
});

// التحقق من حالة المستخدم
onAuthStateChanged(auth, (user) => {
  if (!user) {
    alert('يجب تسجيل الدخول أولاً');
    window.location.href = 'login.html';
  }
});