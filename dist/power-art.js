const {sin,cos,PI}=Math;
export function wingedBoot(v,item,z,t){
 const [x,y,k]=v.project(item.x,item.y+.1*sin(t*4),z);
 const c=v.ctx,r=.567*k;
 if(z<27)v.groundShadow(item.x,z,.58,.36,.42);
 v.glow(x,y,1.6*r,'#f5d2ff','#b548ff00');
 c.save();c.translate(x,y);c.scale(r,r);c.rotate(.09*sin(t*3));c.lineWidth=.066;
 const paint=(color,points,stroke)=>v.path(points,color,stroke,.055);
 v.ellipse(0,0,1,1,'#6333a4');
 c.strokeStyle='#ffe785';c.beginPath();c.arc(0,0,.988,0,2*PI);c.stroke();
 for(let s of [-1,1])for(let j=0;j<3;j++){
    const h=-.39+j*.23;
    paint('#fff8ee',[[s*.23,h],[s*.77,h-.12],[s*(1.4-j*.19),h-.31],[s*(1-j*.2),h+.035],[s*.28,h+.195]],'#e1befc');
 }
 paint('#ffad25',[[-.39,-.61],[.17,-.61],[.17,-.07],[.55,.15],[.65,.38],[.53,.52],[-.46,.52],[-.48,.3],[-.35,.06]],'#53234a');
 paint('#fff7ae',[[-.45,-.63],[.23,-.63],[.23,-.44],[-.45,-.44]]);
 paint('#fff2aa',[[-.45,.35],[.63,.35],[.59,.54],[-.46,.54]]);
 paint('#b83a69',[[-.32,-.16],[.17,-.16],[.19,-.02],[-.33,-.02]]);
 c.restore();
}
