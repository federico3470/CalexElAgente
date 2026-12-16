import {tema,searchMarket} from "../src/marketplace.mjs";
import {urlInicialAgente,contextoAgente} from "../src/worker.js";
import assert from "node:assert/strict";
import {pathToFileURL} from "node:url";
const {chromium}=await import(process.argv[2]?pathToFileURL(process.argv[2]).href:"playwright-core");
const message="Entra a Google Chrome y entra a Facebook Marketplace y busca eso en la barra";
const q=tema(message,contextoAgente([{role:"user",content:"Quiero comprar un iPhone 15 usado barato"}]));
assert.equal(q,"iPhone 15 usado barato");
assert.equal(tema(message,""),"");
assert.equal(tema(message,"Usuario: Mi dirección es privada"),"");
const url=urlInicialAgente(message);
assert.equal(url,"https://www.facebook.com/marketplace/");
const browser=await chromium.launch({channel:"chrome",headless:true});
try {
for(const mode of ["enter","button","stale","sensitive","login","prefilled","cancel"]){
 const p=await browser.newPage();
 await p.route("**/*",r=>r.fulfill({contentType:"text/html",body:`<meta charset=utf-8><div role=search>${mode==="sensitive"?"<form method=post>":""}<input aria-label="Search Marketplace" value="${mode==="prefilled"?q:""}"><button type=button>Search</button></div>${mode==="login"?"<input type=password>":""}<script>
 const input=document.querySelector("input");window.count=0;
 function results(){history.pushState({}, "", "/marketplace/search/?query="+encodeURIComponent(input.value));document.body.insertAdjacentHTML("beforeend",'<a href="/marketplace/item/123/">iPhone 15</a>')}
 input.onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();count++;if(["enter","prefilled"].includes("${mode}"))results()}};
 document.querySelector("button").onclick=()=>{if("${mode}"==="button")results()};
 </script>`}));
 await p.goto(url);
 const steps=[];
 const result=await searchMarket(p,q,a=>steps.push(a),()=>mode==="cancel",async()=>{});
 assert.equal(result.startsWith("Verifiqué"),["enter","button","prefilled"].includes(mode),result);
 assert.equal(await p.evaluate(()=>window.count),["login","sensitive","cancel"].includes(mode)?0:1);
 if(mode==="login") assert.match(result,/iniciar sesión/);
 assert.ok(steps.filter(x=>x==="escribir").length<=1);
 if(mode==="prefilled")assert.ok(!steps.includes("escribir"));
 console.log("PASS",mode,steps);await p.close();
}
if(process.argv.includes("--live")){
 const p=await browser.newPage();
 const r=await p.goto(url,{timeout:20000,waitUntil:"domcontentloaded"});
 await p.waitForTimeout(2500);
 console.log("LIVE",r.status(),await p.title(),await searchMarket(p,q,console.log,()=>false));
}
} finally {await browser.close()}
