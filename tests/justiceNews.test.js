import test from "node:test";
import assert from "node:assert/strict";
import {regionFor,normalizeNews,filterNews,trialCountry} from "../src/lib/justiceNews.js";
test("zones distinctes",()=>{
  for (const [country,region] of [["France","France"],["United States","USA"],["Germany","Europe hors France"],["Japan","Asie"],["Brazil","Reste du monde"],[null,null]]) assert.equal(regionFor(country),region);
});
test("tri, doublons, liens dangereux, dates et filtres",()=>{
  const a={title:"Trial in Paris",url:"https://example.com/a",seendate:"20261208T100000Z",sourcecountry:"France"};
  const b={...a,title:"Trial in Tokyo",url:"https://example.org/b",seendate:"20261208T120000Z",sourcecountry:"Japan"};
  const items=normalizeNews([a,b,a,{...a,url:"javascript:alert(1)"},{...a,url:"https://example.com/c",seendate:"bad"}]);
  assert.equal(items.length,2);
  assert.equal(items[0].region,"Asie");
  assert.deepEqual(filterNews(items,"France"),[items[1]]);
  assert.equal(filterNews(items,"Tous").length,2);
});

test("lieu explicite et incertitudes",()=>{for(const [title,country] of [["Trial in Paris","France"],["Trial in New York","United States"],["Court in Berlin","Germany"],["Trial in Tokyo","Japan"],["Trial in Toronto","Canada"],["French media reports trial",null],["Trial in Paris and court in Tokyo",null]]) assert.equal(trialCountry(title),country); const items=normalizeNews([{title:"Trial in New York",url:"https://example.fr/a",seendate:"20261208T100000Z",sourcecountry:"France"},{title:"Trial update",url:"https://example.fr/b",seendate:"20261208T100000Z",sourcecountry:"France"}]);assert.equal(filterNews(items,"USA").length,1);assert.equal(filterNews(items,"France").length,0);assert.equal(filterNews(items,"Non classés").length,1);});

test("expanded worldwide locations",()=>{for(const [title,region] of [["Court in Lisbon","Europe hors France"],["Trial in Bangkok","Asie"],["Trial in Nairobi","Reste du monde"],["Procès à Tunis","Reste du monde"],["Court in Dublin","Europe hors France"]]) assert.equal(regionFor(trialCountry(title)),region);});
