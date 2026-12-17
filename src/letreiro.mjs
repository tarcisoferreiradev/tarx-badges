import fs from 'node:fs';
const token=process.env.TARX_TOKEN, user=process.argv[2]||'tarcisoferreiradev';
if(!token) throw new Error('TARX_TOKEN ausente');
const H={Authorization:`Bearer ${token}`,Accept:'application/vnd.github+json'};
async function all(url){let out=[];while(url){const r=await fetch(url,{headers:H});if(!r.ok)throw new Error(r.status+' '+url);out.push(...await r.json());const m=(r.headers.get('link')||'').match(/<([^>]+)>; rel="next"/);url=m?m[1]:null}return out}
const repos=(await all('https://api.github.com/user/repos?per_page=100&affiliation=owner')).filter(r=>r.owner.login===user);
const seen=new Set();
for(const repo of repos){
 const branches=await all(`https://api.github.com/repos/${repo.full_name}/branches?per_page=100`).catch(()=>[]);
 for(const b of branches){
  const commits=await all(`https://api.github.com/repos/${repo.full_name}/commits?author=${user}&sha=${encodeURIComponent(b.name)}&per_page=100`).catch(()=>[]);
  for(const c of commits) seen.add(c.sha);
 }
}
const total=seen.size;
const tiers=[[5000,'midnight-purple','Midnight Purple'],[1500,'ouro','Ouro'],[500,'prata','Prata'],[100,'bronze','Bronze']];
const found=tiers.find(t=>total>=t[0])||[0,'bronze','Bloqueada'];
const next=tiers.slice().reverse().find(t=>total<t[0]);
const label=next?`${total} / ${next[0]} commits`:`${total} commits`;
const img=`https://raw.githubusercontent.com/tarcisoferreiradev/tarx-badges/main/medalhas/commits-${found[1]}.webp`;
const item=`<g><image href="${img}" x="20" y="10" width="90" height="90"/><text x="130" y="48" font-size="24" fill="#fff" font-weight="800">Commits · ${found[2]}</text><text x="130" y="78" font-size="18" fill="#c4b5fd">${label} · conta pessoal, sem organizações</text></g>`;
const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="900" height="110" viewBox="0 0 900 110"><defs><clipPath id="c"><rect width="900" height="110" rx="18"/></clipPath></defs><rect width="900" height="110" rx="18" fill="#0b0714"/><g clip-path="url(#c)" font-family="Segoe UI,Arial"><g><animateTransform attributeName="transform" type="translate" from="900 0" to="-650 0" dur="14s" repeatCount="indefinite"/>${item}</g></g></svg>`;
fs.writeFileSync('letreiro.svg',svg); console.log(total,found[2],label);
