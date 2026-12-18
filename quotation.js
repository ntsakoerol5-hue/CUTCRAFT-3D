/* CUTCRAFT 3D — editable ZAR quotation calculator */
(() => {
  const $ = id => document.getElementById(id);
  const money = n => new Intl.NumberFormat('en-ZA',{style:'currency',currency:'ZAR'}).format(n);
  const safe = s => String(s ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let lastQuote = null;

  function calculate() {
    if (typeof parts === 'undefined' || !parts.length || typeof dims !== 'function') throw new Error('Generate the cutting list before preparing a quotation.');
    const d=dims();
    const boardPrice=Number($('boardPrice').value), hardware=Number($('hardwareCost').value), labour=Number($('labourCost').value), delivery=Number($('deliveryCost').value), waste=Number($('wastePct').value), markup=Number($('markupPct').value);
    if ([boardPrice,hardware,labour,delivery,waste,markup].some(v=>!Number.isFinite(v)||v<0) || waste>=100) throw new Error('Check costs and percentages. Wastage must be below 100%.');
    const groups=new Map();
    parts.forEach(p=>{const key=String(p.t);if(!groups.has(key))groups.set(key,0);groups.set(key,groups.get(key)+p.l*p.w*p.q);});
    let sheetCount=0, breakdown='';
    for(const [thickness,area] of groups){
      const sheetArea=d.boardL*d.boardW;
      const sheets=Math.ceil((area/(1-waste/100))/sheetArea);
      sheetCount+=sheets;
      breakdown+='<tr><td>'+safe(thickness)+' mm board</td><td>'+sheets+'</td><td>'+money(sheets*boardPrice)+'</td></tr>';
    }
    const boardCost=sheetCount*boardPrice, direct=boardCost+hardware+labour+delivery, profit=direct*markup/100, beforeVat=direct+profit, vat=$('vatEnabled').checked?beforeVat*.15:0, total=beforeVat+vat;
    const now=new Date(), date=now.toLocaleDateString('en-ZA'), quoteNo='CC-'+now.getFullYear()+String(now.getMonth()+1).padStart(2,'0')+String(now.getDate()).padStart(2,'0')+'-'+String(now.getHours()).padStart(2,'0')+String(now.getMinutes()).padStart(2,'0');
    lastQuote={quoteNo,date,client:$('clientName').value.trim()||'Client name not supplied',contact:$('clientContact').value.trim(),project:$('project').value,material:d.material,boardL:d.boardL,boardW:d.boardW,sheetCount,boardPrice,boardCost,hardware,labour,delivery,direct,markup,profit,beforeVat,vat,total,vatEnabled:$('vatEnabled').checked,breakdown};
    $('quoteOutput').innerHTML='<div style="border:1px solid var(--line);border-radius:10px;padding:15px"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap"><div><b style="font:800 17px Manrope">CUTCRAFT 3D</b><div class="note">FURNITURE & CARPENTRY QUOTATION</div></div><div style="text-align:right;font-size:12px">Quote '+quoteNo+'<br>'+date+'</div></div><hr class="rule"><div style="font-size:13px;line-height:1.8"><b>Prepared for:</b> '+safe(lastQuote.client)+'<br><b>Contact:</b> '+safe(lastQuote.contact||'Not supplied')+'<br><b>Project:</b> '+safe(lastQuote.project)+'</div><table style="min-width:0;margin-top:12px"><thead><tr><th>Cost item</th><th>Qty / basis</th><th>Amount</th></tr></thead><tbody>'+breakdown+'<tr><td>Hardware & fittings</td><td>Allowance</td><td>'+money(hardware)+'</td></tr><tr><td>Labour</td><td>Workshop / installation</td><td>'+money(labour)+'</td></tr><tr><td>Delivery / other</td><td>Allowance</td><td>'+money(delivery)+'</td></tr><tr><td colspan="2"><b>Direct cost subtotal</b></td><td><b>'+money(direct)+'</b></td></tr><tr><td colspan="2">Profit markup ('+markup.toFixed(1)+'%)</td><td>'+money(profit)+'</td></tr><tr><td colspan="2">Subtotal before VAT</td><td>'+money(beforeVat)+'</td></tr><tr><td colspan="2">VAT '+(lastQuote.vatEnabled?'(15%)':'(not applied)')+'</td><td>'+money(vat)+'</td></tr></tbody><tfoot><tr><td colspan="2" style="font-size:16px"><b>TOTAL QUOTATION</b></td><td style="font-size:18px"><b>'+money(total)+'</b></td></tr></tfoot></table><p class="note">Board estimate: '+sheetCount+' sheet(s), '+d.boardL+' × '+d.boardW+' mm, '+waste+'% wastage allowance. This estimate is based on cutting-list area, not confirmed nesting yield.</p></div>';
    return lastQuote;
  }

  $('makeQuote').addEventListener('click',()=>{try{calculate();}catch(e){$('quoteOutput').innerHTML='<p style="color:#a33">'+safe(e.message)+'</p>';}});
  ['boardPrice','hardwareCost','labourCost','deliveryCost','wastePct','markupPct','vatEnabled','clientName','clientContact'].forEach(id=>$(id).addEventListener('change',()=>{if(lastQuote){try{calculate();}catch(e){}}}));
  $('printQuote').addEventListener('click',()=>{
    try{
      const q=calculate();
      const w=window.open('','_blank');
      if(!w){alert('Allow pop-ups to print the quotation.');return;}
      const body=$('quoteOutput').innerHTML;
      w.document.write('<!doctype html><html><head><meta charset="utf-8"><title>Quotation '+safe(q.quoteNo)+'</title><style>body{font:14px Arial,sans-serif;color:#17231f;max-width:850px;margin:35px auto;padding:0 20px}table{width:100%;border-collapse:collapse;margin-top:18px}th,td{text-align:left;padding:10px;border-bottom:1px solid #ddd;font-size:12px}th{background:#f2f4ef;text-transform:uppercase;font-size:10px}.note{color:#66736b;font-size:11px;line-height:1.5}hr{border:0;border-top:1px solid #ddd;margin:16px 0}@media print{body{margin:12mm auto}}</style></head><body>'+body+'<p class="note">Please verify all measurements, specifications, quantities, supplier prices, delivery and installation terms before acceptance.</p><p style="margin-top:35px">Client acceptance: ___________________________ &nbsp; Date: ______________</p></body></html>');
      w.document.close();w.focus();w.print();
    }catch(e){$('quoteOutput').innerHTML='<p style="color:#a33">'+safe(e.message)+'</p>';}
  });
})();