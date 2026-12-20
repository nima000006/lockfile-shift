import {readFileSync,statSync} from "node:fs";
import {parse,report} from "./core.ts";
const files=process.argv.slice(2);
if(files.length!==2){console.error("Usage: node cli.ts BEFORE.json AFTER.json"); process.exit(2);}
try{const input=files.map(f=>{try{if(statSync(f).size>16_000_000) throw Error("Lockfile exceeds 16 MB."); return parse(readFileSync(f,"utf8"));}catch(e){throw Error(f+": "+(e as Error).message);}});process.stdout.write(report(input[0],input[1]));}
catch(e){console.error((e as Error).message);process.exitCode=2;}
