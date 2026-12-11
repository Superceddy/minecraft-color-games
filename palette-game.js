(() => {
  const $ = id => document.getElementById(id);
  const screens = ["home-screen","game-screen","result-screen","finish-screen","colorle-screen","leaderboard-screen","palette-screen"];
  const state = { answer: [], options: [], selected: new Set(), round: 1, score: 0, locked: false };
  const patterns = [
    ["....1111........","..11111111......",".1111111111.....","111111111111....","111111111111....","111111111111....",".1111111111.....","..11111111......","...111111.......","....1111........",".....11.........",".....11.........",".....11.........","................","................","................"],
    ["......1111......","......1111......","....11111111....","....11111111....","......1111......","......1111......","..111111111111..","..111111111111..","..111111111111..","..111111111111..","....11....11....","....11....11....","....11....11....","....11....11....","................","................"],
    [".......1........","......111.......",".....11111......","....1111111.....","...111111111....","..11111111111...","..11111111111...","..11111111111...","...111111111....","....1111111.....",".....11111......","......111.......",".......1........",".......1........",".......1........","................"],
    ["................",".....22222......","....2222222.....","...222222222....","..22222222222...","..22222222222...","..22222222222...","...222222222....","....2222222.....",".....22222......","......222.......",".......2........","......333.......",".....33333......","....3333333.....","................"],
    ["................","....111111......","...11111111.....","..1111111111....","..1111111111....","..1111111111....","...11111111.....","....111111......",".....1111.......",".....1111.......",".....1111.......",".....1111.......",".....1111.......","................","................","................"]
  ];
  const textureCache = new Map();
  const colorRgb = hex => { const s=String(hex||"").replace("#",""); return s.length===6?[0,2,4].map(i=>parseInt(s.slice(i,i+2),16)):null; };
  const rgbHex = rgb => "#"+rgb.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,"0")).join("").toUpperCase();
  const dist = (a,b) => Math.sqrt(a.reduce((n,v,i)=>n+(v-b[i])**2,0));
  const urls = texture => (Array.isArray(texture)?texture:[texture]).filter(Boolean).flatMap(name=>[
    "https://mcasset.cloud/26.3/assets/minecraft/textures/block/"+name+".png",
    "https://mcasset.cloud/latest/assets/minecraft/textures/block/"+name+".png",
    "https://mcasset.cloud/26.3/assets/minecraft/textures/item/"+name+".png"
  ]);
  async function getTexture(block) {
    if(textureCache.has(block.id)) return textureCache.get(block.id);
    for(const url of urls(block.texture)){
      try {
        const img=new Image(); img.crossOrigin="anonymous";
        await new Promise((ok,no)=>{img.onload=ok;img.onerror=no;img.src=url;});
        let color=block.color;
        if(!color){
          const c=document.createElement("canvas");c.width=16;c.height=16;
          const ctx=c.getContext("2d",{willReadFrequently:true});ctx.drawImage(img,0,0,16,16);
          const p=ctx.getImageData(0,0,16,16).data;let r=0,g=0,b=0,w=0;
          for(let i=0;i<p.length;i+=4){const a=p[i+3]/255;if(a<.1)continue;r+=p[i]*a;g+=p[i+1]*a;b+=p[i+2]*a;w+=a;}
          if(w) color=rgbHex([r/w,g/w,b/w]);
        }
        const item={img,color:color||"#777777",url};
        textureCache.set(block.id,item);return item;
      } catch(e) {}
    }
    const fallback={img:null,color:block.color||"#777777"};
    textureCache.set(block.id,fallback);return fallback;
  }
  function show(id){screens.forEach(s=>$(s)?.classList.toggle("active",s===id));window.scrollTo({top:0,behavior:"smooth"});}
  function shuffle(list){const a=[...list];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
  async function prepareBlocks(){
    if(window.MC_BLOCKS_READY) await window.MC_BLOCKS_READY;
    const pool=shuffle((window.MC_BLOCKS||[]).filter(b=>b.id&&!/:(air|cave_air|void_air|barrier|light|structure_void)$/.test(b.id)));
    const usable=[];
    for(const block of pool){
      const texture=await getTexture(block);
      if(texture.img || block.color){usable.push({...block,_paletteTexture:texture});}
      if(usable.length>=12) break;
    }
    return usable;
  }
  async function start(){
    const button=$("start-palette");if(button)button.disabled=true;
    const blocks=await prepareBlocks();
    if(button)button.disabled=false;
    if(blocks.length<8){$("palette-status").textContent="Nicht genügend Blocktexturen verfügbar. Bitte prüfe deine Internetverbindung.";show("palette-screen");return;}
    const picked=shuffle(blocks).slice(0,5);
    const distractors=shuffle(blocks.filter(b=>!picked.some(p=>p.id===b.id))).slice(0,3);
    state.answer=picked;state.options=shuffle([...picked,...distractors]);state.selected.clear();state.locked=false;
    $("palette-round").textContent=String(state.round);
    $("palette-score").textContent=String(state.score);
    $("palette-status").textContent="Wähle genau die fünf Blöcke aus, aus denen das Bild besteht.";
    $("palette-result").hidden=true;$("palette-check").disabled=false;
    $("palette-options").innerHTML="";
    state.options.forEach(block=>{
      const card=document.createElement("button");card.type="button";card.className="palette-option";
      card.setAttribute("aria-pressed","false");
      const tile=document.createElement("span");tile.className="palette-option-image";
      if(block._paletteTexture.img) tile.style.backgroundImage="url('"+block._paletteTexture.url+"')";
      else tile.style.backgroundColor=block._paletteTexture.color;
      const name=document.createElement("span");name.textContent=block.name;
      card.append(tile,name);
      card.addEventListener("click",()=>{
        if(state.locked)return;
        if(state.selected.has(block.id)){state.selected.delete(block.id);card.classList.remove("chosen");card.setAttribute("aria-pressed","false");}
        else if(state.selected.size<5){state.selected.add(block.id);card.classList.add("chosen");card.setAttribute("aria-pressed","true");}
        $("palette-selected-count").textContent=state.selected.size+"/5 ausgewählt";
      });
      $("palette-options").appendChild(card);
    });
    drawMosaic();
    $("palette-selected-count").textContent="0/5 ausgewählt";
    show("palette-screen");
  }
  function drawMosaic(){
    const canvas=$("palette-canvas"),ctx=canvas.getContext("2d");
    canvas.width=256;canvas.height=256;
    const pattern=patterns[Math.floor(Math.random()*patterns.length)];
    const rows=pattern.map(row=>row.padEnd(16,"."));
    const bg=state.answer[0]._paletteTexture;
    ctx.fillStyle=bg.color;ctx.fillRect(0,0,256,256);
    for(let y=0;y<16;y++)for(let x=0;x<16;x++){
      const ch=rows[y][x];if(ch===".")continue;
      const index=(Number(ch)-1)%state.answer.length;
      const block=state.answer[index],t=block._paletteTexture;
      if(t.img)ctx.drawImage(t.img,x*16,y*16,16,16);
      else{ctx.fillStyle=t.color;ctx.fillRect(x*16,y*16,16,16);}
    }
    ctx.imageSmoothingEnabled=false;
  }
  function check(){
    if(state.locked)return;
    if(state.selected.size!==5){$("palette-status").textContent="Bitte wähle genau fünf Blöcke aus.";return;}
    state.locked=true;$("palette-check").disabled=true;
    const correct=state.answer.filter(b=>state.selected.has(b.id)).length;
    const wrong=[...state.selected].filter(id=>!state.answer.some(b=>b.id===id)).length;
    const points=correct*200-wrong*50;state.score=Math.max(0,state.score+points);
    $("palette-score").textContent=String(state.score);
    $("palette-result").hidden=false;
    $("palette-result-title").textContent=correct===5?"Perfekt! Alle fünf Blöcke gefunden.":correct+" von 5 Blöcken richtig";
    $("palette-result-copy").textContent="Richtige Blöcke: "+state.answer.map(b=>b.name).join(", ")+".";
    $("palette-status").textContent="Du hast "+correct+" richtige und "+wrong+" falsche Blöcke gewählt.";
    $("palette-next").textContent="NÄCHSTES BILD →";
  }
  function next(){state.round++;start();}
  window.startPaletteGame=start;
  $("palette-home").addEventListener("click",()=>show("home-screen"));
  $("palette-check").addEventListener("click",check);
  $("palette-next").addEventListener("click",next);
  $("palette-new").addEventListener("click",()=>{state.round=1;state.score=0;start();});
})();