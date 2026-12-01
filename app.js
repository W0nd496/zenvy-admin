// Firebase Web App config: Firebase Console → Project settings → Your apps.
const ADMIN_EMAIL = "s77139040@gmail.com";
const firebaseConfig = {
  apiKey: "AIzaSyAPsqt_rco-VgLuhK60IBDtEPDexlQvpgs",
  authDomain: "zenvy-199d4.firebaseapp.com",
  databaseURL: "https://zenvy-199d4-default-rtdb.firebaseio.com",
  projectId: "zenvy-199d4",
  storageBucket: "zenvy-199d4.firebasestorage.app",
  messagingSenderId: "683753242596",
  appId: "1:683753242596:web:ccd3403e4c3d427ff891f1"
};

const $=id=>document.getElementById(id);
let auth,db,currentUser,usersCache={};
function notice(message,bad=false){const n=$("notice");n.textContent=message;n.style.display="block";n.style.borderColor=bad?"#713847":"#574c75";setTimeout(()=>n.style.display="none",5000)}
function setStatus(t,ok=false){$("status").textContent=t;$("status").className="pill "+(ok?"ok":"bad")}
function validConfig(){return firebaseConfig.apiKey!=="PASTE_API_KEY"&&!firebaseConfig.projectId.startsWith("YOUR_")&&firebaseConfig.databaseURL.startsWith("https://")}
function escapeHtml(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function showLogin(){$("login").classList.remove("hidden");$("app").classList.add("hidden")}
function showApp(){$("login").classList.add("hidden");$("app").classList.remove("hidden");$("adminEmail").textContent=currentUser.email||""}
async function start(){
 if(!validConfig()){setStatus("Нужен Firebase config");return}
 try{
  firebase.initializeApp(firebaseConfig);auth=firebase.auth();db=firebase.database();
  $("connectionInfo").textContent="Проект: "+firebaseConfig.projectId+" • Realtime Database • доступ по email";
  auth.onAuthStateChanged(async user=>{
   currentUser=user;
   if(!user){showLogin();setStatus("Не выполнен вход");return}
   if((user.email||"").toLowerCase()!==ADMIN_EMAIL||!user.emailVerified){
    await auth.signOut();showLogin();setStatus("Доступ запрещён");notice("Нужен подтверждённый аккаунт "+ADMIN_EMAIL,true);return;
   }
   showApp();setStatus("Firebase подключён",true);
   try{await loadUsers()}catch(e){setStatus("Нет доступа к users");notice("Не удалось прочитать users: "+e.message,true)}
  });
 }catch(e){setStatus("Ошибка Firebase");notice(e.message,true)}
}
async function loadUsers(){const s=await db.ref("users").once("value");usersCache=s.val()||{};renderUsers();updateStats()}
function updateStats(){const a=Object.values(usersCache);$("userCount").textContent=a.length;$("verifiedCount").textContent=a.filter(x=>x?.isVerified===true).length;$("blockedCount").textContent="—";$("featureCount").textContent="—"}
function renderUsers(){
 const q=$("userSearch").value.trim().toLowerCase();
 const arr=Object.entries(usersCache).filter(([uid,u])=>(uid+" "+JSON.stringify(u||{})).toLowerCase().includes(q)).slice(0,150);
 $("usersList").innerHTML=arr.length?arr.map(([uid,u])=>`<div class="user"><div class="row"><div style="min-width:0"><b>${escapeHtml(u.displayName||u.name||u.email||"Без имени")}</b><small>${escapeHtml(uid)}${u.email?" • "+escapeHtml(u.email):""}</small></div><button class="btn ${u.isVerified?"primary":""}" data-uid="${escapeHtml(uid)}">${u.isVerified?"✓ Подтверждён":"Выдать ✓"}</button></div></div>`).join(""):"Пользователи не найдены.";
}
async function setVerified(uid,value){
 if(!confirm((value?"Выдать":"Снять")+" галочку для "+uid+"?"))return;
 const patch={isVerified:value,verifiedAt:value?firebase.database.ServerValue.TIMESTAMP:null,verifiedBy:value?ADMIN_EMAIL:null};
 try{
  // Твои текущие Rules разрешают администратору менять именно эти три поля.
  await Promise.all(Object.entries(patch).map(([k,v])=>db.ref("users/"+uid+"/"+k).set(v)));
  usersCache[uid]??={};Object.assign(usersCache[uid],{isVerified:value,verifiedAt:value?Date.now():null,verifiedBy:value?ADMIN_EMAIL:null});
  renderUsers();updateStats();notice("Галочка обновлена.");
 }catch(e){notice("Firebase отклонил изменение: "+e.message,true)}
}
$("loginBtn").addEventListener("click",async()=>{try{await auth.signInWithEmailAndPassword($("email").value.trim(),$("password").value)}catch(e){notice("Ошибка входа: "+e.message,true)}});
$("logoutBtn").addEventListener("click",()=>auth.signOut());
$("userSearch").addEventListener("input",renderUsers);
$("usersList").addEventListener("click",e=>{const b=e.target.closest("button[data-uid]");if(b){const uid=b.dataset.uid;setVerified(uid,usersCache[uid]?.isVerified!==true)}});
document.querySelectorAll(".tab").forEach(b=>b.addEventListener("click",()=>{
 document.querySelectorAll(".tab").forEach(x=>x.classList.toggle("active",x===b));
 ["users","features","config","about"].forEach(t=>$("tab-"+t).classList.toggle("hidden",t!==b.dataset.tab));
}));
$("tab-features").innerHTML='<h2>Функции</h2><p class="tiny">В текущих Firebase Rules нет разрешённого узла adminConfig. Переключатели добавим после отдельного согласования структуры и правил.</p>';
$("tab-config").innerHTML='<h2>Конфигурация</h2><p class="tiny">Редактирование конфигурации пока отключено: в твоих Firebase Rules нет узла adminConfig. Существующие правила не меняем.</p>';
if("serviceWorker"in navigator&&location.protocol!=="file:")navigator.serviceWorker.register("./sw.js").catch(console.warn);
start();
