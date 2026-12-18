/* CUTCRAFT 3D — kerf-aware first-fit shelf optimiser */
(() => {
  const $ = id => document.getElementById(id);
  const colours = ['#d6a46f','#9bb7a1','#b8a6cf','#e2c17d','#8fb6c7','#d99c9c','#a9b8d0','#c0b48b'];
  const escapeText = value => String(value).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

  function packGroup(items, boardW, boardL, kerf) {
    const sheets = [];
    const expanded = [];
    items.forEach((part, index) => {
      for (let n = 0; n < part.q; n++) expanded.push({...part, instance:n + 1, colour:colours[index % colours.length]});
    });
    expanded.sort((a,b) => Math.max(b.l,b.w)-Math.max(a.l,a.w) || (b.l*b.w-a.l*a.w));

    for (const part of expanded) {
      const orientations = [{w:part.w,h:part.l,rotated:false},{w:part.l,h:part.w,rotated:true}];
      let placed = false;
      for (const sheet of sheets) {
        let best = null;
        for (const row of sheet.rows) {
          for (const o of orientations) {
            const rw = o.w + kerf, rh = o.h + kerf;
            if (rw <= boardW-row.x && rh <= row.height) {
              const score = (row.height-rh)*boardW + (boardW-row.x-rw);
              if (!best || score < best.score) best = {row,o,rw,rh,score};
            }
          }
        }
        if (best) {
          best.row.placements.push({x:best.row.x,y:best.row.y,w:best.o.w,h:best.o.h,rotated:best.o.rotated,part});
          best.row.x += best.rw;
          placed = true;
          break;
        }
        for (const o of orientations) {
          const rw=o.w+kerf, rh=o.h+kerf;
          const usedHeight=sheet.rows.reduce((m,r)=>Math.max(m,r.y+r.height),0);
          if (rw<=boardW && usedHeight+rh<=boardL) {
            const row={x:rw,y:usedHeight,height:rh,placements:[{x:0,y:usedHeight,w:o.w,h:o.h,rotated:o.rotated,part}]};
            sheet.rows.push(row);
            placed=true;
            break;
          }
        }
        if (placed) break;
      }
      if (!placed) {
        const sheet={rows:[]};
        let chosen=orientations.find(o=>o.w+kerf<=boardW && o.h+kerf<=boardL);
        if (!chosen) throw new Error(part.name+' ('+part.l+' × '+part.w+' mm) is larger than the available board in either orientation.');
        sheet.rows.push({x:chosen.w+kerf,y:0,height:chosen.h+kerf,placements:[{x:0,y:0,w:chosen.w,h:chosen.h,rotated:chosen.rotated,part}]});
        sheets.push(sheet);
      }
    }
    return sheets;
  }

  function drawSheet(sheet, index, boardW, boardL, thickness) {
    const placements=sheet.rows.flatMap(r=>r.placements);
    const shapes=placements.map(p=>{
      const label=escapeText(p.part.name);
      const font=Math.max(22,Math.min(48,Math.min(p.w,p.h)/7));
      return '<g><rect x="'+p.x+'" y="'+p.y+'" width="'+p.w+'" height="'+p.h+'" fill="'+p.part.colour+'" fill-opacity=".82" stroke="#34443a" stroke-width="5"/><text x="'+(p.x+p.w/2)+'" y="'+(p.y+p.h/2-font*.15)+'" text-anchor="middle" dominant-baseline="middle" font-size="'+font+'" font-family="Arial" fill="#17231f">'+label+'</text><text x="'+(p.x+p.w/2)+'" y="'+(p.y+p.h/2+font*.95)+'" text-anchor="middle" font-size="'+Math.max(18,font*.7)+'" font-family="Arial" fill="#263a31">'+Math.round(p.w)+' × '+Math.round(p.h)+(p.rotated?' · rotated':'')+'</text></g>';
    }).join('');
    return '<div style="margin:16px 0;padding:14px;border:1px solid var(--line);border-radius:12px"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:10px"><b>Sheet '+(index+1)+' · '+thickness+' mm</b><span style="font-size:11px;color:var(--muted)">'+boardW+' × '+boardL+' mm · '+placements.length+' parts</span></div><svg viewBox="0 0 '+boardW+' '+boardL+'" role="img" aria-label="Cutting layout for sheet '+(index+1)+'" style="display:block;width:100%;height:auto;max-height:620px;background:#f4f5f1;border:1px solid #cbd3c9"><rect width="'+boardW+'" height="'+boardL+'" fill="#fff" stroke="#263a31" stroke-width="8"/>'+shapes+'</svg></div>';
  }

  function run() {
    if (typeof parts === 'undefined' || !parts.length || typeof dims !== 'function') throw new Error('Generate the cutting list first.');
    const d=dims();
    if (!(d.boardW>0 && d.boardL>0)) throw new Error('Enter valid board dimensions.');
    const groups=new Map();
    parts.forEach(p=>{
      const key=String(p.t);
      if(!groups.has(key)) groups.set(key,[]);
      groups.get(key).push(p);
    });
    let totalSheets=0,totalBoardArea=0,totalPartArea=0,html='';
    for(const [thickness,items] of groups) {
      const sheets=packGroup(items,d.boardW,d.boardL,Math.max(0,d.kerf||0));
      totalSheets+=sheets.length;
      totalBoardArea+=sheets.length*d.boardW*d.boardL;
      totalPartArea+=items.reduce((sum,p)=>sum+p.l*p.w*p.q,0);
      sheets.forEach((sheet,i)=>html+=drawSheet(sheet,i+1,d.boardW,d.boardL,thickness));
    }
    const waste=Math.max(0,totalBoardArea-totalPartArea);
    $('optSheets').textContent=totalSheets;
    $('optUsed').textContent=totalBoardArea?(100*totalPartArea/totalBoardArea).toFixed(1)+'%':'0%';
    $('optWaste').textContent=(waste/1e6).toFixed(2)+' m²';
    $('layoutResults').innerHTML=html;
  }
  $('optimise').addEventListener('click',()=>{
    try { run(); $('optimiser').scrollIntoView({behavior:'smooth',block:'start'}); }
    catch(e) { $('layoutResults').innerHTML='<p style="color:#a33;font-size:13px">'+escapeText(e.message)+'</p>'; }
  });
})();
