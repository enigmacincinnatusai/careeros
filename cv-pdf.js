// PDF writer ported from Job Magician (Classic layout): real text, standard Helvetica.
function buildCvPdf(bl,who,scale,accent){
  const ac=accent||"#1F3864",caps=false,air=1,brk=null;
  const W=595.28,H=841.89,mx=40,top=38,bot=38,cw=W-2*mx,s=scale||1;
  const cx=document.createElement("canvas").getContext("2d");
  const wid=(t,st,sz)=>{cx.font=(st==="b"?"bold ":st==="i"?"italic ":"")+sz+"px Arial, Helvetica, sans-serif";return cx.measureText(t).width};
  const col=h=>{const n=parseInt(h.slice(1),16);return[(n>>16)/255,((n>>8)&255)/255,(n&255)/255].map(x=>x.toFixed(3)).join(" ")};
  const MAP={"€":128,"•":149,"–":150,"—":151,"‘":145,"’":146,"“":147,"”":148};
  const enc=t=>Array.from(t).map(c=>{let k=c.charCodeAt(0);if(MAP[c])k=MAP[c];else if(k>255)k=63;
    if(k===40||k===41||k===92)return"\\"+c;if(k<32)return" ";if(k<128)return c;return"\\"+k.toString(8).padStart(3,"0")}).join("");
  const pages=[];let cur=[],y=H-top;
  const np=()=>{pages.push(cur.join("\n"));cur=[];y=H-top};
  const need=h=>{if(y-h<bot)np()};
  const F={n:"F1",b:"F2",i:"F3"};
  const put=(t,x,st,sz,c)=>cur.push(`BT ${col(c)} rg /${F[st]} ${sz.toFixed(2)} Tf ${x.toFixed(2)} ${y.toFixed(2)} Td (${enc(t)}) Tj ET`);
  const parts=(t,base)=>{const out=[];t.split(/(\*\*[^*]+\*\*)/).forEach(p=>{if(!p)return;if(p.startsWith("**"))out.push({t:p.slice(2,-2),st:"b"});else out.push({t:p,st:base})});return out};
  function wrap(t,base,sz,width){
    const words=[];parts(t,base).forEach(p=>p.t.split(/(\s+)/).forEach(w=>{if(w)words.push({t:w,st:p.st})}));
    const lines=[];let line=[],lw=0;
    words.forEach(w=>{const ww=wid(w.t,w.st,sz);if(/^\s+$/.test(w.t)){if(line.length){line.push(w);lw+=ww}return}
      if(lw+ww>width&&line.length){while(line.length&&/^\s+$/.test(line[line.length-1].t))line.pop();lines.push(line);line=[];lw=0}
      line.push(w);lw+=ww});
    if(line.length)lines.push(line);return lines;
  }
  function para(t,base,sz,c,lead,x0,width){
    wrap(t,base,sz,width).forEach(line=>{need(lead);y-=lead;let x=x0;line.forEach(p=>{put(p.t,x,p.st,sz,c);x+=wid(p.t,p.st,sz)})});
  }
  const rule=(c,wd)=>cur.push(`${col(c)} RG ${wd} w ${mx} ${y.toFixed(2)} m ${(W-mx).toFixed(2)} ${y.toFixed(2)} l S`);
  // Rule: one company never splits across pages. If it does not fit, the whole block starts on the next page.
  const blockH=b=>b.k==="job"?15*s:b.k==="title"?11.8*s:b.k==="sub"?12.6*s:b.k==="proj"?13*s:b.k==="desc"?wrap(b.t,"i",8.8*s,cw).length*11.2*s:b.k==="b"?wrap(b.t,"n",9*s,cw-11).length*11.5*s:0;
  const companyH=i=>{let h=blockH(bl[i]);for(let j=i+1;j<bl.length&&["title","desc","sub","b"].includes(bl[j].k);j++)h+=blockH(bl[j]);return h};
  const keep=h=>{if(h<=H-top-bot&&y-h<bot)np()};
  bl.forEach((b,i)=>{
    if(b.k==="job"||b.k==="proj")keep(companyH(i));
    if(b.k==="h"&&["job","proj"].includes(bl[i+1]?.k))keep(25.5*s+companyH(i+1));
    if(b.k==="brk"){np()}else if(b.k==="name"){y-=24*s;put(b.t,mx,"b",22*s,"#111111");}
    else if(b.k==="tag"){y-=15*s;put(b.t,mx,"b",10.4*s,ac)}
    else if(b.k==="contact"){y-=12.5*s;put(b.t,mx,b.t.indexOf("linkedin")===0?"b":"n",8.6*s,b.t.indexOf("linkedin")===0?ac:"#555555")}
    else if(b.k==="h"){need(84*s);y-=11*s*air*air;const t=caps?b.t.toUpperCase():b.t;y-=11*s;put(t,mx,"b",(caps?10:11)*s,ac);y-=3.5*s;rule(ac,caps?0.6:1)}
    else if(b.k==="cols"){
      const nC=Math.min(4,b.groups.length)||1,gap=14,colw=(cw-(nC-1)*gap)/nC,lead=10.8*s;
      for(let r=0;r<b.groups.length;r+=nC){
        const row=b.groups.slice(r,r+nC).map(g=>({h:wrap(g.l,"b",9.1*s,colw),b:g.kw.map(k=>wrap(k,"n",8.8*s,colw-9))}));
        const cnt=g=>g.h.length+g.b.reduce((a,x)=>a+x.length,0);
        const hmax=Math.max(...row.map(cnt))*lead+5*s;need(hmax+4*s);
        const y0=y;let ymin=y;
        row.forEach((g,ci)=>{y=y0-2*s;const x0=mx+ci*(colw+gap);
          g.h.forEach(line=>{y-=lead;let x=x0;line.forEach(p=>{put(p.t,x,"b",9.1*s,ac);x+=wid(p.t,"b",9.1*s)})});
          g.b.forEach(lines=>lines.forEach((line,i)=>{y-=lead;if(i===0)put("•",x0+1,"n",8.8*s,"#111111");let x=x0+9;line.forEach(p=>{put(p.t,x,p.st,8.8*s,"#111111");x+=wid(p.t,p.st,8.8*s)})}));
          ymin=Math.min(ymin,y)});
        y=ymin-4*s;
      }}
    else if(b.k==="p")para(b.t,"n",9.2*s,"#111111",11.8*s*air,mx,cw);
    else if(b.k==="kv")para("**"+b.l+"** "+b.t,"n",9.2*s,"#111111",11.8*s,mx,cw);
    else if(b.k==="job"||b.k==="proj"){if(b.k==="job"&&b.org===brk&&!pages.length)np();need((b.k==="proj"?58:46)*s);y-=(b.k==="job"?15:13)*s*air*air;const sz=(b.k==="job"?10:9.6)*s,l=b.org||b.name,d=b.dates||b.date;put(l,mx,"b",sz,ac);put(d,W-mx-wid(d,"n",sz*0.96),"n",sz*0.96,ac)}
    else if(b.k==="title"){y-=11.8*s;put(b.t,mx,"b",9.3*s,ac);if(b.loc)put("| "+b.loc,mx+wid(b.t+" ","b",9.3*s),"n",9*s,"#555555")}
    else if(b.k==="sub"){need((12.6+23)*s);y-=12.6*s;put(b.t,mx,"b",9.1*s,"#333333")}
    else if(b.k==="desc")para(b.t,"i",8.8*s,"#333333",11.2*s*air,mx,cw);
    else if(b.k==="b"){const lead=11.5*s*air,sz=9*s;const lines=wrap(b.t,"n",sz,cw-11);need(lead*Math.min(lines.length,2));
      lines.forEach((line,i)=>{need(lead);y-=lead;if(i===0)put("•",mx+2,"n",sz,"#111111");let x=mx+11;line.forEach(p=>{put(p.t,x,p.st,sz,"#111111");x+=wid(p.t,p.st,sz)})})}
  });
  pages.push(cur.join("\n"));
  const objs=[];const add=t=>{objs.push(t);return objs.length};
  add("<< /Type /Catalog /Pages 2 0 R >>");add(null);
  add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>");
  add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>");
  add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Oblique /Encoding /WinAnsiEncoding >>");
  const kids=[];
  pages.forEach(c=>{const pid=objs.length+1,cid=pid+1;kids.push(pid+" 0 R");
    add(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 3 0 R /F2 4 0 R /F3 5 0 R >> >> /Contents ${cid} 0 R >>`);
    add(`<< /Length ${c.length} >>\nstream\n${c}\nendstream`)});
  objs[1]=`<< /Type /Pages /Kids [${kids.join(" ")}] /Count ${pages.length} >>`;
  const info=add(`<< /Title (${enc(who+" CV")}) /Author (${enc(who)}) >>`);
  let out="%PDF-1.4\n";const off=[];
  objs.forEach((o,i)=>{off.push(out.length);out+=`${i+1} 0 obj\n${o}\nendobj\n`});
  const xr=out.length;out+=`xref\n0 ${objs.length+1}\n0000000000 65535 f \n`+off.map(o=>String(o).padStart(10,"0")+" 00000 n \n").join("")+`trailer\n<< /Size ${objs.length+1} /Root 1 0 R /Info ${info} 0 R >>\nstartxref\n${xr}\n%%EOF`;
  const bytes=new Uint8Array(out.length);for(let i=0;i<out.length;i++)bytes[i]=out.charCodeAt(i)&255;
  return{bytes,pages:pages.length};
}
