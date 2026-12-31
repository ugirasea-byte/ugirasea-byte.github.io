"use strict";
const repo = 'ugirasea-byte/ugirasea-byte.github.io', branch = 'main';
const root = 'https://api.github.com/repos/' + repo;
const $ = id => document.getElementById(id);
let token='', head='', tree='', source='', doc=null, profile={}, pending=new Map(), changed=false, busy=false, active='Profile';
const status=(message,kind='')=>{$('status').textContent=message;$('status').className=kind;};
function mark(){changed=true;refreshPublish();}
function refreshPublish(){ $('publish').disabled=!changed||busy; $('dirty-label').textContent=changed?'Unpublished changes':'No unpublished changes'; }
function lock(value){busy=value;document.querySelectorAll('#editor input,#editor textarea,#editor button').forEach(x=>x.disabled=value); refreshPublish(); }
async function api(path,method='GET',body){
 const url=path.startsWith('/') ? 'https://api.github.com'+path : root+'/'+path;
 const r=await fetch(url,{method,headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json','Content-Type':'application/json','X-GitHub-Api-Version':'2022-11-28'},body:body===undefined?undefined:JSON.stringify(body),cache:'no-store',redirect:'error'});
 let data; try{data=await r.json();}catch{throw new Error('GitHub returned an unexpected response.');}
 if(!r.ok)throw new Error('GitHub request failed ('+r.status+'): '+(data.message||'Check access permissions.'));
 return data;
}
function decode(b64){return new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\s/g,'')),c=>c.charCodeAt(0)));}
function encode(bytes){let s='';for(let i=0;i<bytes.length;i+=8192)s+=String.fromCharCode(...bytes.subarray(i,i+8192));return btoa(s);}
const profilePattern=/const profile = \{[\s\S]*?\n\};/;
function getProfile(js){
 const block=js.match(profilePattern)?.[0]; if(!block)throw new Error('The website profile configuration has changed. Contact your website administrator.');
 const p={};for(const k of ['photo','email','linkedin','scholar','orcid']){const m=block.match(new RegExp('(?:^|[\\s{,])'+k+':\\s*("(?:[^"\\\\]|\\\\.)*")'));p[k]=m?JSON.parse(m[1]):'';}return p;
}
async function load(){
 const ref=await api('git/ref/heads/'+branch);head=ref.object.sha;
 const commit=await api('git/commits/'+head);tree=commit.tree.sha;
 const [html,js]=await Promise.all([api('contents/index.html?ref='+head),api('contents/js/script.js?ref='+head)]);
 source=decode(js.content);profile=getProfile(source);
 doc=new DOMParser().parseFromString(decode(html.content),'text/html');
 if(!doc.querySelector('#home-title')||!doc.querySelector('#recognition'))throw new Error('Unexpected website structure. No changes made.');
 pending.clear();changed=false;
}
$('connect').addEventListener('submit',async e=>{
 e.preventDefault();token=$('token').value.trim();$('token').value='';
 if(!token.startsWith('github_pat_')){token='';status('Use a fine-grained GitHub token beginning with github_pat_.','error');return;}
 const btn=e.submitter;btn.disabled=true;status('Connecting to GitHub…');
 try{const me=await api('/user');if(me.login!=='ugirasea-byte')throw new Error('Sign in with the website owner account, ugirasea-byte.');
 await load();$('identity').textContent='Connected as '+me.login; $('login').hidden=true;$('editor').hidden=false;render();status('Connected. Choose a section to edit.','success');}
 catch(err){token='';status(err.message,'error');}finally{btn.disabled=false;}
});
$('logout').addEventListener('click',()=>{if(changed&&!confirm('Discard unpublished changes and sign out?'))return;token='';doc=null;source='';profile={};pending.clear();changed=false;$('editor').hidden=true;$('login').hidden=false;status('Signed out.');});
window.addEventListener('beforeunload',e=>{if(changed){e.preventDefault();e.returnValue='';}});
function make(tag,cls,text){const x=document.createElement(tag);if(cls)x.className=cls;if(text!==undefined)x.textContent=text;return x;}
function field(parent,label,value,change,multi=false,type='text'){
 const l=make('label','',label);const x=make(multi?'textarea':'input'); if(!multi)x.type=type; x.value=value||'';l.append(x);parent.append(l);x.addEventListener('input',()=>{change(x.value);mark();});return x;
}
const q=(s,ctx=doc)=>ctx.querySelector(s);
function edit(parent,label,selector,ctx=doc,multi=false){const el=q(selector,ctx);if(el)field(parent,label,el.textContent,v=>el.textContent=v,multi);}
function listEditor(parent,container,selector,title,create,fields){
 const heading=make('h3','',title);parent.append(heading);
 const group=make('div');parent.append(group);
 function draw(){group.replaceChildren();[...container.querySelectorAll(':scope > '+selector)].forEach((node,i)=>{
 const card=make('div','item'),top=make('div','item-head');top.append(make('strong','',title+' '+(i+1)));
 const del=make('button','remove','Remove');del.type='button';del.onclick=()=>{node.remove();mark();draw();};top.append(del);card.append(top);fields(card,node);group.append(card);
 });}
 const add=make('button','add','+ Add '+title.toLowerCase());add.type='button';add.onclick=()=>{container.append(create());mark();draw();};parent.append(add);draw();
}
function html(markup){const t=doc.createElement('template');t.innerHTML=markup.trim();return t.content.firstElementChild;}
function upload(parent,label,accept,handler){
 const l=make('label','',label),input=make('input');input.type='file';input.accept=accept;l.append(input);parent.append(l);
 input.addEventListener('change',async()=>{const file=input.files[0];if(!file)return;try{await handler(file);mark();status(file.name+' is ready to publish.','success');}catch(e){status(e.message,'error');}input.value='';});
}
async function imageFile(file){const map={'image/jpeg':'jpg','image/png':'png','image/webp':'webp'};if(!map[file.type]||file.size>5*1024*1024)throw new Error('Choose JPEG, PNG or WebP, no larger than 5 MB.');
 const bitmap=await createImageBitmap(file);bitmap.close();const path='images/profile.'+map[file.type];pending.set(path,new Uint8Array(await file.arrayBuffer()));profile.photo=path;}
async function pdfFile(file,path){if(file.size>10*1024*1024||file.type!=='application/pdf')throw new Error('Choose a PDF no larger than 10 MB.');const bytes=new Uint8Array(await file.arrayBuffer());if(new TextDecoder().decode(bytes.slice(0,5))!=='%PDF-')throw new Error('This file is not a valid PDF.');pending.set(path,bytes);}
const panels={
 'Profile':p=>{
 edit(p,'Professional role','.hero-role');edit(p,'Introduction','.hero-description',doc,true);
 edit(p,'Biography — paragraph 1','#about .lead',doc,true);edit(p,'Biography — paragraph 2','#about .prose p:nth-of-type(2)',doc,true);
 const note=make('p','hint',profile.photo?'Current photo: '+profile.photo:'No photo configured yet.');p.append(note);
 upload(p,'Upload profile photograph','image/jpeg,image/png,image/webp',async f=>{await imageFile(f);note.textContent='Selected photograph: '+f.name;});
 const remove=make('button','secondary','Remove profile photo');remove.onclick=()=>{profile.photo='';note.textContent='Photo placeholder will be shown.';for(const k of pending.keys())if(k.startsWith('images/profile.'))pending.delete(k);mark();};p.append(remove);
 },
 'Education':p=>timeline(p,'#education','Qualification',false),
 'Experience':p=>timeline(p,'#experience','Role',true),
 'Skills':p=>{
 const grid=q('#skills .skills-grid');
 listEditor(p,grid,'article','Skill',()=>html('<article class="skill-card"><span class="card-icon" aria-hidden="true">◇</span><h3>New skill</h3><p></p></article>'),(card,node)=>{edit(card,'Heading','h3',node);const desc=q('p',node);if(desc)edit(card,'Description','p',node,true);else for(const row of node.querySelectorAll('dl div')){edit(card,'Language','dt',row);edit(card,'Level','dd',row);}});
 },
 'Research':p=>{
 const tags=q('#research .tags');field(p,'Areas of interest (one per line)',[...tags.querySelectorAll('span')].map(x=>x.textContent).join('\n'),v=>{tags.replaceChildren(...v.split('\n').filter(Boolean).map(t=>{const s=doc.createElement('span');s.textContent=t;return s;}));},true);
 const container=q('#research .prose');
 listEditor(p,container,'article','Research or publication',()=>html('<article class="research-item"><p class="item-type"></p><h3>New publication</h3><p></p></article>'),(card,node)=>{edit(card,'Title','h3',node);const type=q('.item-type',node);if(type)edit(card,'Type / year','.item-type',node);let desc=[...node.querySelectorAll('p')].find(x=>!x.classList.contains('item-type'));if(!desc){desc=doc.createElement('p');node.append(desc);}field(card,'Citation or description',desc.textContent,v=>desc.textContent=v,true);linkField(card,node,'Publication URL');});
 },
 'Recognition':p=>{
 for(const [i,title] of ['Award','Certificate'].entries()){const container=doc.querySelectorAll('#recognition .recognition-block')[i];listEditor(p,container,'article',title,()=>html('<article><time></time><h4>New item</h4><p></p></article>'),(card,node)=>{edit(card,'Date','time',node);edit(card,'Title','h4',node);edit(card,'Details','p',node,true);linkField(card,node,'Certificate or award URL');upload(card,'Attach public PDF (optional)','application/pdf',async file=>{const path='documents/certificate-'+crypto.randomUUID()+'.pdf';await pdfFile(file,path);setLink(node,path,'View certificate ↗');render();});});}
 const ul=q('#recognition .training ul');field(p,'Professional development (one item per line)',[...ul.children].map(x=>x.textContent).join('\n'),v=>{ul.replaceChildren(...v.split('\n').filter(Boolean).map(t=>{const li=doc.createElement('li');li.textContent=t;return li;}));},true);
 },
 'CV':p=>{p.append(make('p','hint','Replace the existing downloadable CV with an approved public PDF. Remove private information and referee details first.'));upload(p,'Choose updated CV (PDF)','application/pdf',async f=>{await pdfFile(f,'documents/Aphrodice_Ugirase_Public_CV.pdf');});const a=make('a','','View current published CV ↗');a.href='../documents/Aphrodice_Ugirase_Public_CV.pdf';a.target='_blank';a.rel='noopener noreferrer';p.append(a);},
 'Contact':p=>{for(const [key,label] of Object.entries({email:'Professional email',linkedin:'LinkedIn URL',scholar:'Google Scholar URL',orcid:'ORCID URL'})){field(p,label,profile[key],v=>profile[key]=v,false,key==='email'?'email':'url');}edit(p,'Location','#contact .contact-row:nth-of-type(2) p');}
};
function timeline(p,section,title,experience){
 const container=q(section+' .timeline');
 listEditor(p,container,'article',title,()=>html('<article class="timeline-item"><div class="timeline-date"></div><div class="timeline-content"><h3>New '+title.toLowerCase()+'</h3><p class="institution"></p><p></p></div></article>'),(card,node)=>{
 edit(card,'Dates','.timeline-date',node);edit(card,'Title','h3',node);edit(card,'Institution','.institution',node);
 const content=q('.timeline-content',node);const description=[...content.querySelectorAll(':scope > p:not(.institution):not(.small-note), :scope > ul > li')].map(x=>x.textContent).join('\n');
 field(card,experience?'Responsibilities / description (one per line)':'Description',description,v=>{content.querySelectorAll(':scope > p:not(.institution):not(.small-note), :scope > ul').forEach(x=>x.remove());const lines=v.split('\n').filter(Boolean);if(!lines.length)return;const note=q('.small-note',content);if(experience&&lines.length>1){const ul=doc.createElement('ul');for(const line of lines){const li=doc.createElement('li');li.textContent=line;ul.append(li);}content.insertBefore(ul,note);}else{const para=doc.createElement('p');para.textContent=v;content.insertBefore(para,note);}},true);
 let note=q('.small-note',content);field(card,'Optional note',note?.textContent||'',v=>{if(!note){note=doc.createElement('p');note.className='small-note';content.append(note);}note.textContent=v;if(!v){note.remove();note=null;}},true);
 });
}
function safeLink(v){if(/^documents\/[a-zA-Z0-9_.-]+\.pdf$/.test(v))return true;try{return new URL(v).protocol==='https:';}catch{return false;}}
function setLink(node,v,label){let a=q('a.editor-link',node);if(!v){a?.remove();return;}if(!a){a=doc.createElement('a');a.className='text-link editor-link';a.target='_blank';a.rel='noopener noreferrer';node.append(a);}a.setAttribute('href',v);a.textContent=label;}
function linkField(card,node,label){field(card,label,q('a.editor-link',node)?.getAttribute('href')||'',v=>{if(v&&!safeLink(v)){status('Use a complete HTTPS link, or upload a PDF.','error');return;}setLink(node,v,'View details ↗');});}
function render(){const nav=$('panels');nav.replaceChildren();for(const name of Object.keys(panels)){const b=make('button','',name);b.setAttribute('aria-current',String(active===name));b.onclick=()=>{active=name;render();};nav.append(b);}$('section-title').textContent=active;const fields=$('fields');fields.replaceChildren();panels[active](fields);refreshPublish();}
function validate(){if(profile.email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email))throw new Error('Enter a valid professional email address.');for(const key of ['linkedin','scholar','orcid'])if(profile[key]&&(!safeLink(profile[key])||!profile[key].startsWith('https://')))throw new Error('Professional profile links must use HTTPS.');}
$('publish').addEventListener('click',async()=>{
 if(!changed||busy)return;
 try{validate();}catch(e){status(e.message,'error');return;}
 if(!confirm('Publish these changes and any selected files to the public website?'))return;
 lock(true);status('Preparing your changes…');
 try{
 const ref=await api('git/ref/heads/'+branch);if(ref.object.sha!==head)throw new Error('The repository changed since you opened the editor. Sign out and reconnect before editing again.');
 const nextSource=source.replace(profilePattern,()=> 'const profile = '+'{\n'+Object.entries(profile).map(([key,value])=>'  '+key+': '+JSON.stringify(value)).join(',\n')+'\n}'+';');
 const entries=[{path:'index.html',mode:'100644',type:'blob',content:'<!doctype html>\n'+doc.documentElement.outerHTML+'\n'},{path:'js/script.js',mode:'100644',type:'blob',content:nextSource}];
 for(const [path,bytes] of pending){const blob=await api('git/blobs','POST',{content:encode(bytes),encoding:'base64'});entries.push({path,mode:'100644',type:'blob',sha:blob.sha});}
 const newTree=await api('git/trees','POST',{base_tree:tree,tree:entries});const commit=await api('git/commits','POST',{message:'Update portfolio content via website editor',tree:newTree.sha,parents:[head]});await api('git/refs/heads/'+branch,'PATCH',{sha:commit.sha,force:false});
 head=commit.sha;tree=newTree.sha;source=nextSource;pending.clear();changed=false;status('Changes committed to GitHub. The published website should update after GitHub Pages redeploys.','success');
 }catch(err){status(err.message,'error');}finally{lock(false);}
});
