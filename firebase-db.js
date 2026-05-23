// 1. استيراد مكتبات Firebase السحابية الرسمية للويب
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.11.0/firebase-app.js";
import { 
  getFirestore, collection, addDoc, getDocs, query, where, updateDoc, doc, orderBy, serverTimestamp 
} from "https://www.gstatic.com/firebasejs/10.11.0/firebase-firestore.js";

// 2. إعدادات الربط الخاصة بمشروعك الفعلي (youssef-fitness)
const firebaseConfig = {
  apiKey: "AIzaSyAAovfUMybQ5OPot6ulI6w8cWvK8zmsOxE",
  authDomain: "youssef-fitness.firebaseapp.com",
  projectId: "youssef-fitness",
  storageBucket: "youssef-fitness.firebasestorage.app",
  messagingSenderId: "452372130585",
  appId: "1:452372130585:web:1df93b1263124cc0f37388",
  measurementId: "G-719K22EQV8"
};

// 3. تهيئة التطبيق وقاعدة البيانات السحابية
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);

/* ==================== نظام المستخدمين والتحقق السحابي ==================== */

// إنشاء حساب جديد على السيرفر السحابي
export async function registerUserCloud(name, phone, password) {
  try {
    const usersRef = collection(db, "yh_users");
    // التحقق من عدم تكرار رقم الهاتف
    const q = query(usersRef, where("phone", "==", phone));
    const querySnapshot = await getDocs(q);
    
    if (!querySnapshot.empty) {
      alert('هذا الرقم مسجل بالفعل! الرجاء تسجيل الدخول.');
      return null;
    }

    const newUser = {
      name: name,
      phone: phone,
      password: password,
      subscribed: false,
      createdAt: new Date().toISOString()
    };

    const docRef = await addDoc(usersRef, newUser);
    newUser.id = docRef.id; // تعيين المعرف السحابي الفريد للمستخدم
    
    localStorage.setItem('currentUser', JSON.stringify(newUser));
    alert('تم إنشاء حسابك بنجاح وحفظه سحابياً!');
    return newUser;
  } catch (error) {
    console.error("حدث خطأ أثناء التسجيل السحابي:", error);
    alert("فشل اتصال السيرفر.");
    return null;
  }
}

// تسجيل الدخول والتحقق من السيرفر السحابي
export async function loginUserCloud(phone, password) {
  try {
    const usersRef = collection(db, "yh_users");
    const q = query(usersRef, where("phone", "==", phone), where("password", "==", password));
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
      alert('رقم الهاتف أو كلمة السر غير صحيحة، أو الحساب غير موجود.');
      return null;
    }

    let userData = {};
    querySnapshot.forEach((doc) => {
      userData = doc.data();
      userData.id = doc.id; 
    });

    localStorage.setItem('currentUser', JSON.stringify(userData));
    alert(`أهلاً بك مجدداً يا كابتن: ${userData.name}`);
    return userData;
  } catch (error) {
    console.error("خطأ في تسجيل الدخول السحابي:", error);
    return null;
  }
}

// جلب كافة المستخدمين للوحة الكابتن
export async function getAllUsersCloud() {
  try {
    const querySnapshot = await getDocs(collection(db, "yh_users"));
    let users = [];
    querySnapshot.forEach((doc) => {
      users.push({ id: doc.id, ...doc.data() });
    });
    return users;
  } catch (e) {
    console.error("خطأ في جلب المستخدمين:", e);
    return [];
  }
}

// تفعيل أو إلغاء تفعيل اشتراك العميل سحابياً
export async function toggleUserSubscriptionCloud(userId, currentStatus) {
  try {
    const userDoc = doc(db, "yh_users", userId);
    await updateDoc(userDoc, { subscribed: !currentStatus });
    return true;
  } catch (e) {
    console.error("خطأ في تحديث حالة الاشتراك:", e);
    return false;
  }
}

/* ==================== نظام التمارين والدايت السحابي ==================== */

// إضافة تمرين جديد من لوحة المدرب
export async function addWorkoutCloud(workout) {
  try {
    await addDoc(collection(db, "yh_workouts"), workout);
    return true;
  } catch (e) { console.error(e); return false; }
}

// جلب التمارين لعرضها للمشتركين
export async function getWorkoutsCloud() {
  try {
    const snapshot = await getDocs(collection(db, "yh_workouts"));
    let list = [];
    snapshot.forEach(doc => list.push({id: doc.id, ...doc.data()}));
    return list;
  } catch (e) { return []; }
}

// إضافة خطة دايت جديدة
export async function addDietCloud(dietPlan) {
  try {
    await addDoc(collection(db, "yh_diets"), dietPlan);
    return true;
  } catch (e) { console.error(e); return false; }
}

// جلب خطط الدايت للمشتركين
export async function getDietsCloud() {
  try {
    const snapshot = await getDocs(collection(db, "yh_diets"));
    let list = [];
    snapshot.forEach(doc => list.push({id: doc.id, ...doc.data()}));
    return list;
  } catch (e) { return []; }
}

/* ==================== نظام الرسائل والشات المباشر سحابياً ==================== */

// إرسال رسالة (نصية أو صورة دفع)
export async function sendChatMessageCloud(senderId, senderName, receiverId, text, type = "text") {
  try {
    const msg = {
      senderId,
      senderName,
      receiverId,
      text,
      type,
      timestamp: new Date().toISOString()
    };
    await addDoc(collection(db, "yh_messages"), msg);
    return true;
  } catch (e) { console.error(e); return false; }
}

// جلب رسائل المحادثة بين العميل والمدرب مرتبة زمنياً
export async function getChatMessagesCloud(userId1, userId2) {
  try {
    const snapshot = await getDocs(collection(db, "yh_messages"));
    let msgs = [];
    snapshot.forEach(doc => {
      const data = doc.data();
      if ((data.senderId === userId1 && data.receiverId === userId2) || 
          (data.senderId === userId2 && data.receiverId === userId1)) {
        msgs.push(data);
      }
    });
    return msgs.sort((a,b) => new Date(a.timestamp) - new Date(b.timestamp));
  } catch (e) { return []; }
}