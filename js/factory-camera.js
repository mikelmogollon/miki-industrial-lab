/* Estado de cámara independiente de la presentación y del proceso industrial. */
Miki.FactoryCamera=(()=>{
 const width=1980,height=860;
 function create(){
  let rect={x:0,y:0,w:width,h:height},bookmark=null,focused=null;
  function constrain(){rect.x=Math.max(-90,Math.min(width-rect.w+90,rect.x));rect.y=Math.max(-90,Math.min(height-rect.h+90,rect.y))}
  function valid(v){return Array.isArray(v)&&v.length===4&&v.every(Number.isFinite)&&v[2]>0&&v[3]>0}
  function set(v){rect={x:v[0],y:v[1],w:v[2],h:v[3]};constrain()}
  function clear(){bookmark=null;focused=null}
  return {
   get rect(){return {...rect}},get focused(){return focused},
   fit(v){if(!valid(v))return false;clear();set(v);return true},
   focus(id,v){if(!id||!valid(v))return false;if(focused===id){rect={...bookmark};clear();return true}if(!bookmark)bookmark={...rect};focused=id;set(v);return true},
   retarget(id,v){if(!focused||!id||!valid(v))return false;focused=id;set(v);return true},
   pan(dx,dy){if(!Number.isFinite(dx+dy))return;clear();rect.x+=dx;rect.y+=dy;constrain()},
   zoom(factor,ax=rect.x+rect.w/2,ay=rect.y+rect.h/2){if(!Number.isFinite(factor)||factor<=0)return;clear();const nw=Math.max(width/7,Math.min(width,rect.w/factor)),scale=nw/rect.w;rect={x:ax-(ax-rect.x)*scale,y:ay-(ay-rect.y)*scale,w:nw,h:rect.h*scale};constrain()}
  }
 }
 return {create,width,height};
})();
