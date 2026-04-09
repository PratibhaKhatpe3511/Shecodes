// ===== STATE =====
let currentUser = null;
let activeFilter = 'all';
let priceType = 'free';

const MATERIALS = [
  { id:1, emoji:'📘', bg:'#1a1f35', title:'Complete Data Structures & Algorithms', seller:'Priya M.', college:'IIT Bombay', subject:'cs', type:'Notes', pages:180, rating:4.9, reviews:142, price:0, tag:'Free' },
  { id:2, emoji:'📊', bg:'#1a2a1f', title:'Microeconomics — Full Semester Notes', seller:'Rahul K.', college:'DU', subject:'econ', type:'Notes', pages:90, rating:4.7, reviews:87, price:79, tag:'Bestseller' },
  { id:3, emoji:'🔬', bg:'#1f1a2a', title:'Quantum Physics Past Papers 2018–2024', seller:'Sneha T.', college:'BITS Pilani', subject:'physics', type:'Past Papers', pages:60, rating:4.8, reviews:63, price:49, tag:'Trending' },
  { id:4, emoji:'🧮', bg:'#2a1f1a', title:'Linear Algebra — Solved Examples', seller:'Aditya P.', college:'NIT Trichy', subject:'math', type:'Notes', pages:120, rating:4.6, reviews:55, price:0, tag:'Free' },
  { id:5, emoji:'💼', bg:'#1a2225', title:'Strategic Management MBA Notes', seller:'Kavita S.', college:'IIM Ahmedabad', subject:'mgmt', type:'Notes', pages:200, rating:4.9, reviews:201, price:149, tag:'Premium' },
  { id:6, emoji:'🖥️', bg:'#151d2e', title:'Operating Systems — Complete Guide', seller:'Dev R.', college:'IIT Delhi', subject:'cs', type:'Notes', pages:145, rating:4.8, reviews:118, price:99, tag:'Top rated' },
  { id:7, emoji:'📐', bg:'#1e1f28', title:'Engineering Mathematics Vol. 1 & 2', seller:'Meera J.', college:'VIT', subject:'math', type:'Notes', pages:230, rating:4.5, reviews:74, price:0, tag:'Free' },
  { id:8, emoji:'⚗️', bg:'#1f2219', title:'Organic Chemistry Reaction Sheets', seller:'Arjun N.', college:'IISC', subject:'chem', type:'Cheat sheets', pages:30, rating:4.7, reviews:49, price:29, tag:'Quick read' },
];

let userPurchases = [];
let userListings = [];

// ===== RENDER CARDS =====
function renderCards(data) {
  const grid = document.getElementById('cards-grid');
  if (!data.length) {
    grid.innerHTML = '<p style="color:var(--muted);grid-column:1/-1;text-align:center;padding:40px 0">No materials found for this filter.</p>';
    return;
  }
  grid.innerHTML = data.map(m => `
    <div class="card" onclick="openBuy(${m.id})">
      <div class="card-thumb" style="background:${m.bg}">${m.emoji}</div>
      <div class="card-body">
        <div class="card-tags">
          <span class="tag">${m.type}</span>
          <span class="tag ${m.price===0?'tag-green':''}">${m.tag}</span>
        </div>
        <div class="card-title">${m.title}</div>
        <div class="card-meta">by ${m.seller} · ${m.college} · ${m.pages}p</div>
      </div>
      <div class="card-footer">
        <div class="price ${m.price===0?'price-free':''}">${m.price===0?'Free':'₹'+m.price}</div>
        <div class="rating">★ ${m.rating} <span style="color:var(--muted)">(${m.reviews})</span></div>
      </div>
    </div>
  `).join('');
}

function filterCards() {
  const q = document.getElementById('search-input').value.toLowerCase();
  let filtered = MATERIALS.filter(m => {
    const matchFilter = activeFilter==='all' || m.subject===activeFilter || (activeFilter==='free' && m.price===0);
    const matchSearch = !q || m.title.toLowerCase().includes(q) || m.subject.includes(q) || m.seller.toLowerCase().includes(q);
    return matchFilter && matchSearch;
  });
  renderCards(filtered);
}

function setFilter(f, el) {
  activeFilter = f;
  document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
  el.classList.add('active');
  filterCards();
}

// ===== AUTH =====
function handleLogin() {
  const email = document.getElementById('login-email').value.trim();
  const pass = document.getElementById('login-password').value;
  if (!email || !pass) { showToast('⚠️','Please fill in all fields'); return; }
  currentUser = { name: email.split('@')[0].replace('.',' '), email, college: 'Your College', initials: email[0].toUpperCase() };
  closeModal('login-modal');
  updateAuthUI();
  showToast('👋', 'Welcome back, ' + currentUser.name + '!');
}

function handleSignup() {
  const fname = document.getElementById('signup-fname').value.trim();
  const lname = document.getElementById('signup-lname').value.trim();
  const email = document.getElementById('signup-email').value.trim();
  const college = document.getElementById('signup-college').value.trim();
  const pass = document.getElementById('signup-password').value;
  if (!fname || !email || !college || !pass) { showToast('⚠️','Please fill in all fields'); return; }
  currentUser = { name: fname + (lname?' '+lname:''), email, college, initials: fname[0].toUpperCase() };
  closeModal('signup-modal');
  updateAuthUI();
  showToast('🎉','Account created! Welcome, ' + fname + '!');
}

function logout() {
  currentUser = null;
  userPurchases = [];
  userListings = [];
  updateAuthUI();
  showSection('home');
  showToast('👋','Logged out successfully');
}

function requireAuth(fn) {
  if (!currentUser) { openModal('login-modal'); return; }
  fn();
}

function updateAuthUI() {
  const isLoggedIn = !!currentUser;
  document.getElementById('guest-nav').style.display = isLoggedIn ? 'none' : 'flex';
  document.getElementById('user-nav').style.display = isLoggedIn ? 'flex' : 'none';
  if (isLoggedIn) {
    document.getElementById('user-avatar-nav').textContent = currentUser.initials;
    document.getElementById('user-name-nav').textContent = currentUser.name.split(' ')[0];
  }
}

// ===== SELL =====
function openSell() { openModal('sell-modal'); }

function setPriceType(type) {
  priceType = type;
  document.getElementById('pt-free').classList.toggle('active', type==='free');
  document.getElementById('pt-paid').classList.toggle('active', type==='paid');
  document.getElementById('price-field').style.display = type==='paid' ? 'block' : 'none';
}

function handleSell() {
  const title = document.getElementById('sell-title').value.trim();
  const subject = document.getElementById('sell-subject').value;
  const type = document.getElementById('sell-type').value;
  if (!title) { showToast('⚠️','Please add a title'); return; }
  const price = priceType==='paid' ? parseInt(document.getElementById('sell-price').value)||0 : 0;
  const newItem = {
    id: Date.now(), emoji: '📄', bg: '#1a1f2a',
    title, seller: currentUser.name, college: currentUser.college,
    subject: subject.toLowerCase().split(' ')[0], type,
    pages: Math.floor(Math.random()*100)+20,
    rating: 0, reviews: 0, price, tag: price===0?'Free':'New'
  };
  MATERIALS.unshift(newItem);
  userListings.push(newItem);
  closeModal('sell-modal');
  document.getElementById('sell-title').value = '';
  document.getElementById('sell-desc').value = '';
  filterCards();
  showToast('🚀','Your listing is live!');
}

// ===== BUY =====
function openBuy(id) {
  if (!currentUser) { openModal('login-modal'); return; }
  const m = MATERIALS.find(x => x.id === id);
  if (!m) return;
  document.getElementById('buy-title').textContent = m.title;
  document.getElementById('buy-meta').textContent = `by ${m.seller} · ${m.college}`;
  document.getElementById('buy-price-display').textContent = m.price===0 ? 'Free' : '₹'+m.price;
  document.getElementById('buy-btn-label').textContent = m.price===0 ? 'Download free' : 'Pay & Download';
  document.getElementById('buy-modal').dataset.itemId = id;
  openModal('buy-modal');
}

function handleBuy() {
  const id = parseInt(document.getElementById('buy-modal').dataset.itemId);
  const m = MATERIALS.find(x => x.id === id);
  if (!m) return;
  if (!userPurchases.find(p => p.id===id)) userPurchases.push(m);
  closeModal('buy-modal');
  showToast('📥', m.price===0 ? 'Downloaded successfully!' : 'Payment successful! Download started.');
}

// ===== PROFILE =====
function showSection(name) {
  document.getElementById('home-section').style.display = name==='home' ? 'block' : 'none';
  document.getElementById('profile-section').style.display = name==='profile' ? 'block' : 'none';
  if (name==='profile' && currentUser) {
    document.getElementById('profile-name').textContent = currentUser.name;
    document.getElementById('profile-email').textContent = currentUser.email;
    document.getElementById('profile-college').textContent = currentUser.college;
    document.getElementById('profile-avatar').textContent = currentUser.initials;
    renderPurchasesList();
    renderListingsList();
  }
}

function switchProfileTab(tab, el) {
  document.querySelectorAll('.profile-tab').forEach(t => t.classList.remove('active'));
  el.classList.add('active');
  document.getElementById('tab-purchases').style.display = tab==='purchases' ? 'flex' : 'none';
  document.getElementById('tab-listings').style.display = tab==='listings' ? 'flex' : 'none';
}

function renderPurchasesList() {
  const el = document.getElementById('tab-purchases');
  if (!userPurchases.length) {
    el.innerHTML = '<p style="color:var(--muted);text-align:center;padding:40px 0">No purchases yet. <button onclick="showSection(\'home\')" style="background:none;border:none;color:var(--accent2);cursor:pointer;font-family:var(--font-body)">Browse materials</button></p>';
    return;
  }
  el.innerHTML = userPurchases.map(m => `
    <div class="purchase-item">
      <div class="purchase-icon" style="background:${m.bg}">${m.emoji}</div>
      <div class="purchase-info">
        <div class="purchase-title">${m.title}</div>
        <div class="purchase-meta">by ${m.seller} · ${m.type}</div>
      </div>
      <div style="font-family:var(--font-display);font-weight:700;color:var(--accent)">${m.price===0?'Free':'₹'+m.price}</div>
    </div>
  `).join('');
}

function renderListingsList() {
  const el = document.getElementById('tab-listings');
  if (!userListings.length) {
    el.innerHTML = '<p style="color:var(--muted);text-align:center;padding:40px 0">No listings yet. <button onclick="openSell()" style="background:none;border:none;color:var(--accent2);cursor:pointer;font-family:var(--font-body)">Create one</button></p>';
    return;
  }
  el.innerHTML = userListings.map(m => `
    <div class="purchase-item">
      <div class="purchase-icon" style="background:${m.bg}">${m.emoji}</div>
      <div class="purchase-info">
        <div class="purchase-title">${m.title}</div>
        <div class="purchase-meta">${m.subject} · ${m.type}</div>
      </div>
      <div style="font-family:var(--font-display);font-weight:700;color:var(--accent)">${m.price===0?'Free':'₹'+m.price}</div>
    </div>
  `).join('');
}

// ===== MODALS =====
function openModal(id) {
  document.getElementById(id).classList.add('open');
}
function closeModal(id) {
  document.getElementById(id).classList.remove('open');
}
function switchModal(from, to) {
  closeModal(from);
  setTimeout(() => openModal(to), 150);
}
document.querySelectorAll('.modal-backdrop').forEach(el => {
  el.addEventListener('click', e => { if (e.target === el) el.classList.remove('open'); });
});

// ===== TOAST =====
let toastTimer;
function showToast(icon, msg) {
  clearTimeout(toastTimer);
  document.getElementById('toast-icon').textContent = icon;
  document.getElementById('toast-msg').textContent = msg;
  const t = document.getElementById('toast');
  t.classList.add('show');
  toastTimer = setTimeout(() => t.classList.remove('show'), 3200);
}

// ===== MISC =====
function scrollToCards() {
  document.getElementById('cards-section').scrollIntoView({ behavior: 'smooth' });
}

// Init
renderCards(MATERIALS);