import test from "node:test";
import assert from "node:assert/strict";
import {regionFor,normalizeNews,filterNews} from "../src/lib/justiceNews.js";
test("zones distinctes",()=>{
  for (const [country,region] of [["France","France"],["United States","USA"],["Germany","Europe hors France"],["Japan","Asie"],["Brazil","Reste du monde"],[null,null]]) assert.equal(regionFor(country),region);
});
test("tri, doublons, liens dangereux, dates et filtres",()=>{
  const a={title:"Trial",url:"https://example.com/a",seendate:"20261208T100000Z",sourcecountry:"France"};
  const b={...a,url:"https://example.org/b",seendate:"20261208T120000Z",sourcecountry:"Japan"};
  const items=normalizeNews([a,b,a,{...a,url:"javascript:alert(1)"},{...a,url:"https://example.com/c",seendate:"bad"}]);
  assert.equal(items.length,2);
  assert.equal(items[0].region,"Asie");
  assert.deepEqual(filterNews(items,"France"),[items[1]]);
  assert.equal(filterNews(items,"Tous").length,2);
});
