const {test}=require('node:test'),assert=require('node:assert/strict');
const {NextRequest}=require('next/server');const {createHash}=require('node:crypto');
const {load,database}=require('./helpers/ts-loader.cjs');
const {fields}=load('utils/panel/types.ts');
test('monthly route reuses stored results, isolates months, rejects stale edits, and only maps on request',async()=>{
  let user={id:'owner'},subscribed=true,mappingCalls=0;
  const mapping={lineFile:'transactions',join:null,fields:Object.fromEntries(fields.map(f=>[f,null])),moneyMode:'line',tipMode:'line',dateFormat:'iso'};
  mapping.fields.product_name={file:'transactions',column:'Name'};mapping.fields.gross={file:'transactions',column:'Gross'};
  const csv='Name,Gross,Date\nSoup,10,2026-08-01\nSoup,20,2026-08-02';const sha256=createHash('sha256').update(csv).digest('hex');
  const row={user_id:'owner',period:'2026-03',revision:'v1',files:{transactions:{path:'owner/t.csv',sha256},products:{path:'owner/p.csv',sha256}},mapping:null,report:null};
  const tables={panel_months:[row,{...row,period:'2026-04',revision:'v2',files:{}}]};
  const db=database(tables);db.auth={getUser:async()=>({data:{user}})};db.storage={from:()=>({download:async()=>({data:new Blob([csv]),error:null})})};
  const api=load('app/api/panel/[period]/route.ts',{'@/utils/supabase/server':{createClient:async()=>db},'@/utils/supabase/subscription':{isSubscriber:async()=>subscribed},'@/utils/panel/gemini':{mapWithGemini:async()=>{mappingCalls++;return mapping;}}});
  const ctx=period=>({params:Promise.resolve({period})});const req=(body)=>new NextRequest('http://localhost/api/panel/2026-03',{method:'POST',body:JSON.stringify(body)});
  assert.equal((await api.GET(req({}),ctx('2028-01'))).status,400);
  subscribed=false;assert.equal((await api.GET(req({}),ctx('2026-03'))).status,403);subscribed=true;
  const data=await (await api.GET(req({}),ctx('2026-03'))).json();assert.equal(data.month.report,null);assert.equal(mappingCalls,0);
  assert.equal((await api.POST(req({action:'map',revision:'old'}),ctx('2026-03'))).status,409);
  assert.equal((await api.POST(req({action:'map',revision:'v1'}),ctx('2026-03'))).status,200);assert.equal(mappingCalls,1);
  await api.POST(req({action:'map',revision:'v1'}),ctx('2026-03'));assert.equal(mappingCalls,1);
  assert.equal((await api.POST(req({action:'calculate',revision:'v1',mapping}),ctx('2026-03'))).status,200);assert.equal(row.report.totals.gross,30);assert.equal(row.report_revision,'v1');
  const cached=await (await api.POST(req({action:'calculate',revision:'v1',mapping}),ctx('2026-03'))).json();assert.equal(cached.cached,true);
  assert.equal((await (await api.GET(req({}),ctx('2026-04'))).json()).month.report,null);
  row.period='2026-10';row.report_revision=null;mapping.fields.date={file:'transactions',column:'Date'};
  const failed=await api.POST(req({action:'calculate',revision:'v1',mapping}),ctx('2026-10'));
  assert.equal(failed.status,422);const details=await failed.json();assert.equal(details.code,'NO_SALES_IN_PERIOD');assert.deepEqual(details.availablePeriods,[{period:'2026-08',rows:2}]);
  assert.equal(row.lease_until,null);assert.equal(row.status,'error');assert.equal(row.report_revision,null);assert.ok(row.files.transactions);assert.equal(mappingCalls,1);
  row.period='2026-08';assert.equal((await api.POST(req({action:'calculate',revision:'v1',mapping}),ctx('2026-08'))).status,200);assert.equal(row.report.totals.gross,30);
  assert.equal((await api.POST(req({action:'remap',revision:'v1',mapping}),ctx('2026-08'))).status,200);assert.equal(mappingCalls,2);assert.equal(row.report_revision,null);assert.equal(row.status,'mapped');
  user=null;assert.equal((await api.GET(req({}),ctx('2026-03'))).status,401);
});

test('monthly route PATCH saves manual bills alongside the analysis and validates inputs',async()=>{
  let user={id:'owner'},subscribed=true;
  const row={user_id:'owner',period:'2026-08',revision:'v1',files:{},bills:{},mapping:null,report:{version:1,period:'2026-08'}};
  const db=database({panel_months:[row]});db.auth={getUser:async()=>({data:{user}})};
  const api=load('app/api/panel/[period]/route.ts',{'@/utils/supabase/server':{createClient:async()=>db},'@/utils/supabase/subscription':{isSubscriber:async()=>subscribed}});
  const ctx=period=>({params:Promise.resolve({period})});
  const patch=(body)=>new NextRequest('http://localhost/api/panel/2026-08',{method:'PATCH',body:JSON.stringify(body)});
  const get=()=>new NextRequest('http://localhost/api/panel/2026-08',{method:'GET'});

  const saved=await api.PATCH(patch({bills:{electricity:420.5,water_sewer:115,gas:230.75,trash_recycling:85,other:{name:'Internet',amount:60},include_in_revenue:true,ignored:999}}),ctx('2026-08'));
  assert.equal(saved.status,200);
  const savedJson=await saved.json();
  assert.deepEqual(savedJson.bills,{electricity:420.5,water_sewer:115,gas:230.75,trash_recycling:85,other:{name:'Internet',amount:60},include_in_revenue:true});
  assert.deepEqual(row.bills,savedJson.bills);
  const {sumBills}=load('utils/panel/bills.ts');
  assert.equal(sumBills(savedJson.bills),911.25);

  const loaded=await (await api.GET(get(),ctx('2026-08'))).json();
  assert.deepEqual(loaded.month.bills,savedJson.bills);

  const cleared=await api.PATCH(patch({bills:{electricity:null,other:{name:'  ',amount:null}}}),ctx('2026-08'));
  assert.equal(cleared.status,200);
  assert.deepEqual((await cleared.json()).bills,{});

  assert.equal((await api.PATCH(patch({bills:{electricity:-5}}),ctx('2026-08'))).status,400);
  assert.equal((await api.PATCH(patch({bills:{gas:'bad'}}),ctx('2026-08'))).status,400);
  assert.equal((await api.PATCH(patch({bills:{electricity:10}}),ctx('2026-09'))).status,404);
  subscribed=false;assert.equal((await api.PATCH(patch({bills:{electricity:10}}),ctx('2026-08'))).status,403);
  user=null;assert.equal((await api.PATCH(patch({bills:{electricity:10}}),ctx('2026-08'))).status,401);
});
