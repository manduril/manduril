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
writeFileSync('assets/ultima-linha.svg', manuscript(year, counts))

function manuscript(year, counts) {
  const length = (Date.UTC(year + 1, 0, 1) - Date.UTC(year, 0, 1)) / 86400000
  if (!counts.length || counts.length > length || !counts.every(n => Number.isSafeInteger(n) && n >= 0)) {
    throw Error('Invalid daily contribution counts')
  }
  const total = counts.reduce((sum, n) => sum + n, 0)
  const active = counts.filter(Boolean).length
  const round = n => Math.round(n * 100) / 100
  const point = t => [45 + 633*t, 197 - 40*Math.sin(Math.PI*t)**2 + 16*Math.sin(3*Math.PI*t) - 31*t].map(round).join(' ')
  const stroke = Array.from({length: 181}, (_, i) => point(i / 180)).join('L')
  const ink = counts.map((n, i) => {
    if (!n) return ''
    const radius = round((1.4 + Math.sqrt(n)) * (active > 80 ? .51 : 1))
    return `<g transform="translate(${point(i / counts.length)})"><circle r="${active > 80 ? 4 : 9}" fill="url(#glow)" opacity="${active > 80 ? .18 : .7}"/><circle r="${radius}" fill="#fff1d5"/></g>`
  }).join('')

  // Keep the quill identical as the contribution data changes.
  let seed = 772
  function random() {
    seed = (1664525 * seed + 1013904223) >>> 0
    return seed / 4294967296
  }
  let feather = ''
  for (const side of [-1, 1]) {
    for (let i = 0; i < 92; i++) {
      const t = i / 92
      const x = t * 218, y = -27*Math.sin(t*Math.PI*.81) - 16*t
      const span = (side > 0 ? 33 : 24) * Math.sin(Math.PI*t)**.7 * (i % 19 === 4 ? .64 : .97 + random()*.08)
      const curve = [span*.28, side*span*.72, span*(1.1-t*.37), side*span*.87-14*(1-t)].map(round).join(' ')
      feather += `<path d="M${round(x)} ${round(y)}q${curve}" stroke="${side > 0 ? '#c49a57' : '#ffe5a9'}" stroke-width="${round(.8+random()*.7)}" opacity="${round(.43+random()*.52)}"/>`
    }
  }
  const echoes = Array.from({length: 5}, (_, i) =>
    `<path d="M45 ${202+i*.7}C203 217 228 ${131+i*3} 404 176S611 198 686 160"/>`
  ).join('')
  const contributions = total === 1 ? 'contribution' : 'contributions'
  return `<svg xmlns="http://www.w3.org/2000/svg" width="920" height="250" viewBox="0 0 920 250" role="img" aria-labelledby="title desc">
<title id="title">Coding activity · ${total} ${contributions} in ${year}</title>
<desc id="desc">A golden quill with one gold dot per active day. ${active} active day${active === 1 ? '' : 's'} from January 1 through ${new Date(Date.UTC(year, 0, counts.length)).toISOString().slice(0,10)}. Larger dots indicate more contributions.</desc>
<style>
text{font-family:Consolas,'Liberation Mono',monospace;letter-spacing:2.3px}
.serif{font-family:Georgia,'Times New Roman',serif;letter-spacing:0}
.run{stroke-dasharray:3 190;animation:drift 19s linear infinite}
@keyframes drift{to{stroke-dashoffset:-772}}
@media(prefers-reduced-motion:reduce){.run{animation:none}}
@media(max-width:550px){.small{font-size:17px}.word{font-size:23px}}
</style>
<defs>
<linearGradient id="sky" x2="0" y2="1"><stop stop-color="#132529"/><stop offset="1" stop-color="#0e1c20"/></linearGradient>
<radialGradient id="glow"><stop stop-color="#fff1bd"/><stop offset=".33" stop-color="#eda754" stop-opacity=".26"/><stop offset=".67" stop-color="#e2993e" stop-opacity=".075"/><stop offset="1" stop-color="#eea45a" stop-opacity="0"/></radialGradient>
<path id="trail" d="M${stroke}"/>
</defs>
<rect width="920" height="250" fill="url(#sky)"/>
<g fill="#f4be76">
<text class="small" x="45" y="54" font-size="12">CODING ACTIVITY</text>
<text class="serif" x="43" y="107" fill="#fff1d5" font-size="48">${total}</text>
<text class="serif word" x="${51+String(total).length*30}" y="105" fill="#fff1d5" font-size="19">${contributions.toUpperCase()}</text>
<text class="small" x="45" y="136" font-size="11">${year}   /   ${active} ACTIVE DAY${active === 1 ? '' : 'S'}</text>
<path transform="translate(871 213)" d="M0-8Q1-1 7 0Q1 1 0 8Q-1 1-7 0Q-1-1 0-8"/>
</g>
<g fill="none" stroke-linecap="round">
<g stroke="#f4be76" stroke-width=".6" stroke-opacity=".25">${echoes}</g>
<use href="#trail" stroke="#d1ae74" stroke-width="1.2"/>
<use href="#trail" class="run" stroke="#fff1d5" opacity=".94"/>
</g>
${ink}
<g transform="translate(671 166) rotate(-27)" fill="none" stroke-linecap="round">
${feather}
<path d="M-18 10Q69-32 223-31Q73-27-18 10" fill="#fff1d5"/>
<path d="M-20 10L-1 3" stroke="#f4be76" stroke-width="2"/>
</g>
</svg>`
}
