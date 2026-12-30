const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const {load}=require('./helpers/ts-loader.cjs');
const {localizedPath,stripLocale,languageAlternates}=load('i18n/routing.ts');
test('locale switching preserves canonical English URLs, private routes and API endpoints',()=>{
  assert.equal(localizedPath('/home/panel?month=2026-03','ru'),'/ru/home/panel?month=2026-03');
  assert.equal(localizedPath('/','pl'),'/pl');
  assert.equal(localizedPath('/home','en'),'/home');
  assert.equal(localizedPath('/api/uploads','ru'),'/api/uploads');
  assert.equal(localizedPath('https://buy.stripe.com/example','pl'),'https://buy.stripe.com/example');
  assert.equal(stripLocale('/ru/home/panel'),'/home/panel');
  assert.deepEqual(languageAlternates('https://restaurantdom.com/pl/demo'),{en:'https://restaurantdom.com/demo',pl:'https://restaurantdom.com/pl/demo',ru:'https://restaurantdom.com/ru/demo','x-default':'https://restaurantdom.com/demo'});
});
test('retired public features and old Polish route folders stay absent from source, localized output and navigation',()=>{
  for(const locale of ['en','pl','ru']){
    for(const directory of ['blog','[id]','kuchnia','dlafirm','cennik','polityka-prywatnosci','regulamin','home/kuchnia','home/magazyn','home/personel','demo/kuchnia_demo','demo/magazyn_demo','demo/personel_demo','demo/panel_demo']){
      const target=`app/${locale}/${directory}`;
      assert.ok(!fs.existsSync(target)||fs.readdirSync(target).length===0,target);
    }
    for(const file of [`app/${locale}/B2BLandingClient.tsx`,`app/${locale}/pricing/page.tsx`])assert.ok(!fs.readFileSync(file,'utf8').includes('href="/blog"'));
    for(const page of ['pricing','privacy-policy','terms','demo/panel','demo/kitchen','demo/inventory','demo/staff','home/panel','home/kitchen','home/inventory','home/staff']){
      assert.ok(fs.existsSync(`app/${locale}/${page}/page.tsx`),`app/${locale}/${page}/page.tsx`);
    }
  }
});
test('all extracted presentation messages have English, Polish and Russian translations',()=>{
  const extracted=JSON.parse(fs.readFileSync('i18n/extracted.json'));
  const en=JSON.parse(fs.readFileSync('i18n/en.json')),pl=JSON.parse(fs.readFileSync('i18n/pl.json')),ru=JSON.parse(fs.readFileSync('i18n/ru.json'));
  assert.deepEqual(Object.keys(en).sort(),Object.keys(pl).sort());assert.deepEqual(Object.keys(ru).sort(),Object.keys(pl).sort());
  for(const {id,text} of extracted){if(id===1105)continue;assert.ok(en[text],text);assert.equal(pl[text],text);assert.ok(ru[text],text);}
});
test('all language variants preserve prices, shared payment links, database API paths and original CSS',()=>{
  const original=fs.readFileSync('template/app/pricing/page.tsx','utf8');
  const payment=original.match(/https:\/\/buy\.stripe\.com\/\w+/)[0];
  for(const locale of ['en','pl','ru']){
    assert.ok(fs.readFileSync(`app/${locale}/pricing/page.tsx`,'utf8').includes(payment));
    assert.ok(fs.readFileSync(`app/${locale}/home/HomeClient.tsx`,'utf8').includes("'/api/uploads'"));
    assert.equal(fs.readFileSync(`app/${locale}/landing.css`,'utf8'),fs.readFileSync('template/app/landing.css','utf8'));
  }
});

test('dynamic service messages, units, chart series names and key UI regressions stay localized across EN, PL and RU',()=>{
  const {translate}=load('i18n/translate.ts',{'./service-messages.json':{default:JSON.parse(fs.readFileSync('i18n/service-messages.json','utf8'))}});
  const {unitShort,measureLabel}=load('i18n/units.ts');
  assert.equal(translate('Wiersz 4: brak kwoty brutto.','en'),'Row 4: missing gross amount.');
  assert.equal(translate('Wiersz 4: brak kwoty brutto.','ru'),'Строка 4: нет суммы с налогом.');
  assert.equal(translate('Usługa AI jest niedostępna (503). Spróbuj ponownie.','en'),'AI service is unavailable (503). Try again.');
  assert.equal(translate('Usługa AI jest niedostępna (503). Spróbuj ponownie.','ru'),'Сервис ИИ недоступен (503). Попробуйте снова.');
  assert.equal(translate('5 wierszy ma daty poza wybranym miesiącem; nie wliczono ich do tego raportu.','en'),'5 rows have dates outside the selected month and were excluded from this report.');
  assert.equal(translate('5 wierszy ma daty poza wybranym miesiącem; nie wliczono ich do tego raportu.','ru'),'5 строк содержат даты вне выбранного месяца и не включены в этот отчёт.');
  assert.equal(unitShort('szt','en'),'pcs');
  assert.equal(unitShort('szt','pl'),'szt.');
  assert.equal(unitShort('szt','ru'),'шт.');
  assert.equal(measureLabel('kg','en'),'kilogram');
  assert.equal(measureLabel('kg','ru'),'килограмм');
  for(const locale of ['en','ru']){
    const reportView=fs.readFileSync(`app/${locale}/home/panel/ReportView.tsx`,'utf8');
    assert.ok(reportView.includes('dataKey="value"'),`${locale} ReportView dataKey`);
    const demoPanel=fs.readFileSync(`app/${locale}/demo/panel/DemoPanelClient.tsx`,'utf8');
    assert.ok(demoPanel.includes(`@/app/${locale}/home/panel/ReportView`),`${locale} DemoPanelClient reuses localized ReportView`);
    assert.ok(!fs.readFileSync(`app/${locale}/home/inventory/InventoryClient.tsx`,'utf8').includes('Zakup / dostawa'),`${locale} InventoryClient`);
    assert.ok(!fs.readFileSync(`app/${locale}/home/staff/ShiftEditor.tsx`,'utf8').includes("'Sb'"),`${locale} ShiftEditor`);
    assert.ok(!fs.readFileSync(`app/${locale}/home/kitchen/KitchenClient.tsx`,'utf8').includes('(szacowana cena)'),`${locale} KitchenClient`);
  }
  assert.ok(!fs.readFileSync('app/pl/home/panel/ReportView.tsx','utf8').includes('podatku podatek'));
});

test('rebrand to Restaurant Dom leaves no old brand references in app, components, or localized output',()=>{
  const targets=['components/RootHtmlShell.tsx','app/en/layout.tsx','app/pl/layout.tsx','app/ru/layout.tsx','app/manifest.ts','app/opengraph-image.tsx','components/WorkspaceShell.tsx','components/LanguageSelector.tsx','components/RegionalSettings.tsx','middleware.ts','app/auth/callback/route.ts','app/api/stripe/checkout/route.ts','app/api/stripe/portal/route.ts','i18n/en.json','i18n/pl.json','i18n/ru.json','i18n/service-messages.json'];
  for(const locale of ['en','pl','ru']){
    targets.push(`app/${locale}/page.tsx`,`app/${locale}/B2BLandingClient.tsx`,`app/${locale}/pricing/page.tsx`,`app/${locale}/pricing/layout.tsx`,`app/${locale}/demo/page.tsx`,`app/${locale}/login/layout.tsx`,`localized/${locale}/components/LandingNav.tsx`,`localized/${locale}/components/demo/DemoExperience.tsx`);
  }
  for(const file of targets){
    const content=fs.readFileSync(file,'utf8');
    assert.ok(!/alxorithm/i.test(content),`old brand found in ${file}`);
  }
  assert.ok(fs.readFileSync('components/RootHtmlShell.tsx','utf8').includes('Restaurant Dom'));
  assert.ok(fs.readFileSync('components/WorkspaceShell.tsx','utf8').includes('Restaurant Dom'));
  assert.ok(fs.readFileSync('app/opengraph-image.tsx','utf8').includes('Restaurant Dom'));
});
