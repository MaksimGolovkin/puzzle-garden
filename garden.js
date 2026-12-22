'use strict'
const $=q=>document.querySelector(q)
const app=$('#app'), modal=$('dialog')
const {icon,svg,mark,palette}=Art
const ids=['sudoku','blocks','bus','shelves']
const names=['Судоку','Блоки','Автобусы','Полочки']
const products=['Место','Джем','Сок','Чай','Слива','Молоко','Печенье','Черника','Какао','Зефир']
const colors=['Красный','Синий','Жёлтый','Зелёный','Лиловый','Розовый','Бирюзовый','Оранжевый']
const instructions=[
 'Выберите клетку и нажмите цифру',
 'Сдвиньте блок к выходу с таким же значком',
 'Отправьте за котятами первый автобус из ряда',
 'Соберите три одинаковых товара на полке'
]
const rules=[
 'Цифры от 1 до 9 должны встретиться ровно по одному разу в каждой строке, столбце и квадрате 3 × 3. Ошибки подсвечены красным. Карандаш оставляет заметки. Подсказка впишет цифру в выбранную клетку.',
 'Ведите блок пальцем по прямой или выберите его и нажимайте стрелки. Чтобы убрать блок, выведите его за край через свой выход. Значки на блоке и на выходе совпадают. Если проход закрыт, подвиньте соседей.',
 'Котята садятся строго по очереди, начиная с верхнего левого. Подбирайте автобусы по цвету и значку. На остановке три места. Каждый автобус уедет, когда в него сядут три котёнка. Если места закончились, отмените ход.',
 'Нажмите на товар, затем на свободное место или перетащите товар пальцем. Три одинаковых товара исчезнут. Если виден задний ряд, освободите всю полку, чтобы добраться до него.'
]
const key='garden:v1'
let data={},saved=true
try{data=JSON.parse(localStorage.getItem(key))||{}}catch{saved=false}
let id,game,b,selected=-1,pencil=false,drag,timer,audio
$('#sky').innerHTML=Art.meadow
const idx=()=>ids.indexOf(id)
const btn=(a,html,attr='')=>`<button data-action="${a}" ${attr}>${html}</button>`
const round=(a,label,pic=a)=>btn(a,icon(pic),`class="round" title="${label}" aria-label="${label}"`)
const sound=()=>round('sound',data.mute?'Включить звук':'Выключить звук',data.mute?'mute':'sound')
function notice(msg){
  clearTimeout(timer)
  $('#notice').textContent=msg
  timer=setTimeout(()=>$('#notice').textContent='',2800)
}
function save(){
  try{localStorage.setItem(key,JSON.stringify(data))}
  catch{saved=false;notice('Браузер не сохранил ход. Проверьте свободное место')}
}
function chime(win=false){
  if(data.mute)return
  try{
    audio??=new (window.AudioContext||window.webkitAudioContext)()
    if(audio.state==='suspended')audio.resume()
    for(const [j,hz] of (win?[523,659,784,1047]:[523]).entries()){
      const o=audio.createOscillator(),v=audio.createGain(),t=audio.currentTime+j*.12
      o.frequency.value=hz;v.gain.setValueAtTime(.055,t);v.gain.exponentialRampToValueAtTime(.0001,t+.25)
      o.connect(v).connect(audio.destination);o.start(t);o.stop(t+.26)
    }
  }catch{}
}
function dialog(title,body,actions=''){
  modal.innerHTML=round('close','Закрыть')+'<h2 id="heading">'+title+'</h2>'+body+(actions||btn('close','Понятно','class="primary"'))
  modal.showModal()
}
function home(){
  const wins=ids.reduce((sum,k)=>sum+(data[k]?.level||1)-1,0)
  app.innerHTML=`<header><div class="wins">${icon('cup')}Пройдено уровней · ${wins}</div>${sound()}${round('help','Об играх')}</header>
   <div class="welcome"><div class="mascot">${Art.mascot}</div><h1>Сад головоломок</h1></div>
   <section class="cards">${ids.map((k,i)=>btn(k,`<div class="art">${Art.pictures[i]}</div>
    <div class="caption"><div><h2>${names[i]}</h2><span>${data[k]?.history?.length?'Продолжить · ': 'Уровень '}${data[k]?.level||1}</span></div><i>${icon('play')}</i></div>`,`class="card ${k}"`)).join('')}</section>
   <footer>${icon('heart')}Для тебя, с любовью</footer>`
}
function route(){
  modal.close()
  id=location.hash.slice(1)
  if(!ids.includes(id))id=''
  selected=-1;pencil=false;drag=null
  document.body.className=id?'playing':''
  document.title=id?names[idx()]+' · Сад головоломок':'Сад головоломок'
  if(!id)return home()
  game=data[id]??={level:1,history:[],difficulty:0}
  b=game.board??=Garden.start(id,game.level,game.difficulty)
  render()
}
function sudoku(){
  const value=b.cells[selected]
  const grid=b.cells.map((v,i)=>{
    const state=[b.fixed[i]?'fixed':'',i===selected?'selected':value&&v===value?'same':selected>=0&&Garden.peer(i,selected)?'peer':'',v&&v!==b.answer[i]?'wrong':''].join(' ')
    const notes=Array.from({length:9},(_,j)=>'<span>'+((b.notes[i]&(2<<j))?j+1:'')+'</span>').join('')
    return btn('cell',v||(!b.notes[i]?'':'<small>'+notes+'</small>'),`class="${state}" data-i="${i}" aria-label="Строка ${1+Math.floor(i/9)}, столбец ${i%9+1}, ${v||'пусто'}"`)
  }).join('')
  return `<div class="modes">${['Легко','Средне','Сложно'].map((v,i)=>btn('mode',v,`data-i="${i}" aria-pressed="${game.difficulty===i}"`)).join('')}</div>
  <div class="board sudokuGrid">${grid}</div><div class="numbers">${Array.from({length:9},(_,i)=>btn('digit',i+1,'data-i="'+(i+1)+'"')).join('')}</div>`
}
function blocks(){
  const cells=b.pieces.map((p,i)=>{
    if(!p)return ''
    const {x,y,gx,gy,w,h,side}=p
    const style=(x,y,w,h)=>`style="--color:${palette[i]};left:${(x+1)*12.5}%;top:${(y+1)*12.5}%;width:${w*12.5}%;height:${h*12.5}%"`
    const gate=[ [gx,-1,w,1],[6,gy,1,h],[gx,6,w,1],[-1,gy,1,h] ][side]
    const symbol=svg(mark(i,0,0),'-10 -10 20 20')
    return btn('gate',symbol,`class="gate side${side}" ${style(...gate)} data-i="${i}" aria-label="${colors[i]} выход"`)+
      btn('piece',symbol,`class="piece ${selected===i?'picked':''}" ${style(x,y,w,h)} data-i="${i}" aria-label="${colors[i]} блок"`)
  }).join('')
  return `<div class="board arena"><div class="floor"></div>${cells}</div><div class="arrows">${[3,0,2,1].map(i=>btn('arrow',icon('back'),`style="--rot:${(i+1)*90}deg" data-i="${i}" aria-label="${['Вверх','Вправо','Вниз','Влево'][i]}"`)).join('')}</div>`
}
function buses(){
  const parking=Array.from({length:3},(_,i)=>{
    const bus=b.park[i]
    return '<div>'+(bus?Art.bus(bus.color)+'<small>'+(3-bus.left)+' / 3</small>':'')+'</div>'
  }).join('')
  const lanes=b.lanes.map((lane,i)=>`<div>${lane.map((v,j)=>btn('drive',Art.bus(v),`data-i="${i}" aria-label="${colors[v]} автобус, ряд ${i+1}" ${j?'disabled':''}`)).join('')}</div>`).join('')
  return `<div class="board depot"><div class="rowLabel">Очередь <span>Осталось котят · ${b.line.length}</span></div>
  <div class="line">${b.line.slice(0,16).map(Art.kitten).join('')}</div>
  <div class="rowLabel">Остановка <span>${b.park.length===3?'Нет мест. Отмените ход':'Мест свободно · '+(3-b.park.length)}</span></div>
  <div class="parking">${parking}</div><div class="lanes">${lanes}</div></div>`
}
function shelves(){
  return '<div class="board cupboard">'+b.back.map((stock,k)=>`<div class="shelf"><div class="stock">${stock.map(Art.item).join('')}</div>
    ${b.slots.slice(k*3,k*3+3).map((v,j)=>btn('slot',v?Art.item(v):'<i></i>',`data-i="${k*3+j}" aria-label="${v?products[v]:'Свободно'}, полка ${k+1}" class="${selected===k*3+j?'picked':''}"`)).join('')}</div>`).join('')+'</div>'
}
function render(){
  const active=document.activeElement, focus=active?.dataset.action, pos=active?.dataset.i
  const tool=(a,title,attr='')=>btn(a,icon(a)+title,attr)
  app.innerHTML=`<header>${round('home','К играм','back')}<div class="title"><h1>${names[idx()]}</h1><span>Уровень ${game.level}</span></div>${sound()}${round('help','Как играть')}</header>
  <section class="game ${id}"><p class="tip">${instructions[idx()]}</p>
  ${[sudoku,blocks,buses,shelves][idx()]()}
  <div class="tools">${tool('undo','Назад',game.history.length?'':'disabled')}${id==='sudoku'?tool('erase','Стереть')+tool('notes','Заметки','aria-pressed="'+pencil+'"'):''}${tool('hint','Подсказка')}${tool('reset','Заново')}</div></section>`
  if(focus)app.querySelector(`[data-action="${focus}"]`+(pos?'[data-i="'+pos+'"]':''))?.focus({preventScroll:true})
}
function feedback(prev,action){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
  const [i,j]=action
  function flash(el){
    el?.animate?.([{boxShadow:'inset 0 0 0 3px #efa738',backgroundColor:'#ffe5a7'},{}],{duration:760})
  }
  if(id==='sudoku')flash($('.sudokuGrid').children[i])
  if(id==='shelves'){
    const shelf=document.querySelectorAll('.shelf')[Math.floor(j/3)]
    if(b.slots[j]!==prev.slots[i])flash(shelf)
    else flash(shelf.querySelector('[data-i="'+j+'"]'))
  }
  if(id==='bus'){
    if(b.line.length<prev.line.length)flash($('.line').firstChild)
    else flash($('.parking').children[b.park.length-1])
  }
  if(id==='blocks'){
    const el=$('.piece[data-i="'+i+'"]')
    if(!el)return flash($('.floor'))
    const unit=$('.arena').clientWidth/8
    if(!drag)el.animate?.([{transform:'translate('+(-j*unit)+'px,'+(-action[2]*unit)+'px)'},{transform:'none'}],{duration:170,easing:'ease-out'})
  }
}
function move(action){
  const next=Garden.move(id,b,action)
  if(!next)return false
  game.history.push(b)
  if(game.history.length>100)game.history.shift()
  b=game.board=next
  if(id!=='sudoku'&&(id!=='blocks'||!b.pieces[selected]))selected=-1
  const won=Garden.won(id,b)
  chime(won)
  if(won){
    const level=game.level++
    game.board=null;game.history=[];save()
    route()
    dialog('Уровень '+level+' пройден',Art.mascot,btn('next','Следующий уровень','class="primary"')+btn('home','К играм'))
  }else{
    save();render();feedback(game.history[game.history.length-1],action)
    if(id==='bus'&&b.park.length===3)notice('Остановка заполнена. Отмените последний ход')
  }
  return true
}
function restart(d=game.difficulty){
  game.difficulty=d;game.board=null;game.history=[];route();save()
}
function goHome(){
  modal.close()
  history.replaceState(null,'',location.pathname+location.search)
  route()
}
function act(a,i){
  if(ids.includes(a)){location.hash=a;return}
  switch(a){
    case 'home':return goHome()
    case 'close':case 'next':return modal.close()
    case 'sound':data.mute=!data.mute;save();chime();return id?render():home()
    case 'help':return id?dialog(names[idx()],'<p>'+rules[idx()]+'</p><p>Подсказка сделает один ход. Пользоваться ей можно сколько угодно.</p>'):
      dialog('Сад головоломок','<p>Играйте без рекламы и таймера. Прогресс хранится в этом браузере. Очистка данных сайта удалит сохранения.</p><p>Чтобы открывать игры с главного экрана iPhone, в Safari нажмите «Поделиться», затем «На экран Домой». На Android выберите «Установить приложение» в меню браузера.</p>')
    case 'reset':case 'mode':
      if(a==='mode'&&game.difficulty===i)return
      if(!game.history.length)return restart(a==='mode'?i:game.difficulty)
      return dialog(a==='mode'?'Сменить сложность?':'Начать заново?','<p>Ходы на этом уровне будут потеряны.</p>',btn('confirm','Начать заново',`class="primary" data-i="${a==='mode'?i:game.difficulty}"`)+btn('close','Продолжить игру'))
    case 'confirm':return restart(i)
    case 'undo':
      if(!game.history.length)return
      b=game.board=game.history.pop();selected=-1;save();break
    case 'hint':{
      const action=Garden.hint(id,b,selected)
      if(!action)return notice('Путь закрыт. Отмените ход или начните заново')
      selected=-1;return move(action)
    }
    case 'notes':pencil=!pencil;break
    case 'cell':selected=i;break
    case 'digit':case 'erase':
      if(selected<0||b.fixed[selected])return notice('Выберите свободную клетку')
      return move([selected,a==='digit'?i:0,pencil])
    case 'piece':selected=i;break
    case 'arrow':
      if(selected<0)return notice('Выберите блок')
      if(!move([selected,...Garden.dirs[i]]))notice('Здесь блок не пройдёт')
      return
    case 'gate':
      if(selected!==i){selected=i;break}
      if(!move([i,...Garden.dirs[b.pieces[i].side]]))notice('Подведите блок к выходу')
      return
    case 'slot':
      if(b.slots[i])selected=selected===i?-1:i
      else if(selected>=0)return move([selected,i])
      else return notice('Сначала выберите товар')
      break
    case 'drive':return move([i])
    default:return
  }
  render()
}
document.addEventListener('click',e=>{
  const el=e.target.closest('button')
  if(el)act(el.dataset.action,Number(el.dataset.i))
})
app.addEventListener('pointerdown',e=>{
  const el=e.target.closest('[data-action="piece"],[data-action="slot"]')
  if(!e.isPrimary||!el||e.button!==0)return
  const i=+el.dataset.i
  if(id==='shelves'&&!b.slots[i])return
  drag={el,i,x:e.clientX,y:e.clientY}
  el.setPointerCapture(e.pointerId)
})
function slide(e){
  const {x,y,i}=drag, dx=e.clientX-x,dy=e.clientY-y,unit=$('.arena').clientWidth/8
  const horizontal=Math.abs(dx)>Math.abs(dy),dist=horizontal?dx:dy
  for(let k=Math.min(6,Math.round(Math.abs(dist)/unit));k>0;k--){
    const d=k*Math.sign(dist),action=[i,horizontal?d:0,horizontal?0:d]
    if(Garden.move(id,b,action))return action
  }
}
app.addEventListener('pointermove',e=>{
  if(!drag||!e.isPrimary)return
  const {el,x,y}=drag
  let dx=e.clientX-x,dy=e.clientY-y
  if(!drag.active&&Math.hypot(dx,dy)<7)return
  drag.active=true
  if(id==='blocks'){
    const a=slide(e),unit=$('.arena').clientWidth/8
    dx=a?a[1]*unit:0;dy=a?a[2]*unit:0
  }
  el.style.zIndex=5
  el.style.transform='translate('+dx+'px,'+dy+'px)'
})
app.addEventListener('pointerup',e=>{
  if(!drag||!e.isPrimary)return
  if(drag.active){
    const {i,el}=drag
    el.style.transform='';el.style.zIndex=''
    selected=i
    if(id==='blocks'){
      const a=slide(e)
      if(!a||!move(a))render()
    }else{
      const slot=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-action="slot"]')
      if(!slot||!move([i,+slot.dataset.i]))render()
    }
  }
  drag=null
})
app.addEventListener('pointercancel',()=>{if(drag){drag=null;render()}})
document.addEventListener('keydown',e=>{
  if(!id||modal.open||e.altKey||e.ctrlKey||e.metaKey)return
  if(e.key==='Escape')return goHome()
  const dir=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].indexOf(e.key)
  if(id==='sudoku'){
    if(/^[1-9]$/.test(e.key))act('digit',+e.key)
    if(['Backspace','Delete'].includes(e.key))act('erase')
    if(dir!==-1){
      e.preventDefault()
      const i=selected<0?0:selected+[-9,1,9,-1][dir]
      if(i>=0&&i<81){act('cell',i);$('.sudokuGrid').children[i].focus()}
    }
  }
  if(id==='blocks'&&dir>=0){e.preventDefault();act('arrow',dir)}
})
addEventListener('hashchange',route)
route()
if(!saved)notice('Браузер не разрешил сохранять игру')
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(()=>notice('Пока доступна только игра с интернетом'))
