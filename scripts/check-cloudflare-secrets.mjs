import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'dotenv';
const secrets=[];
// CI deployment credentials are environment variables, not local .env files.
for(const [key,value] of Object.entries(process.env))if(!key.startsWith('NEXT_PUBLIC_')&&/KEY|TOKEN|SECRET|PASSWORD|AUTH/.test(key)&&value?.length>8)secrets.push({key,value});
for(const file of fs.readdirSync('.').filter(n=>/^\.env($|\.)/.test(n))){
 for(const [key,value] of Object.entries(parse(fs.readFileSync(file))))if(!key.startsWith('NEXT_PUBLIC_')&&/KEY|TOKEN|SECRET|PASSWORD|AUTH/.test(key)&&value.length>8)secrets.push({key,value});
}
let files=0;
function scan(dir){for(const e of fs.readdirSync(dir,{withFileTypes:true})){
 const file=path.join(dir,e.name);if(e.isDirectory()){scan(file);continue;}
 if(!/\.(js|mjs|json|html|rsc|txt)$/.test(e.name))continue;
 files++;const body=fs.readFileSync(file,'utf8');
 for(const {key,value} of secrets)if(body.includes(value))throw Error(`Secret ${key} appears in build output: ${file}`);
}}
scan('.open-next');console.log(`Checked ${files} generated files; no configured secret values found.`);
