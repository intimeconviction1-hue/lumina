import { chromium } from "playwright";import assert from "node:assert/strict";
const browser=await chromium.launch({headless:true});
try{for(const width of [375,1440]){
const page=await browser.newPage({viewport:{width,height:900}});
const works=[{id:"1",title:"Film France test",type:"film",country:"France, États-Unis",tags:["procès / justice"],genre:[],platform:[],status:"À voir"},{id:"2",title:"Film Japon test",type:"film",country:"Japan",tags:["procès / justice"],genre:[],platform:[],status:"À voir"},{id:"3",title:"Livre externe test",type:"livre",tags:[],genre:[],platform:[],status:"Envie de lire"}];
let writes=0;
await page.route("**/api/**",async route=>{const req=route.request();const u=new URL(req.url());if(u.searchParams.get("mode")==="justice-news")return route.fulfill({json:{articles:[],provider:"Test"}});if(u.pathname==="/api/works"&&req.method()==="GET")return route.fulfill({json:works});if(req.method()==="PATCH"&&u.pathname.startsWith("/api/works/")){writes++;const w=works.find(x=>x.id===u.pathname.split("/").pop());Object.assign(w,req.postDataJSON());return route.fulfill({json:w});}if(req.method()!=="GET")writes++;return route.fulfill({json:[]});});
await page.goto("http://127.0.0.1:4173/Thematiques");
await page.getByRole("heading",{name:"Procès / Justice",exact:true}).waitFor();
await page.getByRole("link",{name:"Découvrir",exact:true}).click();await page.getByRole("button",{name:"+ Ajouter un film",exact:true}).click();
let dialog=page.getByRole("dialog");await dialog.getByRole("button",{name:"film",exact:true,pressed:true}).waitFor();await dialog.getByText("#procès / justice",{exact:true}).waitFor();
await dialog.getByPlaceholder("Titre de l'œuvre").fill("Film France test");
await dialog.getByRole("button",{name:/enregistrer|ajouter/i}).last().click();
await dialog.getByText(/Œuvre déjà présente/).waitFor();assert.equal(writes,0);await page.keyboard.press("Escape");
await page.getByRole("button",{name:"+ Ajouter un livre",exact:true}).click();dialog=page.getByRole("dialog");await dialog.getByRole("button",{name:"livre",exact:true,pressed:true}).waitFor();await dialog.getByText("#procès / justice",{exact:true}).waitFor();await page.keyboard.press("Escape");
await page.getByLabel("Rechercher une œuvre existante").fill("Livre externe");await page.getByRole("button",{name:"Rattacher : Livre externe test"}).click();await page.getByRole("status").filter({hasText:"rattaché à Procès / Justice"}).waitFor();assert.ok(works[2].tags.includes("procès / justice"));await page.getByRole("button",{name:"Annuler",exact:true}).click();await page.getByRole("status").filter({hasText:"conservé dans la bibliothèque"}).waitFor();assert.deepEqual(works[2].tags,[]);assert.equal(works.length,3);await page.getByRole("link",{name:"Actualités culturelles",exact:true}).click();await page.getByRole("heading",{name:"Actualité culturelle : Procès / Justice"}).waitFor();
await page.getByRole("navigation",{name:"Navigation de la thématique"}).getByRole("link",{name:"Ma collection",exact:true}).click();await page.getByRole("group",{name:"Origine des œuvres"}).getByRole("link",{name:/^France/}).click();await page.getByText("Film France test",{exact:true}).first().waitFor();assert.equal(await page.getByText("Film Japon test",{exact:true}).count(),0);
await page.getByRole("group",{name:"Origine des œuvres"}).getByRole("link",{name:/^USA/}).click();await page.getByText("Film France test",{exact:true}).first().waitFor();await page.reload();await page.getByRole("group",{name:"Origine des œuvres"}).getByRole("link",{name:/^USA/}).waitFor();assert.ok(page.url().includes("origine=USA"));await page.screenshot({path:"culture-"+width+".png",fullPage:true});await page.close();console.log("PASS "+width);
}}finally{await browser.close();}
