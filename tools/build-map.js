// Redraws data/flags.json and data/map.json. You only need this to change how the flags or map look.
// The visa rules are in data/rules.csv and don't need a build step.
// Run: cd tools && npm install && npm run build
const fs=require('fs'),path_=require('path'),R=path_.join(__dirname,'node_modules')+'/',O=path_.join(__dirname,'../data')+'/';
const topo=require(R+'topojson-client'),w=require(R+'world-atlas/countries-50m.json'),iso=require(R+'i18n-iso-countries');
const vm=require('vm'),X=vm.createContext({});for(const m of ['d3-array','d3-geo'])vm.runInContext(fs.readFileSync(R+m+'/dist/'+m+'.js','utf8'),X);Promise.resolve(X.d3).then(d3=>{
// Code and name are always the first two columns
const names=f=>Object.fromEntries(fs.readFileSync(O+f,'utf8').trim().split(/\r?\n/).slice(1).map(l=>{const m=l.match(/^([^,]+),(?:"((?:[^"]|"")*)"|([^,]*))/);return[m[1],(m[2]??m[3]).replace(/""/g,'"')]}));
const N={US:'United States',...names('territories.csv'),...names('rules.csv')};
const codes=Object.keys(JSON.parse(fs.readFileSync(O+'flags.json','utf8')));
// flags: soften colours to one palette
const P=[['#d80027','#ef5a55'],['#a2001d','#c9424a'],['#8a1538','#b0466a'],['#ff9811','#ff9f45'],['#ffda44','#ffcf4a'],['#a2845e','#c09a6b'],['#6da544','#5cbf74'],['#009e49','#3cb878'],['#496e2d','#3f9465'],['#00512c','#2f7d59'],['#338af3','#58b1f5'],['#5eb6e4','#7cc8f2'],['#0052b4','#3f7fdc'],['#002664','#3a549f'],['#29007c','#3a549f'],['#000000','#3a3d4d'],['#ffffff','#f7f5f0'],['#acabb1','#b9bac4'],['#751a46','#a34a72']];
const lab=h=>{const f=i=>{let c=parseInt(h.substr(i,2),16)/255;return c<=.04045?c/12.92:((c+.055)/1.055)**2.4};const r=f(1),g=f(3),b=f(5),q=Math.cbrt,l=q(.4122*r+.5363*g+.0515*b),m=q(.2119*r+.6807*g+.1074*b),s=q(.0883*r+.2817*g+.63*b);return[.2105*l+.7936*m-.0041*s,1.978*l-2.4286*m+.4506*s,.0259*l+.7828*m-.8087*s]};
const near=h=>{const a=lab(h);if(a[0]<.36&&Math.hypot(a[1],a[2])<.05)return'#3a3d4d';let b,bd=9;for(const[s,t]of P){const c=lab(s),d=Math.hypot(a[0]-c[0],1.6*(a[1]-c[1]),1.6*(a[2]-c[2]));if(d<bd)bd=d,b=t}return b};
const nm={red:'#d80027',gold:'#ffda44',green:'#009e49',black:'#000000',white:'#ffffff'};
const F={};for(const id of codes){let s=fs.readFileSync(R+'country-flag-icons/3x2/'+id+'.svg','utf8').trim();
 let vb=s.match(/viewBox="([^"]+)"/)[1],root=(s.match(/<svg([^>]*)>/)[1].match(/ (?:fill|stroke)[-\w]*="[^"]*"/g)||[]).join('');
 s=s.replace(/^<svg[^>]*>|<\/svg>$/g,'').replace(/#[0-9a-f]{3,8}\b/gi,h=>{h=h.toLowerCase();if(h.length<6)h='#'+[...h.slice(1,4)].map(x=>x+x).join('');return near(h.slice(0,7))}).replace(/="(red|gold|green|black|white)"/g,(m,n)=>`="${near(nm[n])}"`);
 s=s.replace(/<(?!g|path|circle|rect|ellipse|polygon|\/)[^>]*>/g,m=>{console.log('odd',id,m.slice(0,60));return m});
 // paths without a fill are black
 const o={v:vb,s:`<g fill="#3a3d4d"${root.replace(/ fill="(?!none)[^"]*"/,m=>'')}>${s}</g>`};
 if(id==='CH')o.v='128 0 512 512',o.k='sq';if(id==='VA')o.v='85.3 85.3 341.4 341.4',o.k='sq';
 if(id==='NP')o.v='-8 -12 300 366',o.k='np',o.s=o.s.replace(/<path[^>]*d="M0 0h513v342H0z"\/>/,'').replace('<path','<path stroke="#3a549f" stroke-width="14" stroke-linejoin="round"');
 F[id]=o}
fs.writeFileSync(O+'flags.json','{\n'+Object.entries(F).map(([k,v])=>JSON.stringify(k)+':'+JSON.stringify(v)).join(',\n')+'\n}\n');
// map
const path0=d3.geoPath(d3.geoMercator().scale(1).translate([0,0]));const drop=new Set(['AQ','TF','HM','IO','GS']);
const ts=require(R+'topojson-simplify');const pre=ts.presimplify(w);const w2=ts.simplify(pre,0.012);let fs_=topo.feature(w2,w2.objects.countries).features;const full=Object.fromEntries(topo.feature(w,w.objects.countries).features.map(f=>[f.id+f.properties.name,f]));fs_=fs_.map(f=>{const g=full[f.id+f.properties.name],b=path0.bounds(g);return Math.max(b[1][0]-b[0][0],b[1][1]-b[0][1])<.06?g:f});
// Crimea belongs with Ukraine
const ru=fs_.find(f=>f.id==='643'),ua=fs_.find(f=>f.id==='804');
const inC=p=>p[0].every(([x,y])=>x>32&&x<36.8&&y>44.2&&y<46.4);
const cr=ru.geometry.coordinates.filter(inC);console.log('crimea polys in RU',cr.length);
if(cr.length){ru.geometry.coordinates=ru.geometry.coordinates.filter(p=>!inC(p));if(ua.geometry.type==='Polygon')ua.geometry={type:'MultiPolygon',coordinates:[ua.geometry.coordinates]};ua.geometry.coordinates.push(...cr)}
const pr=d3.geoMercator().precision(0).scale(1).translate([0,0]);const W=1600,k=W/(2*Math.PI);const yT=-Math.log(Math.tan(Math.PI/4+79*Math.PI/360))*k,yB=Math.log(Math.tan(Math.PI/4+56.5*Math.PI/360))*k;
pr.scale(k).translate([W/2,-yT]).clipExtent([[0,0],[W,yB-yT]]);const path=d3.geoPath(pr).digits(1);const M=[],seen={};
for(const f of fs_){let n=f.properties.name,a=f.id?iso.numericToAlpha2(f.id):n==='Kosovo'?'XK':n==='N. Cyprus'?'nc':n==='Somaliland'?'sl':null;
 if(n==='Ashmore and Cartier Is.'||!a||drop.has(a)){console.log('skip',n);continue}
 const d=path(f);if(!d)continue;const[[x0,y0],[x1,y1]]=path.bounds(f);
 const name=N[a];if(!name){console.log('no name',a,n);continue}
 const o={id:a,name,d};if(Math.max(x1-x0,y1-y0)<9||['KI','MV','SC','MH','FM','PW','CK','PF','TO','VU','CV','KM','BS','TC','MU','ST'].includes(a)&&Math.max(...d.split('Z').map(()=>0))===0&&path.area(f)<30){const c=path.centroid(d3.geoArea(f)?f:f);o.c=c.map(v=>+v.toFixed(1))}
 seen[a]=1;M.push(o)}
const tv=pr([179.2,-8.5]);M.push({id:'TV',name:'Tuvalu',d:'',c:tv.map(v=>+v.toFixed(1))});seen.TV=1;
console.log('not on map',codes.filter(c=>!seen[c]));
fs.writeFileSync(O+'map.json',`{"width":${W},"height":${Math.round(yB-yT)},"shapes":[\n`+M.map(x=>JSON.stringify(x)).join(',\n')+'\n]}\n');
console.log(M.length,'dots',M.filter(m=>m.c).length);
});
