import assert from "node:assert/strict";
import handler from "../server/justiceNewsHandler.js";
let status, body;
const res={setHeader(){},status(code){status=code;return this;},json(value){body=value;return this;}};
await handler({method:"GET"},res);
assert.equal(status,200,"GDELT live endpoint unavailable");
assert.ok(Array.isArray(body.articles));
assert.ok(body.articles.length>0,"No valid articles returned");
console.log(JSON.stringify({count:body.articles.length,regions:body.articles.reduce((a,x)=>(a[x.region||"unknown"]=(a[x.region||"unknown"]||0)+1,a),{})}));
