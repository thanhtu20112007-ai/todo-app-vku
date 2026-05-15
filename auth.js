// =========================================
// auth.js – Xử lý đăng nhập & đăng ký
// Dữ liệu user lưu trong localStorage
// =========================================


// --- CHUYỂN TAB: Đăng nhập / Đăng ký ---
function showTab(tab) {
  const isLogin = tab === 'login';

  // Ẩn/hiện form
  document.getElementById('form-login').classList.toggle('d-none', !isLogin);
  document.getElementById('form-register').classList.toggle('d-none', isLogin);

  // Đổi màu tab active
  document.getElementById('btn-login-tab').classList.toggle('active', isLogin);
  document.getElementById('btn-register-tab').classList.toggle('active', !isLogin);

  // Xóa thông báo cũ
  hideAlert();
}


// --- HIỆN THÔNG BÁO ---
function showAlert(message, type = 'danger') {
  // type: 'danger' = đỏ lỗi, 'success' = xanh thành công
  const box = document.getElementById('alert-box');
  box.className = `alert alert-${type}`;
  box.textContent = message;
  box.classList.remove('d-none');
}

function hideAlert() {
  document.getElementById('alert-box').classList.add('d-none');
}


// --- ĐĂNG KÝ ---
function handleRegister() {
  const name     = document.getElementById('reg-name').value.trim();
  const email    = document.getElementById('reg-email').value.trim();
  const password = document.getElementById('reg-password').value;

  // Kiểm tra bỏ trống
  if (!name || !email || !password) {
    showAlert('Vui lòng điền đầy đủ thông tin!');
    return;
  }

  // Kiểm tra mật khẩu đủ dài
  if (password.length < 6) {
    showAlert('Mật khẩu phải có ít nhất 6 ký tự!');
    return;
  }

  // Lấy danh sách user hiện có (hoặc mảng rỗng nếu chưa có)
  const users = JSON.parse(localStorage.getItem('users') || '[]');

  // Kiểm tra email đã tồn tại chưa
  const existed = users.find(u => u.email === email);
  if (existed) {
    showAlert('Email này đã được đăng ký!');
    return;
  }

  // Tạo user mới và lưu vào danh sách
  users.push({ name, email, password });
  localStorage.setItem('users', JSON.stringify(users));

  // Thông báo thành công và chuyển sang tab đăng nhập
  showAlert('Đăng ký thành công! Hãy đăng nhập.', 'success');

  // Bug fix: xóa form đăng ký sau khi thành công
  document.getElementById('reg-name').value = '';
  document.getElementById('reg-email').value = '';
  document.getElementById('reg-password').value = '';

  setTimeout(() => showTab('login'), 1500);
}


// --- ĐĂNG NHẬP ---
function handleLogin() {
  const email    = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;

  if (!email || !password) {
    showAlert('Vui lòng nhập email và mật khẩu!');
    return;
  }

  // Tìm user khớp email + password
  const users = JSON.parse(localStorage.getItem('users') || '[]');
  const user  = users.find(u => u.email === email && u.password === password);

  if (!user) {
    showAlert('Email hoặc mật khẩu không đúng!');
    return;
  }

  // Lưu phiên đăng nhập (session)
  localStorage.setItem('session', JSON.stringify({ name: user.name, email: user.email }));

  // Chuyển sang trang chính
  window.location.href = 'home.html';
}


// --- TỰ CHUYỂN TRANG NẾU ĐÃ ĐĂNG NHẬP ---
// (Khi vào lại trang login mà đã login rồi → vào thẳng home)
window.onload = function () {
  const session = localStorage.getItem('session');
  if (session) {
    window.location.href = 'home.html';
  }
};
