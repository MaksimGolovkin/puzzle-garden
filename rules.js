const Garden = {};
if(typeof module !== "undefined") module.exports = Garden;
{
  const range = n => Array.from({length:n}, (_,i)=>i)
  const copy = b => JSON.parse(JSON.stringify(b))
  function random(seed){
    return n => Math.floor(((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)*n)
  }
  function shuffle(a,r){
    for(let i=a.length-1;i>0;i--){
      const j=r(i+1)
      ;[a[i],a[j]]=[a[j],a[i]]
    }
    return a
  }
  const row=i=>Math.floor(i/9), col=i=>i%9, box=i=>3*Math.floor(i/27)+Math.floor(i%9/3)
  const peer=(i,j)=>row(i)===row(j)||col(i)===col(j)||box(i)===box(j)
  // Stop searching as soon as the puzzle is ambiguous.
  function unique(a){
    const used=Array(27).fill(0)
    function toggle(i,d){
      for(const k of [row(i),9+col(i),18+box(i)])used[k]^=1<<d
    }
    a.forEach((d,i)=>{if(d)toggle(i,d)})
    let solutions=0
    function search(){
      let index=-1, options, best=10
      for(let i=0;i<81;i++)if(!a[i]){
        const mask=1022 & ~(used[row(i)]|used[9+col(i)]|used[18+box(i)])
        if(!mask)return
        let count=0
        for(let x=mask;x;x&=x-1)count++
        if(count<best){best=count;options=mask;index=i;if(best===1)break}
      }
      if(index<0){solutions++;return}
      for(let d=1;d<=9 && solutions<2;d++)if(options & 1<<d){
        a[index]=d;toggle(index,d);search();toggle(index,d);a[index]=0
      }
    }
    search()
    return solutions===1
  }
  const sudoku={
    start(n,r,difficulty){
      const order=()=>shuffle(range(3),r).flatMap(k=>shuffle(range(3),r).map(j=>3*k+j))
      const rows=order(), cols=order(), nums=shuffle(range(9),r)
      const answer=range(81).map(i=>1+nums[(3*rows[row(i)]+Math.floor(rows[row(i)]/3)+cols[col(i)])%9])
      const cells=answer.slice()
      let empty=[35,44,52][difficulty]
      for(const i of shuffle(range(81),r)){
        cells[i]=0
        if(!unique(cells))cells[i]=answer[i]
        else if(!--empty)break
      }
      return {answer,cells,fixed:cells.map(Boolean),notes:Array(81).fill(0)}
    },
    move(b,[i,d,pencil]){
      if(b.fixed[i]||i<0||i>80||!(d>=0&&d<=9))return
      if(pencil&&d){
        if(b.cells[i])return
        b.notes[i]^=1<<d
      }else{
        if(b.cells[i]===d&&!b.notes[i])return
        b.notes[i]=0;b.cells[i]=d
        if(d===b.answer[i])b.notes.forEach((_,j)=>{if(peer(i,j))b.notes[j]&=~(1<<d)})
      }
      return b
    },
    hint(b,selected){
      let i=selected
      if(b.cells[i]===b.answer[i]){
        i=b.cells.findIndex((v,j)=>v&&v!==b.answer[j])
        if(i<0)i=b.cells.indexOf(0)
      }
      return i>=0?[i,b.answer[i]]:null
    },
    won:b=>b.cells.every((v,i)=>v===b.answer[i])
  }
  const games={sudoku}
  Object.assign(Garden,{
    start:(id,n,d=0)=>games[id].start(n,random(Math.imul(n,2654435761)+d),d),
    move:(id,b,a)=>games[id].move(copy(b),a),
    won:(id,b)=>games[id].won(b),
    hint:(id,b,i)=>games[id].hint(b,i),peer
  })
  Garden.register=(id,g)=>games[id]=g
  Garden.util={range,shuffle,copy}
}
{
  const {range,shuffle,copy}=Garden.util
  const dirs=[[0,-1],[1,0],[0,1],[-1,0]]
  function clear(b,i,p){
    return p.x>=0&&p.y>=0&&p.x+p.w<=6&&p.y+p.h<=6&&
      !b.pieces.some((q,j)=>q&&j!==i&&p.x<q.x+q.w&&p.x+p.w>q.x&&p.y<q.y+q.h&&p.y+p.h>q.y)
  }
  function paths(b,i){
    const p=b.pieces[i], queue=[{...p,path:[]}], seen=new Set([p.x+6*p.y])
    for(const pos of queue)for(const [dx,dy] of dirs){
      const x=pos.x+dx,y=pos.y+dy
      if(seen.has(x+6*y)||!clear(b,i,{...p,x,y}))continue
      seen.add(x+6*y)
      queue.push({...p,x,y,path:pos.path.concat([[i,dx,dy]])})
    }
    return queue
  }
  const aligned=p=>p.x===p.gx&&p.y===p.gy
  const blocks={
    start(n,r){
      const size=Math.min(8,4+Math.floor(n/3))
      for(;;){
        const b={pieces:[]}, sides=shuffle(range(4),r)
        const slots=shuffle(range(4),r).map(s=>s*2+r(2))
        slots.push(...shuffle(slots.map(k=>k^1),r))
        for(let i=0;i<size;i++){
          const side=sides[slots[i]>>1], vert=side%2===0
          const length=n>5&&r(4)===0?3:2, depth=n>2&&r(4)===0?2:1
          const w=vert?length:depth,h=vert?depth:length
          const offset=(slots[i]%2)*3+r(4-length)
          const gx=vert?offset:side===1?6-w:0, gy=vert?side===0?0:6-h:offset
          const p={gx,gy,x:gx,y:gy,w,h,side}
          if(!clear(b,i,p))break
          b.pieces.push(p)
          const spots=paths(b,i).filter(q=>q.path.length>=(i<4?3:1))
          if(!spots.length){b.pieces.pop();break}
          const {x,y}=spots[r(spots.length)]
          Object.assign(p,{x,y})
        }
        if(b.pieces.length===size)return b
      }
    },
    move(b,[i,dx,dy]){
      const p=b.pieces[i]
      if(!p||!!dx===!!dy)return
      const count=Math.abs(dx||dy)
      for(let j=1;j<=count;j++){
        const sx=Math.sign(dx),sy=Math.sign(dy)
        if(aligned(p)&&sx===dirs[p.side][0]&&sy===dirs[p.side][1]){
          if(j!==count)return
          b.pieces[i]=null
          return b
        }
        p.x+=sx;p.y+=sy
        if(!clear(b,i,p))return
      }
      return b
    },
    hint(b){
      let best
      b.pieces.forEach((p,i)=>{
        if(!p)return
        const end=paths(b,i).find(aligned)
        if(end&&(!best||best.length>end.path.length+1))best=end.path.concat([[i,...dirs[p.side]]])
      })
      if(!best)return
      const [i,dx,dy]=best[0]
      let steps=1
      while(best[steps]&&best[steps][1]===dx&&best[steps][2]===dy)steps++
      return [i,dx*steps,dy*steps]
    },
    won:b=>b.pieces.every(p=>!p)
  }
  Garden.register('blocks',blocks)
  Garden.dirs=dirs
}
{
  const {range,shuffle,copy}=Garden.util
  const bus={
    start(n,r){
      const cols=n<3?3:4, rows=Math.min(5,2+Math.floor(n/3))
      const colors=Math.min(6,3+Math.floor(n/3))
      const lanes=range(cols).map(()=>[]), line=[], seats=[]
      const order=shuffle(range(cols*rows).map(i=>i%colors),r)
      shuffle(range(order.length),r).forEach((v,i)=>lanes[v%cols].push(order[i]))
      // Simulate boarding with at most three buses at the stop.
      for(const color of order){
        seats.push({color,left:3})
        while(seats.length>=(n<3?2:3)){
          const i=r(seats.length)
          line.push(seats[i].color)
          if(!--seats[i].left)seats.splice(i,1)
        }
      }
      line.push(...shuffle(seats.flatMap(s=>Array(s.left).fill(s.color)),r))
      return {lanes,line,park:[],total:line.length}
    },
    move(b,[i]){
      if(!b.lanes[i]?.length||b.park.length===3)return
      b.park.push({color:b.lanes[i].shift(),left:3})
      while(b.line.length){
        const j=b.park.findIndex(v=>v.color===b.line[0])
        if(j<0)break
        b.line.shift()
        if(!--b.park[j].left)b.park.splice(j,1)
      }
      return b
    },
    hint(b){
      const failed=new Set()
      function find(s){
        const key=s.lanes.map(l=>l.length).join(',')+'/'+s.line.length
        if(failed.has(key))return
        failed.add(key)
        const order=range(s.lanes.length).filter(i=>s.lanes[i].length)
          .sort((i,j)=>s.line.indexOf(s.lanes[i][0])-s.line.indexOf(s.lanes[j][0]))
        for(const i of order){
          const next=bus.move(copy(s),[i])
          if(next&&(bus.won(next)||find(next)))return [i]
        }
      }
      return find(b)
    },
    won:b=>!b.line.length
  }
  Garden.register('bus',bus)
}
{
  const {range,shuffle}=Garden.util
  const group=i=>Math.floor(i/3)
  const shelves={
    start(n,r){
      const size=n<3?6:8, count=size-(n<5?2:1)
      const goods=shuffle(range(9).map(i=>i+1),r).slice(0,count)
      const stock=goods.flatMap(v=>[v,v,v])
      const back=range(size).map(()=>[])
      if(n>=3){
        const hidden=shuffle(goods.slice(),r).slice(0,Math.min(count,n-1))
        hidden.forEach((v,i)=>{
          back[i%3].push(v)
          stock.splice(stock.indexOf(v),1)
        })
      }
      while(stock.length<size*3)stock.push(0)
      do shuffle(stock,r)
      while(back.some((a,k)=>{
        const [x,y,z]=stock.slice(k*3,k*3+3)
        return x===y&&y===z&&(x||a.length)
      }))
      return {slots:stock,back,total:count}
    },
    move(b,[from,to]){
      const a=b.slots
      if(!a[from]||a[to]!==0)return
      a[to]=a[from];a[from]=0
      for(const k of new Set([group(from),group(to)])){
        const i=k*3
        if(a[i]===a[i+1]&&a[i]===a[i+2]){
          a.fill(0,i,i+3)
          b.back[k].forEach((v,j)=>a[i+j]=v)
          b.back[k]=[]
        }
      }
      return b
    },
    hint({slots:a,back}){
      // Finish the nearest accessible triple, otherwise open a second row.
      let best,score=-Infinity
      for(let i=0;i<a.length;i+=3){
        const shelf=a.slice(i,i+3)
        for(const v of new Set(shelf)){
          if(!v||a.filter(x=>x===v).length!==3)continue
          const rank=10*shelf.filter(x=>x===v).length+shelf.filter(x=>!x).length
          if(rank<=score)continue
          score=rank
          const j=shelf.findIndex(x=>x&&x!==v)
          best=j<0?[a.findIndex((x,k)=>x===v&&group(k)!==i/3),i+shelf.indexOf(0)]:
            [i+j,a.findIndex((x,k)=>!x&&group(k)!==i/3)]
        }
      }
      if(best)return best
      const k=back.findIndex(a=>a.length)
      if(k>=0)return [a.findIndex((x,j)=>x&&group(j)===k),a.findIndex((x,j)=>!x&&group(j)!==k)]
    },
    won:b=>!b.slots.some(Boolean)
  }
  Garden.register('shelves',shelves)
}
