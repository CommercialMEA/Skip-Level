// Fonts and colours chosen in admin.html > Design. Used by both pages.
{
const C=window.SKIP_LEVEL||{},LIVE=!!(C.url&&C.key),KEY='skip-level-design'+(LIVE?'-live':''),SLOTS=['primary','secondary'],HEX=/^#[0-9a-f]{6}$/i;
const DEF={blue:'#002F61',beige:'#F0E9E6'},root=document.documentElement,base={},used={};
let S={...DEF,fonts:{}};
const read=()=>{try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&s.fonts)S=s}catch{}};
const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(S));return true}catch{return false}};
const bytes=b=>Uint8Array.from(atob(b),c=>c.charCodeAt(0));
const rpc=async(f,a={})=>{const r=await fetch(C.url.replace(/\/+$/,'')+'/rest/v1/rpc/'+f,{method:'POST',headers:{apikey:C.key,'Content-Type':'application/json'},body:JSON.stringify(a),signal:AbortSignal.timeout(30000)});if(!r.ok)throw 0;return r.json()};
const colours=(blue,beige)=>{root.style.setProperty('--b',HEX.test(blue)?blue:DEF.blue);root.style.setProperty('--o',HEX.test(beige)?beige:DEF.beige)};
const apply=async()=>{colours(S.blue,S.beige);
 for(const s of SLOTS){const v=s==='primary'?'--serif':'--sans',f=S.fonts[s];base[v]??=getComputedStyle(root).getPropertyValue(v);
  if(used[s]?.ver===f?.ver&&!!used[s]===!!f?.data)continue;
  if(used[s]){document.fonts.delete(used[s].face);delete used[s]}
  root.style.removeProperty(v);
  if(f?.data)try{const face=await new FontFace('Skip level '+s,bytes(f.data)).load();document.fonts.add(face);used[s]={face,ver:f.ver};root.style.setProperty(v,`"Skip level ${s}",${base[v]}`)}catch{}}};
const load=async()=>{if(LIVE)try{const r=await rpc('sl_look'),n={blue:r.blue,beige:r.beige,fonts:{}};
  for(const s of SLOTS){const f=r.fonts[s];if(!f)continue;const old=S.fonts[s];n.fonts[s]=old?.ver===f.ver&&old.data?old:{...f,data:(await rpc('sl_font',{p_slot:s})).data}}
  S=n;keep()}catch{}await apply()};
read();apply();
window.SLDesign={DEF,HEX,load,colours,get:()=>S,
 localSave:p=>{const was=S;S={...S,...p,fonts:{...S.fonts,...p.fonts}};for(const s of SLOTS)if(!S.fonts[s])delete S.fonts[s];if(!keep()){S=was;return false}apply();return true}};
load();
}
