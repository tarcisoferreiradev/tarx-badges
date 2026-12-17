const token = process.env.TARX_TOKEN;
const user = process.argv[2] || "tarcisoferreiradev";
if (!token) throw new Error("Defina o segredo TARX_TOKEN com token fino somente leitura");
async function gql(query, variables) {
  const r = await fetch("https://api.github.com/graphql", {method:"POST",headers:{Authorization:`Bearer ${token}`,"Content-Type":"application/json"},body:JSON.stringify({query,variables})});
  const d = await r.json(); if (d.errors) throw new Error(JSON.stringify(d.errors)); return d.data;
}
const years = [2025,2026,2027];
let commits = 0, prs = 0;
for (const y of years) {
  const d = await gql(`query($login:String!,$from:DateTime!,$to:DateTime!){user(login:$login){contributionsCollection(from:$from,to:$to){totalCommitContributions restrictedContributionsCount totalPullRequestContributions}}}`, {login:user,from:`${y}-01-01T00:00:00Z`,to:`${y}-12-31T23:59:59Z`});
  const c = d.user.contributionsCollection;
  commits += c.totalCommitContributions + c.restrictedContributionsCount;
  prs += c.totalPullRequestContributions;
}
console.log(JSON.stringify({user,commits,prs},null,2));
