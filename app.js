const $ = (s) => document.querySelector(s);
const messagesEl = $("#messages"), welcome = $("#welcome"), promptEl = $("#prompt");
let chats = JSON.parse(localStorage.getItem("chatx_chats") || "[]");
let currentId = null, busy = false, deferredInstall = null;

function save(){localStorage.setItem("chatx_chats",JSON.stringify(chats));renderHistory()}
function current(){return chats.find(c=>c.id===currentId)}
function newChat(){currentId=null;messagesEl.innerHTML="";welcome.hidden=false;renderHistory();promptEl.focus();closeMenu()}
function renderHistory(){
  const el=$("#history");el.innerHTML="";
  [...chats].reverse().forEach(c=>{
    const b=document.createElement("button");b.className="history-item"+(c.id===currentId?" active":"");
    b.innerHTML="◷ ";const t=document.createElement("span");t.textContent=c.title||"New conversation";b.append(t);b.onclick=()=>openChat(c.id);el.append(b);
  });
}
function openChat(id){currentId=id;const c=current();if(!c)return;messagesEl.innerHTML="";welcome.hidden=true;c.messages.forEach(m=>addMessage(m.role,m.text));renderHistory();closeMenu()}
function addMessage(role,text){
  const row=document.createElement("div");row.className="message "+role;
  const av=document.createElement("div");av.className="message-avatar";av.textContent=role==="assistant"?"✳":"Y";
  const bubble=document.createElement("div");bubble.className="bubble";bubble.textContent=text;
  row.append(av,bubble);messagesEl.append(row);messagesEl.scrollIntoView({block:"end",behavior:"smooth"});
  $("#chatArea").scrollTop=$("#chatArea").scrollHeight;return bubble;
}
function setBusy(v){busy=v;$("#sendBtn").disabled=v;promptEl.disabled=v}
async function send(text){
  text=text.trim();if(!text||busy)return;
  if(!currentId){currentId=String(Date.now());chats.push({id:currentId,title:text.slice(0,36),messages:[]})}
  const c=current();c.messages.push({role:"user",text});welcome.hidden=true;addMessage("user",text);save();promptEl.value="";promptEl.style.height="auto";setBusy(true);
  const loading=addMessage("assistant","Thinking…");loading.classList.add("typing");
  try{
    const response=await fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({messages:c.messages})});
    const data=await response.json();if(!response.ok)throw new Error(data.error||"Something went wrong.");
    loading.textContent=data.reply;c.messages.push({role:"assistant",text:data.reply});save();
  }catch(e){loading.textContent="Sorry — "+e.message+" Please try again."}
  finally{loading.classList.remove("typing");setBusy(false);promptEl.focus()}
}
$("#chatForm").addEventListener("submit",e=>{e.preventDefault();send(promptEl.value)});
promptEl.addEventListener("input",()=>{promptEl.style.height="auto";promptEl.style.height=Math.min(promptEl.scrollHeight,150)+"px"});
promptEl.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();$("#chatForm").requestSubmit()}});
$("#newChat").onclick=newChat;
document.querySelectorAll(".suggestion").forEach(b=>b.onclick=()=>{const prompts=["Explain a difficult concept in simple words, with an example.","Help me write something. Ask me what I need first.","Help me understand or write some code.","Help me make a practical plan for my day."];send(prompts[[...b.parentNode.children].indexOf(b)])});
$("#themeToggle").onclick=()=>{document.body.classList.toggle("light");localStorage.setItem("chatx_light",document.body.classList.contains("light"))};
if(localStorage.getItem("chatx_light")==="true")document.body.classList.add("light");
function closeMenu(){$("#sidebar").classList.remove("open");$("#overlay").classList.remove("show")}
$("#menuBtn").onclick=()=>{$("#sidebar").classList.add("open");$("#overlay").classList.add("show")};
$("#overlay").onclick=closeMenu;
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredInstall=e;$("#installBtn").hidden=false});
$("#installBtn").onclick=async()=>{if(!deferredInstall)return;deferredInstall.prompt();await deferredInstall.userChoice;deferredInstall=null;$("#installBtn").hidden=true};
if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("/sw.js").catch(()=>{}));
renderHistory();if(chats.length){openChat(chats[chats.length-1].id)}
