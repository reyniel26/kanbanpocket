const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
 const browser = await chromium.launch({
  ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}),
  args: ['--no-sandbox']
 });
 try {
  const page = await browser.newPage({viewport:{width:1280,height:900}});
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  const url = pathToFileURL(path.join(__dirname,'../index.html')).href;
  await page.goto(url);
  // Seed legacy data with no checklist or sort fields.
  await page.evaluate(() => {
   const old = initial(), b = old.boards[0];
   delete b.sort;delete old.tagLibrary;
   b.tasks = ['Beta','Alpha','Gamma'].map((title,i)=>({
    id:'legacy-'+i,title,notes:'',tags:i===1?'Client, Urgent':'',priority:['Low','High','Medium'][i],
    due:['','2027-02-01','2027-01-01'][i],stageId:b.stages[0].id
   }));
   localStorage.setItem(KEY,JSON.stringify(old));
  });
  await page.reload();
  const first = page.locator('.column').first();
  const titles = () => first.locator('.task-title').allTextContents();
  assert.deepEqual(await titles(),['Beta','Alpha','Gamma']);
  assert.equal(await page.evaluate(()=>active().tasks.every(t=>t.checklist.length===0)),true);
  await page.getByRole('button',{name:'Edit Beta',exact:true}).click();
  await page.getByRole('button',{name:'Add checklist item'}).click();
  await page.getByRole('textbox',{name:'Checklist item 1',exact:true}).fill('Review <script> safely');
  await page.getByRole('button',{name:'Add checklist item'}).click();
  await page.getByRole('textbox',{name:'Checklist item 2',exact:true}).fill('Deploy');
  await page.getByRole('checkbox',{name:'Complete checklist item 1'}).check();
  await page.getByRole('button',{name:'Save changes'}).click();
  assert.equal(await page.getByText('1 of 2 checklist items complete').count(),1);
  await page.getByRole('button',{name:'View Beta',exact:true}).click();
  assert.equal(await page.getByRole('dialog').getByText('Review <script> safely',{exact:true}).count(),1);
  const complete = page.getByRole('dialog').getByRole('checkbox').first();
  assert.equal(await complete.isChecked(),true);
  await complete.uncheck();
  assert.equal(await page.getByRole('dialog').getByText('0 of 2 checklist items complete').count(),1);
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem(KEY)).boards[0].tasks[0].checklist[0].done),false);
  await complete.check();
  assert.equal(await page.getByRole('dialog').getByText('1 of 2 checklist items complete').count(),1);
  await page.getByRole('button',{name:'Edit task',exact:true}).click();
  assert.equal(await page.getByRole('checkbox',{name:'Complete checklist item 1'}).isChecked(),true);
  await page.getByRole('button',{name:'Cancel',exact:true}).click();
  await page.getByRole('button',{name:'View Beta',exact:true}).click();
  await page.getByRole('button',{name:'Close',exact:true}).last().click();
  await page.getByRole('button',{name:'Edit Beta',exact:true}).click();
  const tags = page.getByRole('textbox',{name:'Tags',exact:true});
  await tags.fill('cli');
  await page.getByRole('button',{name:'Use tag Client',exact:true}).click();
  await tags.fill('Urg');
  await page.getByRole('button',{name:'Use tag Urgent',exact:true}).click();
  await tags.fill('Custom');
  await tags.press('Enter');
  await tags.fill('client');
  await tags.press('Enter');
  assert.equal(await page.locator('.tag-selected').count(),3);
  await page.getByRole('button',{name:'Save changes',exact:true}).click();
  assert.equal(await first.locator('.task').first().getByText('Custom',{exact:true}).count(),1);
  await page.reload();
  await page.getByRole('button',{name:'Edit Gamma',exact:true}).click();
  await tags.fill('Cus');
  assert.equal(await page.getByRole('button',{name:'Use tag Custom',exact:true}).count(),1);
  await page.getByRole('button',{name:'Cancel',exact:true}).click();
  await page.getByRole('button',{name:'Move Gamma up',exact:true}).click();
  assert.deepEqual(await titles(),['Beta','Gamma','Alpha']);
  await first.locator('.task').last().dragTo(first.locator('.task').first(),{targetPosition:{x:40,y:8}});
  assert.deepEqual(await titles(),['Alpha','Beta','Gamma']);
  const sort = page.getByRole('combobox',{name:'Sort tasks'});
  await sort.selectOption('priority');
  assert.deepEqual(await titles(),['Alpha','Gamma','Beta']);
  await sort.selectOption('due');
  assert.deepEqual(await titles(),['Gamma','Alpha','Beta']);
  await sort.selectOption('title');
  assert.deepEqual(await titles(),['Alpha','Beta','Gamma']);
  await page.reload();
  assert.equal(await sort.inputValue(),'title');
  await sort.selectOption('manual');
  assert.deepEqual(await titles(),['Alpha','Beta','Gamma']);
  await page.getByRole('searchbox').fill('Review <script>');
  assert.deepEqual(await titles(),['Beta']);
  await page.getByRole('button',{name:'Clear filters'}).click();
  // Cross-column move even with unfinished checklist.
  await first.locator('.task').filter({hasText:'Beta'}).dragTo(page.locator('.column').nth(1).locator('.empty'));
  assert.deepEqual(await page.locator('.column').nth(1).locator('.task-title').allTextContents(),['Beta']);
  await page.getByRole('button',{name:'Edit Beta',exact:true}).click();
  await page.getByRole('button',{name:'Remove checklist item 2'}).click();
  await page.getByRole('button',{name:'Save changes'}).click();
  await page.reload();
  assert.equal(await page.getByText('1 of 1 checklist items complete').count(),1);
  const roundtrip = await page.evaluate(()=>JSON.stringify(validateWorkspace(JSON.parse(JSON.stringify(state))))===JSON.stringify(state));
  assert.equal(roundtrip,true);
  assert.equal(await page.evaluate(()=>{
   try {validateChecklist([{id:'x',text:'Invalid',done:'yes'}]);return false;} catch {return true;}
  }),true);
  // Sort must not overwrite manual order or permit same-stage reorder while sorted.
  await sort.selectOption('title');
  assert.equal(await page.getByRole('button',{name:'Move Alpha up',exact:true}).count(),0);
  // Create a reusable task template, apply it to a task, and duplicate that task.
  await page.locator('#taskTemplates').click();
  await page.getByRole('button',{name:'New task template'}).click();
  await page.getByRole('textbox',{name:'Template name',exact:true}).fill('Pipeline review');
  await page.getByRole('textbox',{name:'Title format',exact:true}).fill('Review [pipeline]');
  await page.getByRole('textbox',{name:'Notes format',exact:true}).fill('Goal:\nContext:');
  await page.getByRole('button',{name:'Add checklist item'}).click();
  await page.getByRole('textbox',{name:'Checklist item 1',exact:true}).fill('Verify records');
  await page.getByRole('button',{name:'Save task template',exact:true}).click();
  await page.reload();
  await page.locator('#newTask').click();
  await page.getByRole('combobox',{name:'Task template (optional)'}).selectOption({label:'Pipeline review'});
  assert.equal(await page.getByRole('textbox',{name:'Task title',exact:true}).inputValue(),'Review [pipeline]');
  assert.equal(await page.getByRole('textbox',{name:'Notes',exact:true}).inputValue(),'Goal:\nContext:');
  assert.equal(await page.getByRole('textbox',{name:'Checklist item 1',exact:true}).inputValue(),'Verify records');
  assert.equal(await page.getByRole('checkbox',{name:'Complete checklist item 1'}).isChecked(),false);
  await page.getByRole('textbox',{name:'Task title',exact:true}).fill('Review ETL');
  await page.getByRole('checkbox',{name:'Complete checklist item 1'}).check();
  await page.getByRole('button',{name:'Create task',exact:true}).click();
  await page.getByRole('button',{name:'View Review ETL',exact:true}).click();
  await page.getByRole('button',{name:'Duplicate task',exact:true}).click();
  assert.equal(await page.getByRole('textbox',{name:'Task title',exact:true}).inputValue(),'Review ETL (copy)');
  assert.equal(await page.getByRole('checkbox',{name:'Complete checklist item 1'}).isChecked(),false);
  await page.getByRole('button',{name:'Create task',exact:true}).click();
  await page.reload();
  assert.equal(await page.getByRole('button',{name:'View Review ETL (copy)',exact:true}).count(),1);
  await page.getByRole('button',{name:'Duplicate Review ETL',exact:true}).click();
  await page.getByRole('button',{name:'Cancel',exact:true}).click();
  assert.equal(await page.getByRole('button',{name:'View Review ETL (copy)',exact:true}).count(),1);
  await page.getByRole('button',{name:'View Review ETL',exact:true}).click();
  await page.getByRole('button',{name:'Save as task template',exact:true}).click();
  await page.getByRole('textbox',{name:'Template name',exact:true}).fill('From ETL task');
  await page.getByRole('button',{name:'Save task template',exact:true}).click();
  await page.locator('#taskTemplates').click();
  const templateCard=page.getByRole('dialog').locator('.template-card').filter({hasText:'Pipeline review'});
  await templateCard.getByRole('button',{name:'Edit',exact:true}).click();
  await page.getByRole('textbox',{name:'Title format',exact:true}).fill('Updated format');
  await page.getByRole('button',{name:'Save task template',exact:true}).click();
  await page.locator('#taskTemplates').click();
  page.once('dialog',dialog=>dialog.accept());
  await templateCard.getByRole('button',{name:'Delete',exact:true}).click();
  assert.equal(await templateCard.count(),0);
  await page.getByRole('button',{name:'Close',exact:true}).click();
  assert.equal(await page.getByRole('button',{name:'View Review ETL',exact:true}).count(),1);
  assert.deepEqual(errors,[]);
  console.log('PASS: legacy data, checklist add/check/remove, checklist autosave, reusable tags, manual arrows and drag, cross-stage drag, all sorts, search, reload, roundtrip, validation, task templates, duplication, no runtime errors.');
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
