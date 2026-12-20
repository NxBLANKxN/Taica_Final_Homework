import {build} from 'vite'
import fs from 'node:fs'
const data={},credits=[]
for(const dir of ['ceramic','audio','scans'])for(const f of fs.readdirSync('public/assets/'+dir)){
 const raw=fs.readFileSync('public/assets/'+dir+'/'+f)
 if(f.endsWith('.txt'))credits.push(raw.toString())
 else data[f]='data:'+(f.endsWith('jpg')?'image/jpeg':f.endsWith('ogg')?'audio/ogg':'application/octet-stream')+';base64,'+raw.toString('base64')
}
const result=await build({plugins:[{name:'inline-assets',enforce:'pre',transform(src,id){
 if(id.endsWith('/scans.js'))return src.replace("import.meta.env.BASE_URL+'assets/scans/'+file","embedded[file]")
 if(id.endsWith('/ceramic.js'))return src.replace("base+name+'.jpg'","embedded[name+'.jpg']").replace("base+'irradiance.bin'","embedded['irradiance.bin']")
 if(id.endsWith('/audio.js'))return src.replace("import.meta.env.BASE_URL+'assets/audio/'+name+'.ogg'","embedded[name+'.ogg']")
}}],build:{write:false,rollupOptions:{output:{inlineDynamicImports:true}}}})
const js=result.output.find(o=>o.type==='chunk').code
const css=result.output.find(o=>o.fileName.endsWith('.css')).source
let html=fs.readFileSync('index.html','utf8').replace(/<link rel="stylesheet".*?>/,()=>'<style>'+css+'</style>')
html=html.replace(/<script type="module".*?<\/script>/,()=>'<!--'+credits.join('\n')+'--><script type="module">const embedded='+JSON.stringify(data)+';\n'+js.replaceAll('</script','<\\/script')+'</script>')
fs.writeFileSync('Dreamcore-Worlds.html',html)
