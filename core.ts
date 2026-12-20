type P={version?:string,resolved?:string,link?:boolean,dependencies?:Record<string,string>,optionalDependencies?:Record<string,string>,devDependencies?:Record<string,string>};
export function parse(text:string):Map<string,P>{
 const d=JSON.parse(text);
 if(![2,3].includes(d?.lockfileVersion)||!d?.packages||Array.isArray(d.packages)||typeof d.packages!=="object"||!Object.hasOwn(d.packages,"")) throw Error("Expected npm package-lock v2/v3 with a root packages entry.");
 for(const [k,v] of Object.entries(d.packages)){
  if(!v||typeof v!=="object"||Array.isArray(v)) throw Error("Invalid package entry: "+k);
  const a=v as P;
  for(const key of ["version","resolved"] as const) if(a[key]!==undefined&&typeof a[key]!=="string") throw Error("Invalid "+key+" at "+k);
  for(const deps of [a.dependencies,a.optionalDependencies,a.devDependencies]) if(deps!==undefined&&(!deps||typeof deps!=="object"||Array.isArray(deps)||Object.values(deps).some(x=>typeof x!=="string"))) throw Error("Invalid dependency declarations at "+k);
 }
 return new Map(Object.entries(d.packages) as [string,P][]);
}
function getEdges(p:Map<string,P>){
 const edges=new Map<string,Map<string,string>>();
 for(const [path,x] of p){
  if(x.link || (path&&!path.startsWith("node_modules/"))) continue;
  const deps={...(path?{}:x.devDependencies),...x.dependencies,...x.optionalDependencies};
  for(const [name,range] of Object.entries(deps)){
   if(!/^(?:@[a-z0-9._~-]+\/)?[a-z0-9._~-]+$/i.test(name)) continue;
   let scope=path; 
   while(true){
    const target=(scope?scope+"/":"")+"node_modules/"+name;
    if(p.has(target)){if(!p.get(target)?.link){let incoming=edges.get(target);if(!incoming){incoming=new Map();edges.set(target,incoming);}incoming.set(path||"(root)",range);}break;}
    if(!scope)break;
    const i=scope.lastIndexOf("/node_modules/");scope=i<0?"":scope.slice(0,i);
   }
  }
 }
 return edges;
}
const code=(x:string)=>JSON.stringify(x).replaceAll("<","\\u003c").replaceAll(">","\\u003e").replaceAll("`","\\u0060").replaceAll("[","\\u005b").replaceAll("]","\\u005d");
const inline=(x:string)=>"`"+code(x)+"`";
export function report(a:Map<string,P>,b:Map<string,P>){
 const ae=getEdges(a),be=getEdges(b), lines=["# Lockfile Shift","","Package paths are installed locations; requesters below are inferred from lockfile topology, not proof of runtime usage or causation.",""];
 for(const k of [...new Set([...a.keys(),...b.keys()])].filter(Boolean).sort()){
  const x=a.get(k),y=b.get(k),old=ae.get(k),next=be.get(k);
  const delta=[...new Set([...(old?.keys()??[]),...(next?.keys()??[])])].sort();
  if(x&&y&&x.version===y.version&&x.resolved===y.resolved&&x.link===y.link&&delta.every(d=>old?.get(d)===next?.get(d))) continue;
  const loc=(p?:P)=>p?p.version??(p.link?"link":"version not recorded"):"absent";
  lines.push("## "+inline(k),"","- Version: "+inline(loc(x))+" → "+inline(loc(y)));
  if(x?.resolved!==y?.resolved&&(x?.resolved||y?.resolved))lines.push("- Resolved source changed (URL redacted).");
  for(const d of delta)lines.push("- Requested by "+inline(d)+": "+inline(old?.get(d)??"—")+" → "+inline(next?.get(d)??"—"));
  if(!delta.length)lines.push("- No requester inferred within supported topology.");
  lines.push("");
 }
 if(lines.length===4)lines.push("No supported package changes found.","");
 return lines.join("\n");
}
