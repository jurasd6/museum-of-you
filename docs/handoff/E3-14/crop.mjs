/* eslint-disable */
import { chromium } from '@playwright/test'
import fs from 'node:fs'
const [src, x, y, w, h, out] = process.argv.slice(2)
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: +w * 2, height: +h * 2 } })
await p.setContent(`<body style="margin:0;overflow:hidden"><div style="width:${+w * 2}px;height:${+h * 2}px;background:url(data:image/png;base64,${fs.readFileSync(src).toString('base64')}) -${+x * 2}px -${+y * 2}px / 3200px 1800px no-repeat;image-rendering:auto"></div>`)
await p.screenshot({ path: out }); await b.close()
