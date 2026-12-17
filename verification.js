(() => {
 const root=document.getElementById('verificationQueue'); if(!root) return;
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 async function load(){ root.textContent='Loading...'; try{
  const r=await fetch(`${API_BASE}/api/admin/technician-verifications`,{headers:getAdminHeaders()}); const rows=await r.json(); if(!r.ok) throw new Error(rows.error||'Unable to load queue');
  if(!rows.length){root.textContent='No qualification documents submitted yet.';return;}
  root.innerHTML=rows.map(x=>`<article style="border:1px solid var(--border-light);border-radius:12px;padding:14px;margin:10px 0"><strong>${esc(x.technicianId)}</strong> · <span>${esc(x.status)}</span><p>${esc(x.documentName)} · Submitted ${esc(new Date(x.submittedAt).toLocaleString())}</p><button class="btn btn-secondary btn-sm" data-open="${esc(x.technicianId)}">View certificate</button> <button class="btn btn-primary btn-sm" data-review="Approved" data-id="${esc(x.technicianId)}">Approve</button> <button class="btn btn-danger-ghost btn-sm" data-review="Rejected" data-id="${esc(x.technicianId)}">Reject</button>${x.adminNote?`<p>Admin note: ${esc(x.adminNote)}</p>`:''}</article>`).join('');
 }catch(e){root.textContent=e.message;}}
 root.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const id=b.dataset.id||b.dataset.open;
  try{if(b.dataset.open){const r=await fetch(`${API_BASE}/api/admin/technician-verifications/${encodeURIComponent(id)}/document`,{headers:getAdminHeaders()});if(!r.ok)throw new Error('Could not open certificate');const blob=await r.blob();const url=URL.createObjectURL(blob);window.open(url,'_blank','noopener');return;}
   const note=prompt('Optional note for the technician:')||'';const r=await fetch(`${API_BASE}/api/admin/technician-verifications/${encodeURIComponent(id)}`,{method:'PATCH',headers:{...getAdminHeaders(),'Content-Type':'application/json'},body:JSON.stringify({status:b.dataset.review,note})});const d=await r.json();if(!r.ok)throw new Error(d.error||'Review failed');await load();
  }catch(err){alert(err.message);}});
 document.getElementById('refreshVerifications')?.addEventListener('click',load);
 document.addEventListener('rir-admin-authenticated',load); load();
})();
