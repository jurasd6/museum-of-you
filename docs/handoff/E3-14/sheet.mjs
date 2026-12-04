/* eslint-disable */
import { chromium } from '@playwright/test'
import fs from 'node:fs'
const dir = process.argv[2], pre = process.argv[3]
const files = fs.readdirSync(dir).filter(f => f.endsWith('.png')).sort()
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1600, height: 1350 } })
for (let k = 0; k < files.length; k += 6) {
  const part = files.slice(k, k + 6)
  const html = `<body style="margin:0;background:#888;display:grid;grid-template-columns:800px 800px">` + part.map(f => `<figure style="margin:0;position:relative"><img width=800 height=450 src="data:image/png;base64,${fs.readFileSync(dir + '/' + f).toString('base64')}"><figcaption style="position:absolute;top:0;left:90px;background:#ff0;font:14px monospace">${f}</figcaption></figure>`).join('')
  await p.setContent(html); await p.screenshot({ path: `${pre}-${k / 6}.png` })
  console.log(k / 6, part.join(' '))
}
await b.close()
