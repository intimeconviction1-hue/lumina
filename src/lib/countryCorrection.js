import {key} from "./culture.js";
export function countryParts(value){return [...new Map(String(value||"").split(/[,;/]+/).map(x=>x.trim()).filter(Boolean).map(x=>[key(x),x])).values()];}
export function countryValue(parts){return countryParts(parts.join(", ")).join(", ")||null;}
export async function applyCountries(targets,value,save){const succeeded=[],failed=[];for(const w of targets){try{await save(w.id,value);succeeded.push({id:w.id,country:w.country??null,applied:value});}catch{failed.push(w.id);}}return {succeeded,failed};}
