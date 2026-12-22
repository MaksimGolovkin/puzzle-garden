const Art=(()=>{
  const svg=(content,view='0 0 240 166')=>'<svg aria-hidden="true" viewBox="'+view+'" xmlns="http://www.w3.org/2000/svg">'+content+'</svg>'
  const paths={
    back:'M14 5l-7 7 7 7',play:'M8 5l10 7-10 7z',
    undo:'M9 5l-6 6 6 6M4 11h10q7 0 7 8',
    reset:'M4 10a8 8 0 1 1 1 7M4 4v6h6',
    help:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M9.5 9a2.5 2.5 0 1 1 4 2Q12 12 12 13.5M12 17v.1',
    sound:'M3 9h4l5-4v14l-5-4H3zM16 9q3 3 0 6M19 6q6 6 0 12',
    mute:'M3 9h4l5-4v14l-5-4H3zM16 10l5 5m0-5-5 5',
    hint:'M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9zM10 21h4',
    notes:'M4 20l5-1L21 7l-4-4L5 15zM14 6l4 4',
    erase:'M3 14L14 3l7 7-10 11H9zM8 9l7 7M10 21h11',
    cup:'M6 4h12v5a6 6 0 0 1-12 0zM6 6H2q0 6 5 6m11-6h4q0 6-5 6M12 15v5m-5 1h10',
    close:'M6 6l12 12M6 18L18 6',
    heart:'M12 21C-8 9 7-2 12 7c5-9 20 2 0 14z'
  }
  const icon=id=>svg('<path d="'+paths[id]+'" fill="'+(['heart','play'].includes(id)?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>','0 0 24 24')
  const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
  const palette=['#e76457','#438bd0','#f5b52f','#50ae83','#a17acf','#ee81ab','#42b9c0','#dd8647']
  const marks=['M0-6a6 6 0 1 0 .1 0','M0-7L7 0 0 7-7 0Z','M0-7L7 6H-7Z','M-6-6H6V6H-6Z','M-7-2H-2V-7H2V-2H7V2H2V7H-2V2H-7Z','M0 7C-14-2-4-9 0-4 4-9 14-2 0 7Z','M-7-5H7V-2H-7ZM-7 2H7V5H-7Z','M0-8L2-2 8-2 3 2 5 8 0 4-5 8-3 2-8-2-2-2Z']
  const mark=(i,x,y,s=1)=>`<path fill="#fffdf3" transform="translate(${x} ${y}) scale(${s})" d="${marks[i]}"/>`
  const flower=(x,y,s,c='#fff9df')=>`<g transform="translate(${x} ${y}) scale(${s})">${seq(6,i=>`<ellipse cy="-7" rx="4.3" ry="7" transform="rotate(${i*60+12})" fill="${c}"/>`)}<circle r="5" fill="#ecac37"/></g>`
  const sprig=(x,y,a,s)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})" fill="#78a579">
    <path d="M0 0Q-5-32 6-66" stroke="#719769" stroke-width="3" fill="none"/>
    ${seq(5,i=>`<path transform="translate(0 ${-6-11*i}) scale(${i%2?1:-1} 1)" d="M0 0Q1-22 24-23Q23-5 0 0" fill="${i%2?'#92b471':'#659977'}"/>`)}</g>`
  const cat=`<g stroke="#784833" stroke-linejoin="round" stroke-linecap="round" stroke-width="2.6">
    <path fill="#efa354" d="M127 86Q169 27 219 69C247 97 253 58 271 68C290 79 268 116 217 111H120Z"/>
    <path d="M177 57l4 13m13-11 3 11m46 13 3 13" stroke="#cd703e" stroke-width="7"/>
    <path fill="#f3a75c" d="M76 57Q72 3 83 9Q97 12 116 29Q134 25 153 30Q184 6 189 15L186 61C209 133 45 132 76 57Z"/>
    <path fill="#f08977" stroke="none" d="M85 44L84 21 104 35ZM164 35L181 24 178 47Z"/>
    <path fill="#d9783e" stroke="none" d="M118 30Q123 65 129 29L135 29Q139 71 145 29M73 58l16 5-16 4m1 4 14 4-12 3m110-19-14 3 15 5"/>
    <path fill="#fff4dd" stroke="none" d="M82 89Q92 76 111 78Q130 48 148 78Q171 77 179 89Q139 120 82 89"/>
    <path fill="none" d="M99 62q6 10 14 0m35 0q7 10 14 0m-41 15q5 7 10-1 6 8 11 1M87 73l-22-3m21 9-17 4m105-10 20-2m-19 8 19 4"/>
    <path fill="#784833" d="M127 71h8l-4 5Z"/>
    <path stroke="#f08a72" stroke-width="6" d="M98 75h7m52 0h7"/>
    <path fill="#fff4dd" d="M79 109C65 105 81 86 98 91Q119 93 111 107Q101 114 79 109ZM150 107C141 91 175 82 184 102Q185 115 150 107Z"/>
    <path d="M86 109l1-5m9 6 1-5m62 5 1-5m9 5 1-5"/></g>`
  const mascot=svg(`${sprig(73,107,-47,.86)}${sprig(229,105,46,.85)}${cat}${flower(57,95,.95)}${flower(215,101,.84,'#ffb79d')}${flower(237,99,.63)}<path fill="#dc6a57" d="M211 39C184 21 209 13 212 26C223 12 235 31 211 39"/>`,'0 0 300 117')
  const badge=svg('<rect width="300" height="300" fill="#f8e6bf"/><g transform="translate(-100 46) scale(1.86)">'+cat+'</g>'+flower(228,237,2.1),'0 0 300 300')
  const kitten=i=>svg(`<path d="M3 19L4 2 15 8Q20 6 25 8L36 2 37 19Q42 36 20 36T3 19" fill="${palette[i]}" stroke="#4f382f" stroke-opacity=".3" stroke-width="1.5"/><path d="M10 17v2m20-2v2" stroke="#342e31" stroke-linecap="round" stroke-width="3"/>${mark(i,20,24,.82)}`,'0 0 40 38')
  function van(i){
    return `<g stroke="#51413b" stroke-width="2.4">
    <rect x="12" y="46" width="17" height="20" rx="6" fill="#47403e"/><rect x="71" y="46" width="17" height="20" rx="6" fill="#47403e"/>
    <rect x="7" y="4" width="86" height="54" rx="14" fill="${palette[i]}"/>
    <rect x="15" y="12" width="70" height="25" rx="7" fill="#e1f4ef"/>
    <path fill="#fff" opacity=".8" stroke="none" d="M20 30L34 14H44L25 35H20ZM43 34L61 14H68L50 34Z"/>
    <path d="M8 30H3v-9h5m84 9h5v-9h-5" fill="${palette[i]}"/>
    <path d="M21 47h4m50 0h4" stroke="#fff4b1" stroke-width="7" stroke-linecap="round"/>${mark(i,50,47,1.14)}</g>`
  }
  const bus=i=>svg(van(i),'0 0 100 68')
function food(i){
    const c=['','#cf4f50','#f3af31','#86ad51','#985896','#f1e2bb','#ed8550','#508eca','#8c5138','#e785a1'][i]
    const body=i%3===1?'M11 16H37Q44 19 44 26V50Q44 56 37 56H11Q4 56 4 50V26Q4 19 11 16Z':
      i%3===2?'M17 11H31V22Q40 26 40 33V52Q40 56 34 56H14Q8 56 8 52V33Q8 26 17 22Z':'M6 8H42L39 26 43 54H5L9 26Z'
    const lid=i%3===1?'M6 9H42V17H6Z':i%3===2?'M14 5H34V13H14Z':'M6 7H42V13H6Z'
    return `<g stroke="#684329" stroke-width="2" stroke-linejoin="round"><path fill="${c}" d="${body}"/><path fill="${i===5?'#5988b8':i%3?'#edbd69':c}" d="${lid}"/><path d="M13 30v16" opacity=".35" stroke="white" stroke-width="4" stroke-linecap="round"/>
    <ellipse cx="24" cy="37" rx="13" ry="12" fill="#fff3d4" stroke-opacity=".4"/>
    <circle cx="24" cy="39" r="6" fill="${i===5?'#5988b8':c}" stroke="none"/>
    <path d="M24 34q0-6 7-5-1 6-7 5" fill="#628b48" stroke="none"/></g>`
  }
  const item=i=>svg(food(i),'0 0 48 60')
  const shelf=`<rect x="50" y="21" width="140" height="128" rx="10" fill="#b67241" stroke="#794826" stroke-width="3"/>
  ${seq(2,j=>`<g transform="translate(0 ${j*59})"><rect x="61" y="31" width="118" height="52" rx="4" fill="#805035"/>${seq(3,i=>`<g transform="translate(${64+i*37} 32) scale(.8)">${food([3,5,1,1,2,2][j*3+i])}</g>`)}<rect x="48" y="77" width="144" height="11" rx="4" fill="#edb774" stroke="#95582e" stroke-width="2"/></g>`)}
  <rect x="44" y="16" width="152" height="13" rx="6" fill="#f3bf80" stroke="#8e512c" stroke-width="2.5"/>`
  const paper=`<g transform="rotate(-9 115 80)">
  <rect x="54" y="24" width="124" height="124" rx="12" fill="#83a6bf" stroke="#475971" stroke-width="3"/>
  <rect x="54" y="18" width="124" height="124" rx="12" fill="#fffdf3" stroke="#475971" stroke-width="3"/>
  <path d="M95 18v124M137 18v124M54 59h124M54 101h124" stroke="#819cb1" stroke-width="2"/>
  ${seq(9,i=>`<text x="${75+i%3*41}" y="${49+Math.floor(i/3)*41}" text-anchor="middle" fill="${i%2?'#498ccc':'#374c62'}" font-family="Georgia,serif" font-size="31" font-weight="bold">${'5281 7463'[i]}</text>`)}
  </g><g transform="translate(191 34) rotate(34)" stroke="#88522f" stroke-width="2.5" stroke-linejoin="round">
  <rect width="20" height="106" rx="6" fill="#f59a90"/><path fill="#ffc34c" d="M0 20H20V98L10 120 0 98Z"/><path d="M6 21V97" stroke="#ffe59a" stroke-width="6"/><path fill="#ffe1ab" d="M0 98H20L10 120Z"/><path d="M7 113h6l-3 7Z" fill="#574132"/><rect y="13" width="20" height="8" fill="#d1dfd8"/></g>`
  const stack=`<g transform="translate(50 19) rotate(-6 70 60)">${[
    [0,0,66,34,2],[70,0,34,72,0],[108,0,34,72,3],[0,38,66,34,4],[0,76,34,44,3],[38,76,104,44,1]
  ].map(([x,y,w,h,i])=>`<g transform="translate(${x} ${y})"><rect y="5" width="${w}" height="${h}" rx="7" fill="#845947"/><rect width="${w}" height="${h}" rx="7" fill="${palette[i]}" stroke="#714935" stroke-width="2.2"/><path d="M6 6h${w-12}" stroke="white" opacity=".4" stroke-width="3" stroke-linecap="round"/>${mark(i,w/2,h/2,1.55)}</g>`).join('')}</g>`
  const vans=`<g transform="translate(103 18) rotate(8 50 30) scale(1.13)">${van(2)}</g><g transform="translate(23 53) rotate(-6 50 30) scale(1.32)">${van(3)}</g>`
  const pictures=[paper,stack,vans,shelf].map((p,i)=>svg(`<ellipse cx="120" cy="145" rx="84" ry="9" fill="#5a4839" opacity=".13"/>${p}${flower(i===2?184:43,132,.92)}${flower(i===2?202:193,123,.62,'#fff8dd')}`))
  const meadow=svg(`<path fill="#e1ebc9" d="M0 15Q240 40 460 190T1000 125Q1200 40 1440 15V300H0Z"/>
    <path fill="#c6dba8" d="M0 80Q180 40 550 250Q920 105 1090 152Q1220 160 1440 64V300H0Z"/>
    <path fill="#aecb98" d="M0 120Q280 155 510 278Q870 310 1440 124V300H0Z"/>
    ${seq(2,j=>`<g transform="translate(${j*1440} 0) scale(${j?-1:1} 1)">${seq(14,i=>{
      const x=6+i*31,y=160+(i*53+j*23)%74+i*6
      return sprig(x,y+40,i*71%80-40,1.3)+flower(x,y,1+(i%3)*.35,['#fff9de','#f6ac91','#fff9de','#ffd574'][(i+j)%4])
    })}</g>`)}`,'0 0 1440 300').replace('<svg ','<svg preserveAspectRatio="none" ')
  return {icon,mascot,badge,pictures,meadow,mark,palette,kitten,item,bus,svg}
})()
