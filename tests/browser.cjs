const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const { chromium } = require('playwright');
const mapRetry = require('./map-retry.cjs');

const live = process.env.PLAY_URL || 'http://127.0.0.1:4173/advent-of-slop-11-building-monuments/';
const capture = process.env.CAPTURE === '1';
const ids = ['modlinska','zielona','winnica','goclaw','m3'];

async function main() {
  const {age, monumentHeight, commute, projects, sources} = await import('../src/data.ts');
  assert.deepEqual(age('2017-02-26',new Date('2026-12-21Z')), {years:9,months:9,approximate:false});
  assert.equal(monumentHeight('2006',new Date('2026-12-21Z')),20);
  assert.deepEqual(commute(45,35,5,48),[20,80/12,80,10]);
  assert.deepEqual(commute(20,25,5,48),[-10,-40/12,-40,-5]);
  for(const p of projects) {
    for(const fact of [p.route,p.benefit,p.scope,p.status,p.earliest,p.current,p.administrative,...p.milestones,...p.warnings,p.stops,p.cost,p.estimate,p.length].filter(Boolean)) {
      assert(fact.text.every(s=>s.length>10),'localized factual claims');
      assert.match(sources[fact.source].url,/^https:\/\//);
    }
  }
  const datasets={projects:await fs.readFile('public/geo/projects.geojson'),basemap:await fs.readFile('public/geo/basemap.geojson')};
  const route=JSON.parse(datasets.projects);
  assert.equal(new Set(route.features.map(f=>f.properties.project)).size,5);
  for(const f of route.features) {
    const coords=f.geometry.type==='Point'?[f.geometry.coordinates]:f.geometry.coordinates;
    for(const [x,y] of coords) assert(x>=20.9 && x<=21.148 && y>=52.187 && y<=52.385);
    assert(sources[f.properties.source]);
  }
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN || undefined});
  const errors=[];
  if(capture) await fs.mkdir('qa-output',{recursive:true});
  async function shot(page,name) {
    if(capture) await page.screenshot({path:`qa-output/${name}.jpg`,quality:89});
  }
  function watch(page) {
    page.setDefaultTimeout(7500);
    page.on('pageerror',err=>errors.push(err.message));
    page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text())});
    page.on('response',r=>{if(r.url().startsWith(live)&&r.status()>=400)errors.push(`${r.status()} ${r.url()}`)});
  }
  async function bounds(page) {
    const value=await page.evaluate(()=>({w:document.documentElement.scrollWidth,b:innerWidth}));
    assert(value.w<=value.b+1,`Horizontal overflow ${value.w}/${value.b} at ${page.url()}`);
  }
  function png(bytes,size) {
    assert.equal(bytes.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
    assert.deepEqual([bytes.readUInt32BE(16),bytes.readUInt32BE(20)],size);
  }
  try{
    for(const viewport of [{width:1440,height:900},{width:390,height:844}])
      await mapRetry(browser,live,viewport,datasets);
    const page=await browser.newPage({locale:'pl-PL',viewport:{width:1440,height:900},reducedMotion:'reduce'});
    watch(page);
    const go=(lang,path='')=>page.goto(`${live}?lang=${lang}#/${path}`);
    await page.goto(live);
    assert.equal(await page.locator('html').getAttribute('lang'),'pl');
    await bounds(page);
    assert.equal(await page.locator('.warsaw-skyline').count(),1);
    await shot(page,'desktop-pl');
    assert.equal(await page.locator('advent-badge').getAttribute('day'),'11');
    await page.getByRole('button',{name:'Udostępnij',exact:true}).click();
    const x=new URL(await page.getByRole('link',{name:'X',exact:true}).getAttribute('href'));
    assert.equal(new URL(x.searchParams.get('url')).searchParams.get('lang'),'pl');
    await page.keyboard.press('Escape');
    await page.getByRole('link',{name:'Otwórz mapę'}).click();
    await page.locator('.ground-water').first().waitFor();
    assert(await page.locator('.ground-water').count()>0);
    await page.locator('.river-label').getByText('Wisła',{exact:true}).waitFor();
    for(const label of ['Młociny','Kondratowicza','Stadion Narodowy','Białołęka']) await page.locator('.map-label').getByText(label,{exact:true}).first().waitFor();
    await shot(page,'map-pl');
    await page.locator('.mini-projects a[href="#/map/m3"]').click();
    await page.locator('.project-shape.design.selected .route-halo').waitFor();
    await shot(page,'map-selected-pl');
    await page.locator('#district').selectOption('Targówek');
    assert.equal(await page.locator('.mini-projects a').count(),1);
    await page.locator('#map-project').selectOption('m3');
    await page.getByText('Brak inwestycji dla wybranych filtrów.').waitFor();
    await page.locator('[data-action=clear-map]').click();
    assert.equal(await page.locator('.mini-projects a').count(),5);
    await page.locator('input[data-layer=alternative]').check();
    await page.locator('.project-shape.alternative').first().waitFor();
    assert.equal(await page.locator('.project-shape.alternative').count(),2);
    await page.locator('input[data-layer=revisions]').uncheck();
    assert.equal(await page.locator('.revision-marker').count(),0);
    await page.locator('input[data-layer=existing]').uncheck();
    assert(await page.locator('#map-host').evaluate(el=>el.classList.contains('no-existing')));
    await page.locator('input[data-layer=existing]').check();
    await page.locator('.mini-projects a[href="#/map/winnica"]').click();
    await page.getByRole('heading',{name:'Pętla Winnica',exact:true}).waitFor();
    await page.locator('.map-selection .primary').click();
    await page.locator('h1').getByText('Pętla Winnica').waitFor();
    assert.match(page.url(), /#\/project\/winnica$/);
    await page.locator('[data-lang=en]').click();
    assert.match(page.url(), /\?lang=en#\/project\/winnica$/);
    assert.equal(await page.locator('html').getAttribute('lang'),'en');
    await page.goto(live+'#/project/winnica');
    assert.equal(await page.locator('html').getAttribute('lang'),'en');

    for(const lang of ['en','pl']) {
      for(const id of ids) {
        await go(lang,`project/${id}`);
        await page.locator('.dossier-status').waitFor();
        assert.equal(await page.locator('h1').innerText(),projects.find(p=>p.id===id).name);
        assert(await page.locator('.source').count()>9);
        await bounds(page);
      }
      await go(lang,'project/modlinska');
      await page.locator('.status-card').getByText(lang==='pl' ? /III kw\. 2026 → I kw\. 2027/ : /Q3 2026 → Q1 2027/).waitFor();
      await page.locator('.status-card').getByText(/2030–2033/).waitFor();
      await go(lang,'timeline');
      const total=await page.locator('.event').count();
      assert(total>=25);
      await page.locator('#timeline-project').selectOption('m3');
      assert((await page.locator('.event').count())<total);
      await page.locator('#timeline-kind').selectOption('revision');
      assert.equal(await page.locator('.event').count(),1);
      await page.locator('#timeline-year').selectOption('2016');
      assert.equal(await page.locator('.event').count(),0);
      for(const field of ['#timeline-project','#timeline-kind','#timeline-year']) await page.locator(field).selectOption('');
      await go(lang,'monument');
      assert.equal(await page.locator('svg .tower').count(),5);
      for(const p of projects) {
        const column=page.locator(`svg [data-tower=${p.id}]`);
        const height=Number(await column.getAttribute('data-height'));
        assert.equal(height,14*monumentHeight(p.earliest.date,new Date()));
      }
      await page.locator('button[data-tower=m3]').click();
      await page.locator('#compare').selectOption('modlinska');
      assert.equal(await page.locator('.monument-card').count(),2);
      await page.locator('[data-action=angle]').click();
      await page.locator('[data-action=replay]').click();
      await page.locator('.rising').first().waitFor();
      await shot(page,`monument-${lang}`);
      const download = page.waitForEvent('download');
      await page.locator('[data-action=export]').click();
      const file=await download;
      assert.match(file.suggestedFilename(),lang==='pl'?/^warszawa-czeka-/:/^warsaw-is-waiting-/);
      const bytes=await fs.readFile(await file.path());
      png(bytes,[1800,2300]);
      const poster=await browser.newPage();
      const decoded=await poster.evaluate(async data=>{
        const img=new Image();
        img.src='data:image/png;base64,'+data;
        await img.decode();
        const canvas=document.createElement('canvas');
        canvas.width=img.width;canvas.height=img.height;
        canvas.getContext('2d').drawImage(img,0,0);
        return [img.width,img.height,...canvas.getContext('2d').getImageData(250,500,1,1).data];
      },bytes.toString('base64'));
      assert.deepEqual(decoded.slice(0,2),[1800,2300]);
      assert(decoded[2]<100 && decoded[5]===255);
      await poster.close();
      if(capture && lang==='pl') await file.saveAs('qa-output/poster-pl.png');

      await go(lang,'passenger');
      await page.locator('[data-commute=days]').fill('5');
      await page.locator('[data-commute=weeks]').fill('48');
      await page.locator('[data-commute=current]').fill('45');
      await page.locator('[data-commute=future]').fill('35');
      assert.equal(await page.locator('.commute-result strong').nth(2).innerText(),'80');
      await page.locator('[data-commute=future]').fill('55');
      assert.equal(await page.locator('.commute-result strong').nth(2).innerText(),'-80');
      await go(lang,'sources');
      assert.equal(await page.locator('.bibliography li').count(),Object.keys(sources).length);
    }

    for(const [w,h] of [[1440,900],[1280,800],[768,1024],[390,844],[375,667]]) {
      const touch=w<500;
      const responsive=await browser.newPage({locale:'en-GB',viewport:{width:w,height:h},isMobile:touch,hasTouch:touch,reducedMotion:'reduce'});
      watch(responsive);
      for(const lang of ['pl','en']) {
        for(const view of ['','monument','map/m3','project/goclaw']) {
          await responsive.goto(`${live}?lang=${lang}#/${view}`);
          await bounds(responsive);
          if(w===390 && view==='') await shot(responsive,`mobile-${lang}`);
          if(w===1440 && view==='' && lang==='en') await shot(responsive,'desktop-en');
        }
      }
      if(w===390) {
        await responsive.goto(`${live}?lang=en#/monument`);
        await responsive.locator('[data-action=expand]').tap();
        assert.equal(await responsive.locator('[data-action=expand]').getAttribute('aria-expanded'),'true');
        const viewport=responsive.locator('#sculpture-viewport');
        assert(await viewport.evaluate(el=>el.scrollWidth>el.clientWidth));
        await viewport.evaluate(el=>el.scrollLeft=240);
        await responsive.locator('[data-lang=pl]').tap();
        assert(await viewport.evaluate(el=>el.scrollLeft>100));
        await bounds(responsive);
        await viewport.scrollIntoViewIfNeeded();
        await shot(responsive,'mobile-monument-expanded');
        await responsive.locator('[data-action=expand]').tap();
        assert.equal(await responsive.locator('[data-action=expand]').getAttribute('aria-expanded'),'false');
        await responsive.goto(`${live}?lang=en#/project/goclaw`);
        await responsive.locator('a[href="#/map/goclaw"]').tap();
        await responsive.locator('.project-shape.design').first().waitFor();
        const initial=Number(await responsive.locator('#map-host').getAttribute('data-scale'));
        await responsive.locator('[data-map=in]').tap();
        assert(Number(await responsive.locator('#map-host').getAttribute('data-scale')) < initial);
        await responsive.locator('[data-map=reset]').tap();
        assert(Number(await responsive.locator('#map-host').getAttribute('data-scale')) >= 28);
      }
      await responsive.close();
    }
    const recovering=await browser.newPage({locale:'en-GB',viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce'});
    watch(recovering);
    let corrected=false, groundRequests=0, projectRequests=0;
    await recovering.route('**/geo/*.geojson',async request=>{
      if(request.request().url().endsWith('/basemap.geojson')){
        groundRequests++;
        await request.fulfill({contentType:'application/geo+json',body:datasets.basemap});
      }else{
        projectRequests++;
        if(corrected)await request.fulfill({contentType:'application/geo+json',body:datasets.projects});
        else await request.fulfill({json:{type:'FeatureCollection',features:[null,{properties:null}]}});
      }
    });
    await recovering.goto(live+'?lang=en#/map');
    await recovering.getByText('A map layer could not load.',{exact:false}).waitFor();
    assert.ok(await recovering.locator('.ground-water').count());
    assert.equal(await recovering.locator('.project-shape').count(),0);
    assert.equal(await recovering.locator('.mini-projects a').count(),5);
    await bounds(recovering);
    await recovering.evaluate(()=>{window.mapRecoveryDocument=true;});
    corrected=true;
    await recovering.getByRole('button',{name:'Retry map'}).tap();
    await recovering.locator('.project-shape.design').first().waitFor();
    await recovering.locator('.map-notice').waitFor({state:'hidden'});
    assert.equal(await recovering.evaluate(()=>window.mapRecoveryDocument),true);
    assert.deepEqual([groundRequests,projectRequests],[1,2]);
    await recovering.locator('.mini-projects a[href="#/map/m3"]').tap();
    await recovering.locator('.project-shape.selected').first().waitFor();
    assert.deepEqual([groundRequests,projectRequests],[1,2]);
    await recovering.close();

    const preview=await browser.newPage({locale:'pl-PL',viewport:{width:1200,height:630},reducedMotion:'reduce'});
    await preview.goto(live+'?lang=pl');
    if(capture) png(await preview.screenshot({path:'public/preview.png'}),[1200,630]);
    else {
      const response=await preview.request.get(new URL('preview.png',live).href);
      assert(response.ok());
      png(await response.body(),[1200,630]);
    }
    assert.deepEqual(errors,[]);
    console.log('Passed numerical checks and Chromium journeys in Polish and English, including five dossiers, map, filters, timeline, monument, commute calculation, PNG export and Advent sharing.');
  }finally{await browser.close();}
}
main().catch(error=>{console.error(error);process.exitCode=1;});
