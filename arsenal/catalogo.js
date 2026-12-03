/* Carregamento comum nas páginas que utilizam o catálogo. */
(()=>{if(typeof document==='undefined'||!document.currentScript||[...document.scripts].some(s=>/\/acessibilidade\.js(?:[?#]|$)/.test(s.src)))return;const script=document.createElement('script');script.src=new URL('acessibilidade.js',document.currentScript.src).href;script.defer=true;document.head.appendChild(script);})();
/* Arsenal v0.7.5 — filtros locais, sem armazenamento */
(()=>{'use strict';
const norm=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const collator=new Intl.Collator('pt-BR',{numeric:true,sensitivity:'base'});
function match(row,q,filters){return norm(q).split(/\s+/).filter(Boolean).every(w=>row.search.includes(w))&&filters.every(([i,v])=>!v||row.values[i]===v);}
function sorted(rows,col,dir){return col<0?rows.slice():rows.slice().sort((a,b)=>dir*collator.compare(a.values[col]||'',b.values[col]||'')||a.index-b.index);}
function paginate(rows,page,size){const total=Math.max(1,Math.ceil(rows.length/size)),p=Math.max(0,Math.min(page,total-1));return {total,page:p,visible:rows.slice(p*size,(p+1)*size)};}
if(typeof document==='undefined')return;
const node=(tag,parent,text,attrs={})=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;Object.entries(attrs).forEach(([k,v])=>e.setAttribute(k,String(v)));if(parent)parent.appendChild(e);return e;};
document.querySelectorAll('table[data-catalog]').forEach(table=>{
const shell=table.closest('.table-shell'),tbody=table.tBodies[0],ths=[...table.tHead.rows[0].cells],rows=[...tbody.rows].map((el,index)=>({el,index,values:[...el.cells].map(c=>(c.dataset.sort||c.textContent).trim()),search:norm((el.dataset.search||'')+' '+el.textContent)}));
const controls=node('div',null,null,{class:'catalog-controls',role:'group','aria-label':'Pesquisa e filtros'});shell.before(controls);
const search=node('input',node('label',controls,'Pesquisar'),null,{type:'search',placeholder:'Nome, código ou tema…',autocomplete:'off'});
const columns=(table.dataset.filters||'').split(',').filter(Boolean).map(Number).filter(i=>Number.isInteger(i)&&i>=0&&i<ths.length);
const selects=columns.map(i=>{const select=node('select',node('label',controls,ths[i].textContent),null);node('option',select,'Todos',{value:''});[...new Set(rows.map(r=>r.values[i]))].filter(Boolean).sort(collator.compare).forEach(v=>node('option',select,v,{value:v}));return [i,select];});
const reset=node('button',controls,'Limpar filtros',{type:'button'});
const footer=node('div',null,null,{class:'catalog-pagination'});shell.after(footer);const count=node('span',footer,'',{class:'catalog-count',role:'status','aria-live':'polite'});const size=node('select',node('label',footer,'Por página'),null);[20,50,100].forEach(v=>node('option',size,String(v),{value:v}));const prev=node('button',footer,'Anterior',{type:'button'}),pageLabel=node('span',footer,''),next=node('button',footer,'Próxima',{type:'button'});
let page=0,col=-1,dir=1;
function refresh(){const result=sorted(rows.filter(r=>match(r,search.value,selects.map(([i,s])=>[i,s.value]))),col,dir),p=paginate(result,page,Number(size.value));page=p.page;const visible=new Set(p.visible),found=new Set(result);const frag=document.createDocumentFragment();result.forEach(r=>frag.appendChild(r.el));rows.filter(r=>!found.has(r)).forEach(r=>frag.appendChild(r.el));tbody.appendChild(frag);rows.forEach(r=>r.el.hidden=!visible.has(r));count.textContent=result.length+' de '+rows.length+' registros'+(result.length?' · '+(page*Number(size.value)+1)+'–'+Math.min(result.length,(page+1)*Number(size.value)):' · Nenhum resultado');pageLabel.textContent=(page+1)+' / '+p.total;prev.disabled=page===0;next.disabled=page===p.total-1;}
ths.forEach((th,i)=>{const label=th.textContent.trim();if(label==='Acesso')return;th.textContent='';th.setAttribute('aria-sort','none');const b=node('button',th,label+' ↕',{type:'button','aria-label':'Ordenar por '+label});b.addEventListener('click',()=>{dir=col===i?-dir:1;col=i;page=0;ths.forEach(h=>{if(h.hasAttribute('aria-sort'))h.setAttribute('aria-sort','none');});th.setAttribute('aria-sort',dir===1?'ascending':'descending');refresh();});});
search.addEventListener('input',()=>{page=0;refresh();});selects.forEach(([,s])=>s.addEventListener('change',()=>{page=0;refresh();}));size.addEventListener('change',()=>{page=0;refresh();});prev.addEventListener('click',()=>{page--;refresh();});next.addEventListener('click',()=>{page++;refresh();});reset.addEventListener('click',()=>{search.value='';selects.forEach(([,s])=>s.value='');page=0;refresh();});refresh();
});
})();