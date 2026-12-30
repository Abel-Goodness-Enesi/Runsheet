/* Sync through your own Firebase project. Does nothing until config.js is filled in. */
(()=>{const cfg=window.FIREBASE_CONFIG;if(!cfg)return;
const bar=document.createElement("div");bar.className="row note mut";document.getElementById("sync").after(bar);document.getElementById("sync").hidden=true;
const show=(text,label,fn)=>{bar.textContent="";const s=document.createElement("span");s.textContent=text;bar.append(s);if(label){const b=document.createElement("button");b.textContent=label;b.onclick=fn;bar.append(b)}};
if(!window.firebase){show("Sync could not load. Your ticks are still saved on this device.");return}
firebase.initializeApp(cfg);const auth=firebase.auth(),fs=firebase.firestore();fs.enablePersistence().catch(()=>{});
const keep=()=>{try{localStorage.setItem("run27",JSON.stringify(state))}catch(e){}};
let col=null,stop=null;
const push=id=>col.doc(id).set(state[id]||{}).catch(()=>show("A change did not sync. Check your connection and Firestore rules."));
const localSave=save;save=function(id){localSave(id);if(col)(id==="state"?Object.keys(state):[id]).forEach(push)};
const signIn=()=>auth.signInWithPopup(new firebase.auth.GoogleAuthProvider()).catch(e=>show("Sign-in failed: "+e.code,"Try again",signIn));
auth.onAuthStateChanged(async user=>{if(stop)stop();stop=col=null;
 if(!user){ready=true;render();return show("Not syncing yet.","Sign in with Google",signIn)}
 const ref=fs.collection("users").doc(user.uid).collection("docs"),flag="run27-merged-"+user.uid;
 try{let merged=false;try{merged=!!localStorage.getItem(flag)}catch(e){}
  if(!merged){const q=await ref.get({source:"server"}),remote={};q.forEach(d=>remote[d.id]=d.data());
   for(const id of new Set([...Object.keys(state),...Object.keys(remote)]))state[id]={...state[id],...remote[id]};
   col=ref;Object.keys(state).forEach(push);try{localStorage.setItem(flag,"1")}catch(e){}}
  col=ref;stop=ref.onSnapshot(q=>{q.forEach(d=>state[d.id]=d.data());keep();ready=true;render();show("Syncing as "+user.email,"Sign out",()=>auth.signOut())},()=>show("Sync stopped. Check your Firestore rules.","Sign out",()=>auth.signOut()));
 }catch(e){show("Could not start sync. Connect to the internet and reload.")}});
})();
