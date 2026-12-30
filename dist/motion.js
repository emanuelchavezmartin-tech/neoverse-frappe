// The scene clock is in seconds. Drawing functions are shared with the video export.
function NeoverseScene(ctx, images, drinks) {
  const c=ctx, PI=Math.PI, sin=Math.sin, cos=Math.cos;
  const clamp=x=>Math.max(0,Math.min(1,x));
  const phase=(t,a,b)=>clamp((t-a)/(b-a));
  const smooth=p=>p*p*(3-2*p), out=p=>1-(1-p)**3;
  const spring=p=>1-Math.pow(1-p,3)*cos(5.7*p);
  let w,h,u,cx,cy,mobile,clock;
  // Center light, middle, edge, lettering, liquid rim, ink, selection, selected text.
  const colors=[
    ['#21c338','#008846','#003725','#67ff83','#8bcf24','#fffdf0','#c2ff36','#183409'],
    ['#bf5924','#792911','#280f0d','#f27b42','#ed7020','#fff8e5','#ffda58','#451d08'],
    ['#ffd2ef','#ff91ca','#ed4a95','#fff5f8','#ff4186','#471129','#b00036','#fff4f6'],
    ['#ffdf4e','#ffb518','#ee7916','#fffb83','#ff9b00','#471f08','#b52200','#fff9df'],
    ['#433bff','#2211df','#120782','#0b057c','#6855ff','#fff7ff','#ddc3ff','#200b67'],
    ['#823e26','#381815','#160d12','#d26937','#8b4a2e','#fff5e6','#ffde98','#351109']
  ];
  const sets=[
    [0,6,7,6,7,7,6,0,7],[1,9,1,6,1,9,9,1,9],[2,14,8,2,7,2,14,14,7],
    [10,11,11,11,3,3,10,11,7],[4,13,10,4,4,4,13,6,7],[5,1,12,1,12,5,1,1,12]
  ];
  function place(key,x,y,width,angle=0,height=width,smear=0){
    const image=images[key];if(!image||!image.width||width<.2||height<.2)return;
    c.save();c.translate(x,y);c.rotate(angle);
    if(Math.abs(smear)>1){
      const opacity=c.globalAlpha;
      for(let j=3;j>0;j--){c.globalAlpha=opacity*(4-j)*.092;c.drawImage(image,-width/2+j*smear/3,-height/2,width,height)}
      c.globalAlpha=opacity;
    }
    c.drawImage(image,-width/2,-height/2,width,height);c.restore()
  }
  function drawText(text,x,y,width,height,color,stroke=.065){
    c.save();c.font='180px Titan';c.textBaseline='alphabetic';c.textAlign='center';
    const metrics=c.measureText(text),asc=metrics.actualBoundingBoxAscent||133;
    c.translate(x,y);c.scale(width/(metrics.width+180*stroke),height/(asc+180*stroke));
    c.fillStyle=c.strokeStyle=color;c.lineWidth=180*stroke;c.lineJoin='round';
    if(stroke)c.strokeText(text,0,asc/2);c.fillText(text,0,asc/2);c.restore();
  }
  function back(id){
    let [mid,tone,edge]=colors[id];
    c.save();c.translate(cx,cy);c.scale(w,h);
    let g=c.createRadialGradient(.035,-.04,.025,0,0,.715);
    g.addColorStop(0,mid);g.addColorStop(.53,tone);g.addColorStop(1,edge);
    c.fillStyle=g;c.fillRect(-.6,-.6,1.2,1.2);c.restore();
  }
  function word(id,t,leaving=false){
    const letters=Array.from(drinks[id].name.toUpperCase()),n=letters.length;
    const height=Math.min(h*.397,w*.32),y=h*.434;
    c.save();c.beginPath();c.rect(0,y-height*.72,w,height*1.37);c.clip();
    c.globalAlpha=[.24,.34,.41,.56,.28,.4][id];
    c.font='180px Titan';
    const widths=letters.map(letter=>c.measureText(letter).width);
    const scale=w*1.015/widths.reduce((a,b)=>a+b);
    let x=-.0075*w;
    letters.forEach((letter,k)=>{
      const wd=widths[k]*scale;
      const p=phase(t,k*.29/(n-1),k*.29/(n-1)+.365);
      const lift=leaving?-smooth(p):1-out(p);
      if(Math.abs(lift)<.995)drawText(letter,x+wd/2,y+height*1.28*lift,wd*.984,height,colors[id][3],0);
      x+=wd;
    });c.restore()
  }
  // Moving liquid front with irregular lobes and a short-lived, thicker leading rim.
  function flood(id,t,d){
    const p=phase(t,.222,.69);if(!p)return;
    if(p>=1){back(id);return}
    const v=smooth(p),ox=cx+d*w*(.326-.275*v),oy=h*.51;
    const r=v*Math.hypot(w*.72,h*.74);
    c.save();c.beginPath();
    const point=a=>{
      const wobble=1+.074*sin(5*a+3*p)+.052*cos(8*a-4*p)+.041*sin(13*a+6*p)+.018*sin(23*a-3*p);
      return [ox+r*cos(a)*wobble,oy+r*sin(a)*wobble*.94]
    };
    let a=point(0);c.moveTo(...a);
    for(let k=1;k<=128;k++){
      let b=point(2*PI*k/128);
      c.quadraticCurveTo(...a,(a[0]+b[0])/2,(a[1]+b[1])/2);a=b;
    }
    c.closePath();c.clip();back(id);
    const rim=c.createRadialGradient(ox,oy,r*.1,ox,oy,r*1.12);
    rim.addColorStop(0,colors[id][4]+'00');rim.addColorStop(.58,colors[id][4]+'95');rim.addColorStop(.84,colors[id][4]);rim.addColorStop(1,colors[id][1]);
    c.globalAlpha=1-phase(p,.57,.96);c.fillStyle=rim;c.fillRect(0,0,w,h);c.restore();
    if(p<.7){
      c.fillStyle=colors[id][4];for(let j=0;j<9;j++){
        const angle=j*2.39+id,x=ox+r*1.17*cos(angle),y=oy+r*1.1*sin(angle);
        c.beginPath();c.ellipse(x,y,r*(.02+.009*(j%3)),r*.014,angle,0,2*PI);c.fill()
      }
    }
  }
  function cup(id,x,y,height,angle,spin,speed){
    const b=images.badge,raw=images['glass'+id];
    c.save();c.translate(x,y);c.rotate(angle);c.scale(height/1024,height/1024);
    if(!raw?.width||!b?.width){place('cup'+id,0,0,512,0,1024);c.restore();return}
    place('glass'+id,0,0,512,0,1024,speed*72);
    // Project the seal in vertical strips onto the tapered wall of the rotating cup.
    const slices=36,half=.608;
    spin=Math.atan2(sin(spin),cos(spin));
    for(let k=0;k<slices;k++){
      const a=spin+half*(2*k/slices-1),z=a+2*half/slices;
      if(cos((a+z)*.5)<=0)continue;
      const shift=sin(a),x0=shift*181,x1=sin(z)*181,sy=11*cos(a);
      c.save();c.transform(1,0,-.158*shift,1,x0,1+sy);
      c.drawImage(b,b.width*k/slices,0,b.width/slices,b.height,0,0,x1-x0+1.25,216);
      c.restore()
    }
    if(Math.abs(spin)>.02){
      c.save();c.beginPath();c.moveTo(-201,-142);c.lineTo(201,-142);c.lineTo(124,450);c.lineTo(-124,450);c.closePath();c.clip();
      const left=184*sin(spin),sh=c.createLinearGradient(left-40,0,left+40,0);
      sh.addColorStop(0,'#ffffff00');sh.addColorStop(.42,'#ffffff44');sh.addColorStop(1,'#ffffff00');
      c.fillStyle=sh;c.globalAlpha=Math.min(1,Math.abs(spin));c.fillRect(-204,-142,408,594);c.restore()
    }
    c.restore()
  }
  function splash(id,x,y,t,front,leaving){
    const p=leaving?1-smooth(phase(t,0,.205)):phase(t,.615,.995);
    if(!p)return;
    const s=leaving?p:spring(p), wobble=.01*sin(clock*2);
    c.save();c.translate(x,y);c.globalAlpha=clamp(p*4);
    // The back of the crown opens first. The foreground ribbon curls around the base.
    if(!front){
      const key=['wave0','wave2','wave1','wave2','fruit17','wave3'][id];
      const height=[.59,.38,.6,.49,.28,.57][id]*u;
      const width=[.72,.69,.73,.74,.64,.73][id]*u;
      c.beginPath();c.rect(-u,.26*u-u*p*1.17,u*2,u*1.17*p);c.clip();
      place(key,0,(id===4?-.145:id===1||id===3?.30:.24)*u-height*s*.5+(id===4?height*.5:0),width*(.25+.75*s),wobble-.06,height*s);
    }else if(id===1||id===3||id===4){
      const key=id===4?'fruit17':id===3?'fruit16':'wave2', yy=id===4?-.137:.212;
      c.beginPath();c.rect(-u,(yy-.022)*u,u*2,u);c.clip();
      place(key,0,yy*u,.67*u*s,.045*sin(clock*2),u*(id===4?.23:.295)*s)
    }else{
      c.beginPath();c.rect(-u,u*.04,u*2,u*.405*p);c.clip();
      c.scale(-1,1);place('fruit15',u*.153,u*.264,u*.22*s,.33+wobble,u*.29*s);
    }
    c.restore()
  }
  function particles(id,t,dir,front,leaving,intro){
    const layout=[[-.265,-.305,.154,-.5],[.278,-.327,.122,.28],[-.289,.104,.132,.39],[.297,.074,.126,-.6],
      [-.39,.391,.241,-.53],[.41,.38,.206,1.19],[.322,-.377,.052,-.56],[-.335,-.333,.054,.63],[.331,.317,.072,1.2]];
    layout.forEach(([px,py,size,rot],j)=>{
      if(front!==[2,3,4,5].includes(j))return;
      const edge=j===4||j===5;
      let xx=cx+px*(edge?w:u),yy=cy+py*u;
      const start=(intro?.565:.441)+((j*5)%9)*.021;
      const p=leaving?phase(t,.011+j*.009,.443+j*.021):phase(t,start,start+.47);
      if((!leaving&&!p)||(leaving&&p===1))return;
      const q=leaving?p*p:1-out(p);
      const drift=clock*(.97+.057*j)+j*2.1+id;
      if(intro&&!leaving){xx+=q*(cx-xx);yy+=q*(cy-yy+.09*u)}
      else{xx+=(leaving?-1:1)*dir*w*(.94+(j%3)*.23)*q;yy+=u*.185*sin(j*5+id)*sin(q*PI)}
      xx+=u*.012*cos(drift);yy+=u*.018*sin(drift);
      const width=size*u*(mobile&&edge?.68:1)*(intro&&!leaving?.13+.87*spring(p):1);
      const smear=dir*u*(intro?0:.073)*sin(p*PI);
      place('fruit'+sets[id][j],xx,yy,width,rot+.14*sin(drift)+q*(j%2?5:-4)*dir,width,smear);
    });
  }

  function opening(time){
    w=c.canvas.width;h=c.canvas.height;cx=w/2;cy=h/2;
    const top=-h*smooth(phase(time,.763,1.23));
    if(top<=-h)return;
    c.save();c.translate(0,top);
    const grad=c.createLinearGradient(0,0,w,h);grad.addColorStop(0,'#001d1a');grad.addColorStop(1,'#005035');
    c.fillStyle=grad;c.fillRect(0,0,w,h);
    const side=Math.min(h,w*.7);
    const track=[[2,.75,.13,.138],[9,.26,.22,.081],[11,-.08,.14,.10],[10,-.43,.117,.12],[8,-.69,.267,.068],
      [4,.494,.815,.141],[7,.433,.816,.1],[2,-.11,.809,.168],[7,-.49,.776,.067]];
    for(const [item,position,level,size] of track){
      const x=w*(position+time*(level>.5?1.47:1.17));
      const y=h/2+(level-.5)*side+sin(time*8+item)*.031*side;
      place('fruit'+item,x,y,size*side*1.21,time*6.1+item,size*side*1.21,-w*.031)
    }
    drawText('NEOVERSE',cx,h*.465,w*.792,Math.min(h*.195,w*.174),'#fffef1',.009);
    c.fillStyle='#cdff6b';c.textAlign='center';c.font='bold '+Math.max(13,Math.min(w*.026,h*.022))+'px DM, Arial, sans-serif';
    c.fillText('Frappés de Neoverse Labs',cx,h*.48+Math.min(h*.147,w*.175));
    c.restore()
  }
  function frame({time,now=time,index,from=null,dir=1,first=false,offset=0,small=false}){
    w=c.canvas.width;h=c.canvas.height;mobile=small;
    cx=w*.5;cy=h*(small?.493:.446);u=Math.min(h,small?w*1.094:w*.697);
    clock=now;
    const t=first?time-1.095:time;
    const changing=from!==null&&t<1;
    if(changing&&t<.7){back(from);flood(index,t,dir)}else back(index);
    if(changing&&t<.67)word(from,t-.031,true);
    word(index,t-(first?.316:.16));
    const shift=offset*w;
    const rest=Math.max(0,Math.min(1,t-.92));
    let x=cx+shift,y=cy+u*.0085*sin(now*2.42)*rest;
    const scale=small?.879:.781;
    const entry=first?phase(t,-.079,.612):phase(t,.056,.692);
    if(first)y+=h*.964*(1-out(entry));
    else x+=dir*w*.926*(1-out(entry));
    const angle=first?sin(PI*entry)*.103:-dir*.205*(1-entry)+dir*.063*sin(PI*entry);
    const spin=dir*(first?4.92:5.15)*(1-smooth(phase(t,.247,.995)));
    const velocity=entry===1?0:dir*(1-entry);
    const oldP=smooth(phase(t,.045,.8)),oldX=cx-dir*w*.713*oldP;
    if(changing&&t<.81){
      particles(from,t,dir,false,true,false);splash(from,oldX,cy,t,false,true);
      cup(from,oldX,cy+u*.054*oldP,u*scale,dir*oldP*.329,dir*5.21*smooth(phase(t,.007,.69)),dir*sin(oldP*PI));
      splash(from,oldX,cy,t,true,true);
    }
    particles(index,t,dir,false,false,first);
    splash(index,x,y,t,false,false);
    if(entry>0)cup(index,x,y,u*scale,angle+.013*sin(now*1.57)*rest-offset*.5,spin-offset*4,velocity);
    splash(index,x,y,t,true,false);
    if(changing&&t<.68)particles(from,t,dir,true,true,false);
    particles(index,t,dir,true,false,first);
  }
  return {frame,colors,opening};
}
if(typeof module!=='undefined')module.exports=NeoverseScene;
