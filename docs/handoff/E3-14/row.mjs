/* eslint-disable */
import { chromium } from '@playwright/test'; import fs from 'node:fs'
const files = process.argv.slice(3); const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390 * files.length, height: 844 } })
await p.setContent(`<body style="margin:0;display:flex">` + files.map(f => `<img width=390 height=844 src="data:image/png;base64,${fs.readFileSync(f).toString('base64')}">`).join('')); await p.screenshot({ path: process.argv[2] }); await b.close()
