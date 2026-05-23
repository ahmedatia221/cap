/* coach.js - التحكم وإدارة لوحة تحكم الكابتن سحابياً */
import { 
  getAllUsersCloud, toggleUserSubscriptionCloud, addWorkoutCloud, addDietCloud, getChatMessagesCloud, sendChatMessageCloud 
} from './firebase-db.js';

const $ = (sel) => document.querySelector(sel);

// 1. جلب وعرض قائمة اللاعبين المسجلين في Firebase مع التحكم بحالة تفعيل حساباتهم
async function renderUsers() {
  const usersList = $('#usersList');
  if (!usersList) return;
  
  usersList.innerHTML = "<p>جاري تحميل المشتركين من قاعدة البيانات السحابية...</p>";
  const users = await getAllUsersCloud();
  
  if(users.length === 0) { usersList.innerHTML = "<p>لا يوجد مشتركين مسجلين في الموقع حالياً.</p>"; return; }
  
  usersList.innerHTML = users.map(u => `
    <div class="card user-item" style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px; padding:15px; border-radius:10px; background:rgba(255,255,255,0.02)">
      <div>
        <strong style="font-size:1.1rem; color:#fff">${u.name}</strong> <span style="color:#9aa1a6">(${u.phone})</span>
        <br><small>حالة العميل الماليّة: ${u.subscribed ? '<span style="color:#00ff7a; font-weight:bold">مفعّل ونشط</span>' : '<span style="color:#ff3860; font-weight:bold">غير نشط (مغلق)</span>'}</small>
      </div>
      <button class="btn ${u.subscribed ? 'ghost' : 'primary'}" data-id="${u.id}" data-status="${u.subscribed}">
        ${u.subscribed ? 'إلغاء التفعيل' : 'تفعيل الاشتراك الآن سحابياً'}
      </button>
    </div>
  `).join('');

  // تشغيل أزرار التحكم الفوري في اشتراكات العملاء سحابياً
  document.querySelectorAll('.user-item button').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      const userId = e.target.getAttribute('data-id');
      const currentStatus = e.target.getAttribute('data-status') === 'true';
      const success = await toggleUserSubscriptionCloud(userId, currentStatus);
      if(success) { 
        alert('تم تحديث حالة اشتراك هذا اللاعب بنجاح على السيرفر!'); 
        renderUsers(); 
      }
    });
  });
}

// 2. معالجة ونشر التمارين الرياضية مباشرة على Firebase
if ($('#addWorkoutForm')) {
  $('#addWorkoutForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const workout = {
      name: $('#w-name').value,
      video: $('#w-video').value,
      rounds: $('#w-rounds').value,
      reps: $('#w-reps').value,
      desc: $('#w-desc').value
    };
    
    const success = await addWorkoutCloud(workout);
    if(success) { 
      alert('تم نشر جدول التمرين بنجاح ووصل لجميع اللاعبين المفعّلين!'); 
      $('#addWorkoutForm').reset(); 
    }
  });
}

// 3. معالجة ونشر خطة دايت وأنظمة غذائية سحابية
if ($('#addDietForm')) {
  $('#addDietForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const dietPlan = Object.fromEntries(formData.entries());
    
    const success = await addDietCloud(dietPlan);
    if(success) { 
      alert('تم حفظ ونشر نظام الدايت الغذائي بنجاح على قاعدة البيانات السحابية!'); 
      e.target.reset(); 
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  renderUsers();
});