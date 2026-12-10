import { chromium } from 'playwright-core';
const N=+(process.env.N||5), out=process.env.OUT||'/tmp/flytest';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] });
const p = await b.newPage({viewport:process.env.P?{width:720,height:1280}:{width:1280,height:720}});
p.on('pageerror',e=>console.log('ERR',e.message)); p.on('console',m=>{if(m.type()==='error')console.log(m.text())});
await p.goto('http://localhost:8765/scene.html'+(process.env.P?'?p=1':'')); await p.waitForFunction(()=>window.ready,null,{timeout:30000});
for(let i=0;i<N;i++){ await p.evaluate(t=>renderAt(t), N==1?1:i/(N-1)); await p.screenshot({path:`${out}/f${String(i).padStart(3,'0')}.png`}); }
await b.close();
