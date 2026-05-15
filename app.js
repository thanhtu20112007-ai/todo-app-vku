// =========================================
// app.js – Xử lý Todo List (Level Scaling, Grouping & Time Units)
// =========================================

let todos       = [];
let activeFilter = 'all'; 
let userStats   = { level: 1, exp: 0 };

// --- KHỞI ĐỘNG KHI TRANG LOAD ---
window.onload = function () {
  const session = JSON.parse(localStorage.getItem('session'));
  if (!session) {
    window.location.href = 'index.html';
    return;
  }

  document.getElementById('display-name').textContent = session.name;
  document.getElementById('display-name-mobile').textContent = session.name;

  const todoKey = 'todos_' + session.email;
  const statsKey = 'stats_' + session.email;
  todos = JSON.parse(localStorage.getItem(todoKey) || '[]');
  userStats = JSON.parse(localStorage.getItem(statsKey) || '{"level": 1, "exp": 0}');

  const dateInput = document.getElementById('todo-date');
  if(dateInput) dateInput.valueAsDate = new Date();

  renderStats();
  renderTodos();
};

// --- LƯU DỮ LIỆU ---
function saveSystemData() {
  const session = JSON.parse(localStorage.getItem('session'));
  if (!session) return window.location.href = 'index.html';
  
  localStorage.setItem('todos_' + session.email, JSON.stringify(todos));
  localStorage.setItem('stats_' + session.email, JSON.stringify(userStats));
}

// --- LOGIC GAMIFICATION: LEVEL SCALING ---
function addExp(amount) {
  userStats.exp += amount;
  
  let maxExp = userStats.level * 100;
  
  while (userStats.exp >= maxExp) {
    userStats.exp -= maxExp; 
    userStats.level += 1;
    maxExp = userStats.level * 100; 
    alert(`🎉 Thăng cấp! Chúc mừng bạn đã đạt Level ${userStats.level}!`);
  }
  
  saveSystemData();
  renderStats();
}

function renderStats() {
  const levelEl = document.getElementById('user-level');
  const expEl = document.getElementById('user-exp');
  const expBar = document.getElementById('exp-bar');
  
  const maxExp = userStats.level * 100;

  if(levelEl) levelEl.textContent = userStats.level;
  if(expEl) expEl.textContent = `${userStats.exp} / ${maxExp} EXP`;
  if(expBar) expBar.style.width = `${(userStats.exp / maxExp) * 100}%`;
}

// --- THÊM TODO (CÓ SỐ LƯỢNG VÀ ĐƠN VỊ THỜI GIAN) ---
function addTodo() {
  const input = document.getElementById('todo-input');
  const dateInput = document.getElementById('todo-date');
  const timeInput = document.getElementById('todo-time');
  const timeUnitInput = document.getElementById('todo-time-unit'); // Lấy đơn vị thời gian
  const priorityInput = document.getElementById('todo-priority');
  
  const text  = input.value.trim();
  if (!text) return;

  const newTodo = {
    id:   Date.now(),
    text: text,
    done: false,
    selected: false,
    dueDate: dateInput ? dateInput.value : '',
    estTime: timeInput ? timeInput.value : '', 
    estTimeUnit: timeUnitInput ? timeUnitInput.value : 'phút', // Lưu đơn vị
    priority: priorityInput ? priorityInput.value : 'medium',
    expClaimed: false
  };

  todos.unshift(newTodo);
  saveSystemData();
  renderTodos();

  input.value = '';
  if(timeInput) timeInput.value = ''; 
  // Reset lại mặc định là phút
  if(timeUnitInput) timeUnitInput.value = 'phút'; 
  input.focus();
}

// --- CHỈNH SỬA TODO ---
function editTodo(id) {
  const todo = todos.find(t => t.id === id);
  if (todo) {
    const newText = prompt("Sửa lại nội dung nhiệm vụ:", todo.text);
    if (newText !== null && newText.trim() !== "") {
      todo.text = newText.trim();
      saveSystemData();
      renderTodos();
    }
  }
}

// --- HỆ THỐNG ĐIỂM EXP TÙY CHỈNH THEO ĐỘ KHÓ ---
function toggleTodo(id) {
  const todo = todos.find(t => t.id === id);
  if (todo) {
    todo.done = !todo.done;
    
    if (todo.done && !todo.expClaimed) {
      todo.expClaimed = true;
      
      let expGained = 20; 
      if (todo.priority === 'low') expGained = 10;
      if (todo.priority === 'medium') expGained = 20;
      if (todo.priority === 'high') expGained = 30;
      
      addExp(expGained); 
    }

    saveSystemData();
    renderTodos();
  }
}

// --- CÁC TÍNH NĂNG XÓA VÀ CHỌN LỌC ---
function deleteTodo(id) {
  todos = todos.filter(t => t.id !== id);
  saveSystemData();
  renderTodos();
}

function deleteSelected() {
  todos = todos.filter(t => !t.selected);
  const selectAllBtn = document.getElementById('selectAll');
  if(selectAllBtn) selectAllBtn.checked = false;
  saveSystemData();
  renderTodos();
}

function toggleSelect(id) {
  const todo = todos.find(t => t.id === id);
  if (todo) {
    todo.selected = !todo.selected;
    saveSystemData(); 
    renderTodos();
  }
}

function toggleSelectAll() {
  const selectAllBtn = document.getElementById('selectAll');
  if(!selectAllBtn) return;
  
  const isChecked = selectAllBtn.checked;
  let filtered = getFilteredTodos();
  filtered.forEach(t => t.selected = isChecked);
  saveSystemData();
  renderTodos();
}

function setFilter(filter) {
  activeFilter = filter;
  document.getElementById('filter-all').classList.toggle('active', filter === 'all');
  document.getElementById('filter-active').classList.toggle('active', filter === 'active');
  document.getElementById('filter-done').classList.toggle('active', filter === 'done');
  renderTodos();
}

function getFilteredTodos() {
  if (activeFilter === 'active') return todos.filter(t => !t.done);
  if (activeFilter === 'done') return todos.filter(t => t.done);
  return todos;
}

// --- TẠO HTML CHO 1 DÒNG NHIỆM VỤ ---
function createTodoItemHTML(todo, today) {
    let priorityBadge = '';
    if (todo.priority === 'high') priorityBadge = '<span class="badge-tag tag-high">🔴 Khẩn cấp</span>';
    else if (todo.priority === 'medium') priorityBadge = '<span class="badge-tag tag-medium">🟡 Bình thường</span>';
    else if (todo.priority === 'low') priorityBadge = '<span class="badge-tag tag-low">🟢 Thong thả</span>';

    let dateBadge = '';
    if (todo.dueDate) {
        const isOverdue = (todo.dueDate < today) && !todo.done;
        const badgeClass = isOverdue ? 'tag-overdue' : 'tag-date';
        const d = todo.dueDate.split('-'); 
        const formattedDate = `${d[2]}/${d[1]}/${d[0]}`; 
        dateBadge = `<span class="badge-tag ${badgeClass}">📅 ${formattedDate} ${isOverdue ? '(Quá hạn)' : ''}</span>`;
    }

    // Hiển thị thời gian + Đơn vị
    let timeBadge = '';
    if (todo.estTime) {
        // Nếu todo cũ không có estTimeUnit, mặc định hiển thị là 'phút'
        const unit = todo.estTimeUnit ? todo.estTimeUnit : 'phút';
        timeBadge = `<span class="badge-tag tag-time">⏳ ${todo.estTime} ${unit}</span>`;
    }

    return `
    <div class="todo-item ${todo.done ? 'done' : ''} ${todo.selected ? 'selected' : ''}">
      <div class="item-left">
          <input type="checkbox" class="todo-check" ${todo.done ? 'checked' : ''} onchange="toggleTodo(${todo.id})" title="Hoàn thành" />
      </div>
      <div class="todo-content">
        <div class="todo-text">${escapeHtml(todo.text)}</div>
        <div class="todo-meta">
            ${priorityBadge}
            ${timeBadge}
            ${dateBadge}
        </div>
      </div>
      <div class="item-right">
          <button class="btn-action edit" onclick="editTodo(${todo.id})" title="Chỉnh sửa">✏️</button>
          <div class="divider"></div>
          <input type="checkbox" class="select-check" ${todo.selected ? 'checked' : ''} onchange="toggleSelect(${todo.id})" title="Chọn để xóa" />
          <button class="btn-action delete" onclick="deleteTodo(${todo.id})" title="Xóa luôn">🗑️</button>
      </div>
    </div>
    `;
}

// --- RENDER GIAO DIỆN CHÍNH ---
function renderTodos() {
  let filtered = getFilteredTodos();
  const list = document.getElementById('todo-list');
  const empty = document.getElementById('empty-state');
  
  document.getElementById('todo-count').textContent = filtered.length;
  document.getElementById('todo-summary').textContent = `${todos.filter(t => t.done).length} / ${todos.length} nhiệm vụ hoàn thành`;

  if (filtered.length === 0) {
    list.innerHTML = '';
    const emptyMsg = document.querySelector('#empty-state p');
    if (todos.length === 0) emptyMsg.textContent = 'Chưa có nhiệm vụ nào. Nhận quest đi!';
    else if (activeFilter === 'active') emptyMsg.textContent = '🎉 Bạn đã cày xong mọi nhiệm vụ!';
    else if (activeFilter === 'done') emptyMsg.textContent = 'Chưa có nhiệm vụ nào được đánh dấu hoàn thành.';
    
    empty.classList.remove('d-none');
    return;
  }
  empty.classList.add('d-none');

  const selectAllBtn = document.getElementById('selectAll');
  if (selectAllBtn) {
    selectAllBtn.checked = filtered.length > 0 && filtered.every(t => t.selected);
  }

  const today = new Date().toISOString().split('T')[0];

  // LOGIC PHÂN CHIA DANH MỤC TRONG TAB "CHƯA XONG"
  if (activeFilter === 'active') {
      const highTodos = filtered.filter(t => t.priority === 'high');
      const medTodos = filtered.filter(t => t.priority === 'medium');
      const lowTodos = filtered.filter(t => t.priority === 'low');
      
      let html = '';
      
      if (highTodos.length > 0) {
          html += `<div class="priority-group-title text-danger">🔴 Ưu tiên Khẩn cấp</div>`;
          html += highTodos.map(t => createTodoItemHTML(t, today)).join('');
      }
      if (medTodos.length > 0) {
          html += `<div class="priority-group-title text-warning">🟡 Cần làm (Bình thường)</div>`;
          html += medTodos.map(t => createTodoItemHTML(t, today)).join('');
      }
      if (lowTodos.length > 0) {
          html += `<div class="priority-group-title text-success">🟢 Thong thả</div>`;
          html += lowTodos.map(t => createTodoItemHTML(t, today)).join('');
      }
      
      list.innerHTML = html;
  } else {
      list.innerHTML = filtered.map(t => createTodoItemHTML(t, today)).join('');
  }
}

// --- ĐĂNG XUẤT ---
function handleLogout() {
  localStorage.removeItem('session');
  window.location.href = 'index.html';
}

// --- BẢO VỆ KHỎI XSS ---
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}