let products = JSON.parse(localStorage.getItem('myProducts')) || [];
let cart = [];
let currentUser = null;
let currentTab = 'orders';

// --- SUPPORT LOGIC ---
function contactSupport(type) {
    const s = JSON.parse(localStorage.getItem('bizSettings')) || { wa: "9289835188", del: "9289835188" };
    let num = (type === 'care') ? s.wa : s.del;
    let msg = (type === 'care') ? "Hello Support, I have a problem with my order." : "Hello Delivery Partner, where is my order?";
    window.open(`https://wa.me/91${num}?text=${encodeURIComponent(msg)}`, '_blank');
}

// --- AUTH ---
function userReg() {
    const e = document.getElementById('uE').value, p = document.getElementById('uP').value;
    if(!e || !p) return alert("Fill details");
    let users = JSON.parse(localStorage.getItem('allUsers')) || [];
    users.push({email: e, pass: p});
    localStorage.setItem('allUsers', JSON.stringify(users));
    alert("Account Created!");
}

function userLogin() {
    const e = document.getElementById('uE').value, p = document.getElementById('uP').value;
    let users = JSON.parse(localStorage.getItem('allUsers')) || [];
    if(users.find(x => x.email === e && x.pass === p)) {
        currentUser = e;
        document.getElementById('userUI').innerHTML = `<h3>✅ Active</h3><p>${e}</p><button onclick="location.reload()">Logout</button>`;
        document.getElementById('adminUI').style.display = "none";
        syncPay();
    } else { alert("Error!"); }
}

function adminLogin() {
    const id = document.getElementById('aI').value, ps = document.getElementById('aP').value;
    if(id === 'Deepak9650' && ps === '@Deepak85') {
        document.getElementById('adminPanel').style.display = "block";
        document.getElementById('shopBox').style.display = "none";
        document.getElementById('authBox').style.display = "none";
        showTab('orders');
    } else { alert("Denied!"); }
}

// --- ADMIN ---
function saveSet() {
    const wa = document.getElementById('setWA').value;
    const del = document.getElementById('setDel').value;
    const upi = document.getElementById('setUpi').value;
    const qr = document.getElementById('setQr').files[0];
    let s = JSON.parse(localStorage.getItem('bizSettings')) || { wa: "9289835188" };
    
    s.wa = wa || s.wa;
    s.del = del || s.del || s.wa;
    s.upi = upi || s.upi;

    if(qr) {
        const r = new FileReader();
        r.onload = (e) => { s.qr = e.target.result; localStorage.setItem('bizSettings', JSON.stringify(s)); alert("Saved!"); };
        r.readAsDataURL(qr);
    } else {
        localStorage.setItem('bizSettings', JSON.stringify(s));
        alert("Updated!");
    }
}

function addP() {
    const n = document.getElementById('pn').value, p = document.getElementById('pp').value, f = document.getElementById('pi').files[0];
    if(!f) return alert("Photo required");
    const r = new FileReader();
    r.onload = (e) => {
        products.push({name: n, price: parseInt(p), img: e.target.result, stock: true});
        localStorage.setItem('myProducts', JSON.stringify(products));
        renderP(); alert("Added!");
    };
    r.readAsDataURL(f);
}

// --- TABS ---
function showTab(t) {
    currentTab = t;
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('tab-active'));
    renderWork();
}

function renderWork() {
    const work = document.getElementById('adminWork');
    if(currentTab === 'orders') {
        const os = JSON.parse(localStorage.getItem('orders')) || [];
        work.innerHTML = os.reverse().map(o => `
            <div class="list-item" data-search="${o.id}">
                <div><b>${o.id}</b> - ₹${o.total}</div>
                <button onclick="delOrder('${o.id}')" class="btn-red">Delete</button>
            </div>`).join('');
    } else if(currentTab === 'stock') {
        work.innerHTML = products.map((p,i) => `
            <div class="list-item" data-search="${p.name}">
                <span>${p.name}</span>
                <button onclick="toggleStock(${i})" style="width:auto;">${p.stock?'In':'Out'}</button>
            </div>`).join('');
    } else if(currentTab === 'customers') {
        const us = JSON.parse(localStorage.getItem('allUsers')) || [];
        work.innerHTML = us.map((u,i) => `
            <div class="list-item" data-search="${u.email}">
                <div>${u.email}</div>
                <button onclick="delUser(${i})" class="btn-red">Remove</button>
            </div>`).join('');
    }
}

function toggleStock(i) {
    products[i].stock = !products[i].stock;
    localStorage.setItem('myProducts', JSON.stringify(products));
    renderWork(); renderP();
}

// --- SHOP ---
function renderP() {
    document.getElementById('pDisplay').innerHTML = products.map((p,i) => `
        <div class="p-card" style="${p.stock?'':'opacity:0.5'}">
            <img src="${p.img}">
            <h4>${p.name}</h4><h3 style="color:var(--brand)">₹${p.price}</h3>
            <button onclick="addCart(${i})" ${p.stock?'':'disabled'}>${p.stock?'Add':'Out'}</button>
        </div>`).join('');
}

function addCart(i) {
    if(!currentUser) return alert("Login first");
    cart.push(products[i]);
    document.getElementById('total').innerText = cart.reduce((s,x) => s + x.price, 0);
    document.getElementById('cartData').innerHTML = cart.map(x => `• ${x.name}<br>`).join('');
}

function orderWA() {
    const s = JSON.parse(localStorage.getItem('bizSettings')) || { wa: "9289835188" };
    const n = document.getElementById('cName').value, ad = document.getElementById('cAd').value;
    if(!n || !ad || cart.length === 0) return alert("Fill details");
    
    const oId = "NG" + Math.floor(Math.random()*99999);
    let msg = `*NEW ORDER ${oId}*\n*Name:* ${n}\n*Address:* ${ad}\n*Items:* ${cart.map(c=>c.name).join(', ')}\n*Total:* ₹${document.getElementById('total').innerText}`;
    
    let os = JSON.parse(localStorage.getItem('orders')) || [];
    os.push({id:oId, name:n, total:document.getElementById('total').innerText});
    localStorage.setItem('orders', JSON.stringify(os));

    window.open(`https://wa.me/91${s.wa}?text=${encodeURIComponent(msg)}`, '_blank');
}

function syncPay() {
    document.getElementById('pay').innerHTML = `<option value="COD">Cash on Delivery</option><option value="UPI">UPI Payment</option>`;
}

function payUI() {
    const m = document.getElementById('pay').value;
    const box = document.getElementById('payExtra');
    const s = JSON.parse(localStorage.getItem('bizSettings')) || {};
    box.style.display = (m==='UPI') ? 'block' : 'none';
    if(m==='UPI') box.innerHTML = `<b>UPI:</b> ${s.upi}<br><img src="${s.qr}" style="width:130px; margin-top:10px;">`;
}

function searchProds() {
    const k = document.getElementById('search').value.toLowerCase();
    const filtered = products.filter(p => p.name.toLowerCase().includes(k));
    document.getElementById('pDisplay').innerHTML = filtered.map((p,i) => `<div class="p-card"><img src="${p.img}"><h4>${p.name}</h4><h3>₹${p.price}</h3><button onclick="addCart(${i})">Add</button></div>`).join('');
}

renderP();