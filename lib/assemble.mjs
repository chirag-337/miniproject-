import {readFileSync} from 'node:fs'

// Bundle only explicit local source tags. The browser test and deployed
// site use the same page and order. No external script downloads.
export function assemble(){
 const read=path=>readFileSync(path,'utf8')
 const tags=/<script src="(app\/[a-z]+\.js)"><\/script>/g
 const html=read('index.html').replace('<link rel="stylesheet" href="app/site.css">',()=>'<style>\n'+read('app/site.css')+'</style>')
 const scripts=Array.from(html.matchAll(tags),m=>read(m[1]))
 if(!scripts.length||scripts.some(s=>/<\/script/i.test(s)))throw Error('Invalid browser source')
 return html.replace(tags,'').replace('</html>',()=>'<script>\n'+scripts.join('\n;\n')+'</script></html>')
}
