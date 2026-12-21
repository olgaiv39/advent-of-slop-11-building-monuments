import { type Project, verified } from './data';
import { dateText, l, localLink, names, tx } from './locale';
import { elapsedText, heightExplanation, sculpture } from './monument';

export async function exportPoster(project:Project, today:Date, reverse:boolean) {
  const canvas = document.createElement('canvas');
  canvas.width=1800; canvas.height=2300;
  const g=canvas.getContext('2d');
  if (!g) throw Error('Canvas');
  const svg=URL.createObjectURL(new Blob([sculpture(today,project.id,'',reverse,false,false,true)],{type:'image/svg+xml'}));
  const image=new Image();
  try {
    image.src=svg;
    await image.decode();
    g.fillStyle='#efe9dc'; g.fillRect(0,0,1800,2300);
    g.strokeStyle='#7d7a6a';g.lineWidth=2;g.strokeRect(52,52,1696,2196);
    const print=(s:string,x:number,y:number,style:string,colour='#262925',max=1528)=>{
      g.fillStyle=colour;g.font=style;g.fillText(s,x,y,max);
    };
    const wrap=(s:string,y:number,style:string,space:number)=>{
      g.font=style;
      let part='';
      for(const word of s.split(' ')) {
        const next=part ? part+' '+word : word;
        if(part && g.measureText(next).width>1510){print(part,130,y,style);part=word;y+=space;}
        else part=next;
      }
      if(part) print(part,130,y,style);
      return y+space;
    };
    print(l('OBSERWATORIUM TRANSPORTU / WARSZAWA','TRANSPORT OBSERVATORY / WARSAW'),130,156,'27px monospace');
    print(l('Warszawa czeka.','Warsaw Is Waiting.'),120,302,'126px Georgia');
    print(project.name,130,395,'50px Georgia');
    g.drawImage(image,108,452,1584,1032);
    g.strokeStyle='#9e8a65';g.strokeRect(108,452,1584,1032);
    print(elapsedText(project.earliest.date,today),130,1595,'80px Georgia');
    print(`${l('Pierwszy zweryfikowany zapis','First verified record')} · ${dateText(project.earliest.date)}`,130,1650,'30px monospace');
    print(`${l('Stan','Stage')} · ${tx(names[project.stage])}`,130,1703,'38px Georgia');
    let y=wrap(tx(project.current.text),1764,'31px sans-serif',44)+25;
    y=wrap(heightExplanation(),y,'33px Georgia',46)+23;
    print(`${l('Weryfikacja źródeł','Sources verified')} · ${dateText(verified)}`,130,y,'27px monospace');
    g.beginPath();g.moveTo(130,2110);g.lineTo(1665,2110);g.stroke();
    print(localLink(`#/project/${project.id}`).replace(/^https?:\/\//,''),130,2164,'24px monospace');
    const blob = await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,'image/png'));
    if(!blob) throw Error('PNG');
    const url=URL.createObjectURL(blob);
    const link=Object.assign(document.createElement('a'),{href:url,download:`${l('warszawa-czeka','warsaw-is-waiting')}-${project.id}.png`});
    link.click();
    setTimeout(()=>URL.revokeObjectURL(url),30_000);
  } finally { URL.revokeObjectURL(svg); }
}
