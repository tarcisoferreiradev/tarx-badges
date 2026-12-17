import { readFileSync, writeFileSync } from "node:fs";
const user = process.argv[2];
if (!user) throw new Error("Informe o usuário do GitHub");
const catalog = JSON.parse(readFileSync(new URL("../catalogo.json", import.meta.url), "utf8"));
const mine = catalog.filter((b) => b.exclusive_owner === user);
const cards = mine.map((b) => `<img src="https://raw.githubusercontent.com/tarcisoferreiradev/tarx-badges/main/${b.image}" width="160" alt="${b.name}" title="${b.name}">`).join("\n");
writeFileSync("badges-exclusivos.md", `<div align="center">\n${cards}\n</div>\n`);
console.log(`${mine.length} badges exclusivos gerados para ${user}`);
