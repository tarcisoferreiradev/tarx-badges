const token=process.env.TARX_TOKEN, user=process.argv[2]||"tarcisoferreiradev";
if(!token) throw new Error("TARX_TOKEN ausente");
const H={Authorization:`Bearer ${token}`,Accept:"application/vnd.github+json","X-GitHub-Api-Version":"2022-11-28"};
async function get(url){const r=await fetch(url,{headers:H}); if(!r.ok) throw new Error(url+" "+r.status+" "+await r.text()); return {d:await r.json(),link:r.headers.get("link")||""}}
async function all(url){let out=[]; while(url){const {d,link}=await get(url); out.push(...d); const m=link.match(/<([^>]+)>; rel="next"/); url=m?m[1]:null} return out}
const repos=await all("https://api.github.com/user/repos?per_page=100&affiliation=owner,collaborator,organization_member");
let commits=0; const seen=new Set();
for(const repo of repos){
 try{
  const list=await all(`https://api.github.com/repos/${repo.full_name}/commits?author=${user}&per_page=100`);
  for(const c of list) if(!seen.has(c.sha)){seen.add(c.sha);commits++}
 }catch(e){ if(!String(e).includes(" 409 ")) console.error(repo.full_name,String(e).slice(0,120)) }
}
let prs=0,page=1;
while(true){
 const {d}=await get(`https://api.github.com/search/issues?q=${encodeURIComponent(`type:pr author:${user}`)}&per_page=100&page=${page}`);
 prs=d.total_count; if(page*100>=d.total_count||d.items.length===0) break; page++;
}
console.log(JSON.stringify({user,commits,prs,repositorios:repos.length},null,2));
