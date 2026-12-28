import { lstat, realpath, unlink } from 'node:fs/promises'
import { resolve, dirname } from 'node:path'
// Render inputs are local production assets, never part of the customer download.
// This removes only exact Vite-generated copies, never the originals in public/.
const names = ['dress.glb','hanger.glb','iron.glb','lace.jpg','lace.png','outdoor.glb','poplin-Diffuse.jpg','poplin-nor_gl.jpg','poplin-Rough.jpg','rug.jpg','rug.png','shirt.glb','studio.hdr','suit.glb','towel.glb','wool-Diffuse.jpg','wool-nor_gl.jpg','wool-Rough.jpg']
const root = await realpath('.')
for (const output of ['dist','dist-ssr']) {
 const dir = resolve(root, output, 'filmstudio')
 let actual
 try { actual=await realpath(dir) } catch(e){if(e.code==='ENOENT')continue;throw e}
 if(actual!==dir || dirname(dirname(actual))!==root)throw new Error('Unexpected render output path')
 for (const name of names) {
  const file=resolve(dir,name)
  let stat
  try{stat=await lstat(file)}catch(e){if(e.code==='ENOENT')continue;throw e}
  if(!stat.isFile()||stat.isSymbolicLink()||await realpath(file)!==file)throw new Error('Unexpected render file: '+name)
  await unlink(file)
 }
}
console.log('Excluded render-only inputs from generated web bundles; source assets preserved.')
