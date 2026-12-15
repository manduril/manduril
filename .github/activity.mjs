import { writeFileSync } from 'node:fs'

const today = new Date().toISOString()
const year = Number(today.slice(0, 4))
const from = year + '-01-01T00:00:00Z'
const response = await fetch('https://api.github.com/graphql', {
  method: 'POST',
  headers: {
    authorization: 'Bearer ' + process.env.GH_TOKEN,
    'content-type': 'application/json',
    'user-agent': 'mtsglorfindel-activity'
  },
  body: JSON.stringify({
    query: `query($from: DateTime!, $to: DateTime!) {
      user(login: "mtsglorfindel") {
        contributionsCollection(from: $from, to: $to) {
          contributionCalendar { weeks { contributionDays { date contributionCount } } }
        }
      }
    }`,
    variables: { from, to: today }
  })
})
if (!response.ok) throw Error('GitHub API: ' + response.status)
const result = await response.json()
if (result.errors) throw Error(result.errors.map(e => e.message).join(', '))
const { weeks } = result.data.user.contributionsCollection.contributionCalendar
const byDate = new Map(weeks.flatMap(w => w.contributionDays.map(d => [d.date, d.contributionCount])))
const days = Math.floor((Date.parse(today) - Date.parse(from)) / 86400000) + 1
const counts = Array.from({length: days}, (_, i) =>
  byDate.get(new Date(Date.UTC(year, 0, i + 1)).toISOString().slice(0, 10))
)
// Fail on missing dates rather than overwriting the last good chart with an incomplete year.
writeFileSync('assets/coding-activity.svg', horizon(year, counts))

// A UTC calendar year, with one position for each day including February 29.
function horizon(year, counts) {
  const day = 86400000
  const start = Date.UTC(year, 0, 1)
  const length = (Date.UTC(year + 1, 0, 1) - start) / day
  if (!counts.length || counts.length > length || !counts.every(n => Number.isSafeInteger(n) && n >= 0)) {
    throw Error('Invalid daily contribution counts')
  }
  const total = counts.reduce((a, b) => a + b, 0)
  const active = counts.filter(Boolean).length
  const months = 'JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC'.split(' ')
  const boundaries = Array.from({length: 13}, (_, m) => (Date.UTC(year, m, 1) - start) / day)
  const round = n => Math.round(n * 100) / 100
  const angle = i => (i / length - .5) * 86
  function point(i, radius) {
    const a = angle(i) * Math.PI / 180
    return round(460 + radius * Math.sin(a)) + ' ' + round(660 - radius * Math.cos(a))
  }
  const mark = (i, r, size) => 'M' + point(i, r) + 'L' + point(i, r + size)
  const arc = (radius, from, to) => 'M' + point(from, radius) + 'A' + radius + ' ' + radius + ' 0 0 1 ' + point(to, radius)
  const stroke = (d, color, width) => d ? `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}"/>` : ''
  const current = counts.length - .5
  const colors = ['#86a6b0','#a9c7cd','#db944a','#ffb859','#ffdb90','#fff2c7','#334858']
  const heights = [12,21,23,28,33,38,8]
  const ticks = colors.map(() => '')
  for (let i = 0; i < length; i++) {
    const value = counts[i]
    const level = i >= counts.length ? 6 : value >= 8 ? 5 : value >= 4 ? 4 : value >= 2 ? 3 : value ? 2 : i % 7 === 0 ? 1 : 0
    ticks[level] += mark(i + .5, 563, heights[level])
  }
  const highlights = ticks.slice(2, 6).join('')
  const bars = ticks.map((d, k) => stroke(d, colors[k], [1.36,1.84,2.18,2.18,2.23,2.26,1][k])).join('')
  const labels = months.map((name, m) => {
    const a = boundaries[m], b = boundaries[m + 1]
    const color = a < counts.length && b >= counts.length ? '#ffcd82' : a >= counts.length ? '#63808b' : '#c2d4da'
    return `<g transform="translate(460 660) rotate(${round(angle((a+b)/2))})"><text class="month" y="-613" fill="${color}">${name}</text></g>`
  }).join('')
  const monthBars = boundaries.map(d => mark(d, 552, 8) + mark(d, 603, 6)).join('')
  let seed = 97
  const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647
  const stars = Array.from({length: 135}, () => {
    const x = rand()*920, y = rand()*248
    if (Math.hypot(x-460,y-660) < 645) return ''
    return `<circle cx="${round(x)}" cy="${round(y)}" r="${round(.35+rand()*.85)}" opacity="${round(.21+rand()*.62)}"/>`
  }).join('')
  const key = ['1','2–3','4–7','8+'].map((s,i) =>
    `<g transform="translate(${326+i*80} 264)">${stroke('M0 3v-'+(10+i*4),colors[i+2],5)}<text x="9" y="3" text-anchor="start">${s}</text></g>`
  ).join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" width="920" height="296" viewBox="0 0 920 296" role="img" aria-labelledby="title desc">
<title id="title">Coding activity · ${total} contribution${total===1?'':'s'} in ${year}</title>
<desc id="desc">January through December, one tick per day. Gold bars show daily contributions. The diamond marks ${new Date(start + (counts.length - 1) * day).toISOString().slice(0,10)}. ${active} active day${active===1?'':'s'}.</desc>
<style>
text{font-family:Consolas,'Liberation Mono',monospace}
.month{font-size:19px;letter-spacing:1.5px;font-weight:bold}
@media(max-width:560px){
 .month{font-size:24px;letter-spacing:.5px}
 .heading,.summary,.key{font-size:21px}
}
.flare{animation:glimmer 5s ease-in-out infinite alternate}
@keyframes glimmer{from{opacity:.58}to{opacity:1}}
@media(prefers-reduced-motion:reduce){.flare{animation:none}}
</style>
<defs>
<linearGradient id="night" x2="0" y2="1"><stop stop-color="#080f19"/><stop offset="1" stop-color="#172e38"/></linearGradient>
<radialGradient id="glow"><stop stop-color="#ffdf9f"/><stop offset=".24" stop-color="#ffbd65" stop-opacity=".44"/><stop offset="1" stop-color="#e58e45" stop-opacity="0"/></radialGradient>
<linearGradient id="ray"><stop stop-color="#ffdda2" stop-opacity="0"/><stop offset=".5" stop-color="#fff0bc"/><stop offset="1" stop-color="#ffdda2" stop-opacity="0"/></linearGradient>
</defs>
<rect width="920" height="296" fill="url(#night)"/>
<g fill="#faeed8">${stars}</g>
<circle cx="460" cy="164" r="252" fill="url(#glow)" opacity=".48"/>
<circle cx="460" cy="660" r="545" fill="#0b151d" stroke="#e7ae64" stroke-width="1.8"/>
${stroke(arc(553,0,length),'#52707a',1)}
${stroke(arc(553,0,counts.length),'#dbb97e',1.3)}
${stroke(monthBars,'#dcba86',1.4)}
<g opacity=".2">${stroke(highlights,'#ffb548',5)}</g>
${bars}
<g text-anchor="middle">
${labels}
<g transform="translate(460 660) rotate(${round(angle(current))}) translate(0 -542)">
<circle r="21" fill="url(#glow)" class="flare"/>
<path d="M0-9L5 0 0 9-5 0Z" fill="#ffe3a7" stroke="#704d29"/>
</g>
<g transform="translate(460 115)">
<rect x="-198" y="-.65" width="396" height="1.3" fill="url(#ray)"/>
<circle class="flare" r="53" fill="url(#glow)"/>
<path d="M0-18Q1-1 17 0Q1 1 0 22Q-1 1-17 0Q-1-1 0-18" fill="#fff2c7"/>
</g>
<text x="460" class="heading" y="161" fill="#eabc7d" font-size="17" letter-spacing="3.2">CODING ACTIVITY</text>
<text x="460" y="204" fill="#fff2da" style="font:36px Georgia,'Times New Roman',serif;letter-spacing:1.4px">${total} CONTRIBUTION${total===1?'':'S'}</text>
<text x="460" class="summary" y="233" fill="#b0c7ca" font-size="16" letter-spacing="2">${active} ACTIVE DAY${active===1?'':'S'}   /   ${year}</text>
<g class="key" font-size="16" fill="#c8d5d6">${key}</g>
</g></svg>`
}
