const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const html=fs.readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8'),js=html.match(/<script>([\s\S]*?)<\/script>/)[1];
class Node {
 constructor(tag='div'){this.tagName=tag;this.children=[];this.style={};this.dataset={};this.value='';this.textContent='';this._listeners={};this.classList={add(){},remove(){},toggle(){}};}
 addEventListener(name,fn){this._listeners[name]=fn;}
 append(...items){this.children.push(...items);}
 replaceChildren(...items){this.children=items;}
 setAttribute(k,v){this[k]=v;}
 querySelector(){return this.children.find(c=>c.tagName==='input'&&c.type==='text');}
 get lastChild(){return this.children.at(-1);}
 showModal(){this.open=true;} close(){this.open=false;} focus(){}
}
const elements=new Map();let saved={};
const context=vm.createContext({console,crypto:require('node:crypto').webcrypto,document:{getElementById(id){if(!elements.has(id))elements.set(id,new Node());return elements.get(id)},createElement(tag){return new Node(tag)},querySelectorAll(){return []}},localStorage:{getItem:k=>saved[k]??null,setItem:(k,v)=>saved[k]=v},window:{addEventListener(){}},setTimeout:()=>0,clearTimeout(){},confirm:()=>true});
vm.runInContext(js,context);
const run=code=>vm.runInContext(code,context);
assert.equal(run('active().stages.length'),3);
assert.equal(run('presets.length'),6);
assert.equal(run("update(d=>{const b=boardIn(d);b.tasks.push({id:'test',title:'<img src=x onerror=alert(1)>',notes:'hello',tags:'sample',priority:'High',due:'2020-01-01',stageId:b.stages[0].id})})"),true);
assert.equal(run('active().tasks.length'),1);assert.equal(run('late(active().tasks[0],active())'),true);
assert.ok(saved['kanbanpocket.offline.v1']);
run("moveTask('test',active().stages.at(-1).id)");
assert.equal(run('isDone(active().tasks[0],active())'),true);
assert.equal(run('late(active().tasks[0],active())'),false);
run("update(d=>boardIn(d).stages.at(-1).name='Delivered')");
assert.equal(run('isDone(active().tasks[0],active())'),true);
assert.equal(run("update(d=>{boardIn(d).stages.pop()})"),false); // orphan task rejected
assert.equal(run("update(d=>{const b=boardIn(d);b.tasks[0].stageId=b.stages[0].id;b.stages.pop()})"),true);
assert.equal(run('active().stages.length'),2);
assert.equal(run("update(d=>d.templates.push({id:uid(),name:'Custom',stages:[{id:uid(),name:'Queue'},{id:uid(),name:'Review'},{id:uid(),name:'Done'}]}))"),true);
assert.equal(run("update(d=>{const b=createBoard('New',d.templates[0]);d.boards.push(b);d.activeBoard=b.id})"),true);
assert.equal(run('active().stages[1].name'),'Review');
assert.equal(run("update(d=>{d.templates[0].stages[1].name='Changed'})"),true);
assert.equal(run('active().stages[1].name'),'Review');
assert.throws(()=>run("validateWorkspace({version:2,boards:[],templates:[]})"),/Unsupported/);
assert.throws(()=>run("validateStages([{id:'x',name:'one'},{id:'x',name:'two'}])"),/Duplicate/);
assert.throws(()=>run("validateStages([{id:'x',name:'one'},{id:'y',name:'ONE'}])"),/unique/);
assert.equal(run("JSON.stringify(validateWorkspace(JSON.parse(localStorage.getItem(KEY))))===JSON.stringify(state)"),true);
assert.equal(run("update(d=>boardIn(d).tasks.push({id:'t',title:'bad',notes:'',tags:'',priority:'Unknown',due:'',stageId:boardIn(d).stages[0].id}))"),false);
assert.equal(run("update(d=>boardIn(d).tasks.push({id:'t',title:'bad',notes:'',tags:'',priority:'Low',due:'2025-02-31',stageId:boardIn(d).stages[0].id}))"),false);
assert.ok(!js.includes('.innerHTML'));assert.ok(!js.includes('fetch('));assert.ok(html.includes("connect-src 'none'"));
console.log('PASS: parsing, initial render with DOM stubs, task creation, save, movement, completion, overdue, rename, orphan rejection, migration, reusable template snapshots, backup roundtrip, invalid data rejection, safe text rendering and no fetch.');

// Existing v1 data is upgraded with empty checklists and manual sort.
const check=code=>assert.equal(run(code),true);
check(`(()=>{const old=initial();delete old.boards[0].sort;old.boards[0].tasks=[{id:'legacy',title:'Legacy',notes:'',tags:'',priority:'Low',due:'',stageId:old.boards[0].stages[0].id}];const upgraded=validateWorkspace(old);return upgraded.boards[0].sort==='manual'&&upgraded.boards[0].tasks[0].checklist.length===0;})()`);
check(`update(d=>{const b=boardIn(d);b.tasks=['Beta','Alpha','Gamma'].map((title,i)=>({id:'order-'+i,title,notes:'',tags:'',priority:['Low','High','Medium'][i],due:['','2027-02-01','2027-01-01'][i],stageId:b.stages[0].id,checklist:i===0?[{id:'item-1',text:'Review <script> safely',done:true},{id:'item-2',text:'Test',done:false}]:[]}))})`);
check(`active().tasks[0].checklist[0].done&&active().tasks[0].checklist[1].done===false`);
check(`sortedTasks(active().tasks,'priority').map(t=>t.title).join(',')==='Alpha,Gamma,Beta'`);
check(`sortedTasks(active().tasks,'due').map(t=>t.title).join(',')==='Gamma,Alpha,Beta'`);
check(`sortedTasks(active().tasks,'title').map(t=>t.title).join(',')==='Alpha,Beta,Gamma'`);
check(`active().tasks.map(t=>t.title).join(',')==='Beta,Alpha,Gamma'`);
check(`moveTask('order-2',active().stages[0].id,'order-0',false,true)`);
check(`active().tasks.map(t=>t.title).join(',')==='Gamma,Beta,Alpha'`);
check(`moveTask('order-2',active().stages[0].id,'order-1',true,true)`);
check(`active().tasks.map(t=>t.title).join(',')==='Beta,Alpha,Gamma'`);
check(`moveTask('order-0',active().stages[1].id)`);
check(`active().tasks.find(t=>t.id==='order-0').checklist.length===2`);
check(`update(d=>boardIn(d).sort='priority')`);
assert.equal(run(`moveTask('order-1',active().stages[0].id,'order-2',true,true)`),false);
check(`moveTask('order-0',active().stages[0].id)`);
check(`JSON.stringify(validateWorkspace(JSON.parse(localStorage.getItem(KEY))))===JSON.stringify(state)`);
assert.throws(()=>run(`validateChecklist([{id:'x',text:'bad',done:'yes'}])`),/completion/);
assert.throws(()=>run(`validateChecklist([{id:'x',text:'one',done:true},{id:'x',text:'two',done:false}])`),/Duplicate/);
assert.throws(()=>run(`validateChecklist([{id:'x',text:'  ',done:false}])`),/Invalid text/);
assert.throws(()=>run(`validateChecklist(Array(101).fill({id:'x',text:'too many',done:false}))`),/too many/);
assert.equal(run(`update(d=>boardIn(d).sort='invalid')`),false);
// View is read-only: disabled checkbox controls, no save action.
run(`viewTask(active().tasks.find(t=>t.id==='order-0'))`);
assert.equal(run(`modal.children[0].children[1].children.find(n=>n.className==='checklist-items').children[0].children[0].disabled`),true);
assert.equal(run(`modal.children[0].children[1].children.find(n=>n.className==='checklist-items').children[0].children[0].checked`),true);
run(`modal.close();taskDialog(active().tasks.find(t=>t.id==='order-0'))`);
check(`modal.children[0].children.find(n=>n.className==='checklist-editor').children[2].children.length===2`);
console.log('PASS: legacy upgrade, checklist validation/persistence, sorting without mutation, ordering, stage movement, read-only view and checklist editor rendering.');
