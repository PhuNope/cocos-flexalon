'use strict';
// Real LayoutBase + FlexibleLayout + Component + manager and scene script.
// Mock only Cocos primitives and unrelated runtime components.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const ts = require('typescript');
const root = path.resolve(__dirname, '..');
const E = {CHILD_ADDED:'add',CHILD_REMOVED:'remove',CHILDREN_ORDER_CHANGED:'order',
 SIZE_CHANGED:'size',ANCHOR_CHANGED:'anchor',TRANSFORM_CHANGED:'transform',
 ACTIVE_CHANGED:'active',ACTIVE_IN_HIERARCHY_CHANGED:'hierarchy',
 COMPONENT_ADDED:'component-add',COMPONENT_REMOVED:'component-remove'};
class Vec3 {
 constructor(x=0,y=0,z=0){Object.assign(this,{x,y,z});}
 clone(){return new Vec3(this.x,this.y,this.z);}
 set(x,y,z){Object.assign(this,typeof x==='object'?x:{x,y,z});return this;}
 add(v){this.x+=v.x;this.y+=v.y;this.z+=v.z;return this;}
}
class Quat {
 constructor(){Object.assign(this,{x:0,y:0,z:0,w:1});}
 clone(){return Object.assign(new Quat(),this);}
 static fromEuler(out,x,y,z){Object.assign(out,{x,y,z});return out;}
 static equals(a,b){return a.x===b.x&&a.y===b.y&&a.z===b.z&&a.w===b.w;}
}
class Component {
 constructor(){this.node=null;this.enabled=true;}
 get enabledInHierarchy(){return this.enabled&&!!this.node?.activeInHierarchy;}
}
class Node {
 static EventType=E;static TransformBit={POSITION:1,ROTATION:2,SCALE:4};
 constructor(name='node'){
  Object.assign(this,{name,parent:null,children:[],components:[],listeners:new Map(),
    active:true,hideFlags:0,position:new Vec3(),scale:new Vec3(1,1,1),rotation:new Quat()});
 }
 get activeInHierarchy(){return this.active&&(!this.parent||this.parent.activeInHierarchy);}
 addComponent(C){const c=new C();c.node=this;this.components.push(c);this.emit(E.COMPONENT_ADDED,c);return c;}
 getComponents(C){return typeof C==='string'?[]:this.components.filter(c=>c instanceof C);}
 getComponent(C){return this.getComponents(C)[0]||null;}
 on(type,fn,ctx){const a=this.listeners.get(type)||[];a.push([fn,ctx]);this.listeners.set(type,a);}
 off(type,fn,ctx){this.listeners.set(type,(this.listeners.get(type)||[]).filter(v=>v[0]!==fn||v[1]!==ctx));}
 emit(type,...args){for(const [fn,ctx] of [...(this.listeners.get(type)||[])])fn.apply(ctx,args);}
 add(child){if(child.parent){const old=child.parent;old.children.splice(old.children.indexOf(child),1);child.parent=null;old.emit(E.CHILD_REMOVED,child);}
  child.parent=this;this.children.push(child);this.emit(E.CHILD_ADDED,child);return child;}
 setActive(active){this.active=active;this.emit(E.ACTIVE_CHANGED);}
 setPosition(p){this.position.set(p);this.emit(E.TRANSFORM_CHANGED,Node.TransformBit.POSITION);}
 setScale(p){this.scale.set(p);this.emit(E.TRANSFORM_CHANGED,Node.TransformBit.SCALE);}
 setRotation(q){this.rotation=q.clone();this.emit(E.TRANSFORM_CHANGED,Node.TransformBit.ROTATION);}
}
class UITransform extends Component {
 constructor(){super();this.width=100;this.height=100;this.anchorX=.5;this.anchorY=.5;}
 setContentSize(w,h){if(w===this.width&&h===this.height)return;this.width=w;this.height=h;this.node.emit(E.SIZE_CHANGED);}
}
const dec={ccclass:()=>C=>C,property:()=>()=>{},executeInEditMode:C=>C,menu:()=>C=>C,requireComponent:()=>C=>C};
let sceneRoot=null;
const cc={_decorator:dec,Component,Node,UITransform,Vec3,Quat,Enum:x=>x,
 CCObject:{Flags:{DontSave:1}},director:{getScene:()=>sceneRoot},js:{getClassName:c=>c instanceof FlexalonObject?'Flexalon.FlexalonObject':'Flexalon.FlexalonFlexibleLayout'}};
function compile(relative,mocks={}){
 const file=path.join(root,relative);
 const output=ts.transpileModule(fs.readFileSync(file,'utf8'),{fileName:file,compilerOptions:{
  target:ts.ScriptTarget.ES2020,module:ts.ModuleKind.CommonJS,experimentalDecorators:true}}).outputText;
 const m=new Module(file,module);m.filename=file;m.paths=Module._nodeModulePaths(path.dirname(file));
 const native=m.require.bind(m);m.require=id=>id==='cc'?cc:Object.hasOwn(mocks,id)?mocks[id]:native(id);
 m._compile(output,file);return m.exports;
}
const comp=compile('assets/flexalon/Core/FlexalonComponent.ts');
const {FlexalonComponent}=comp;
const types=compile('assets/flexalon/Core/FlexalonTypes.ts');
const {SizeType,FitMode,Direction}=types;
class FlexalonObject extends FlexalonComponent {
 constructor(){super();this.widthType=SizeType.Component;this.heightType=SizeType.Component;this.depthType=SizeType.Component;
  this.skipLayout=false;this.preserveUIContentSize=false;this.fitMode=FitMode.None;
  this.offset=new Vec3();this.rotationOffset=new Vec3();this.scaleMultiplier=new Vec3(1,1,1);
  this.minSize=new Vec3();this.maxSize=new Vec3();this.size=new Vec3(100,100,1);}
 typeForAxis(i){return [this.widthType,this.heightType,this.depthType][i];}
 clampSize(i,v){return Math.max(0,v);}
 fixed(i){return [this.size.x,this.size.y,this.size.z][i];}
 fraction(){return 1;}
 GetFitSourceSize(){return 0;}
 SyncFixedUIContentSize(){}
}
class Curve extends FlexalonComponent{constructor(){super();this.ignoreParentLayout=false;}}
class Drag extends FlexalonComponent{constructor(){super();this._dragging=false;}get IsDragging(){return this._dragging;}}
const math={VecApproximately:(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y)+Math.abs(a.z-b.z)<1e-6};
const base=compile('assets/flexalon/Core/FlexalonLayoutBase.ts',{
 './FlexalonComponent':comp,'./FlexalonObject':{FlexalonObject},'./FlexalonResult':{FlexalonResult:class{}},
 './FlexalonTypes':types,'./FlexalonAdapter':{defaultAdapter:{measure:n=>{const ui=n.getComponent(UITransform);return new Vec3(ui?.width??1,ui?.height??1,1);}}},
 './FlexalonMath':{FlexalonMath:math},'./FlexalonModifier':{},
 '../Animators/FlexalonLerpAnimator':{FlexalonLerpAnimator:class{}},
 '../Animators/FlexalonCurveAnimator':{FlexalonCurveAnimator:Curve},
 '../Interaction/FlexalonInteractable':{FlexalonInteractable:Drag},'./FlexalonGizmos':{}
});
const {LayoutBase}=base;
const {FlexalonFlexibleLayout}=compile('assets/flexalon/Layouts/FlexalonFlexibleLayout.ts',{
 '../Core/FlexalonObject':{FlexalonObject},'../Core/FlexalonLayoutBase':base,'../Core/FlexalonTypes':types
});
class CountingLayout extends FlexalonFlexibleLayout{
 constructor(){super();this._runs=0;this._sizes=[];this._invalidateOnce=false;}
 arrangeChildren(size){this._runs++;this._sizes.push(size.clone());super.arrangeChildren(size);
  if(this._invalidateOnce){this._invalidateOnce=false;this.MarkDirty();}}
}
function ui(parent,name,w=100,h=100){
 const node=new Node(name);if(parent)parent.add(node);node.addComponent(UITransform).setContentSize(w,h);
 return node;
}
function object(node,width=SizeType.Component,height=SizeType.Component){
 const o=node.addComponent(FlexalonObject);o.widthType=width;o.heightType=height;return o;
}
function layout(node){const l=node.addComponent(CountingLayout);l.direction=Direction.NegativeY;l.onEnable();return l;}
function tick(...layouts){for(const l of layouts)if(l.enabledInHierarchy)l.lateUpdate();}
function settle(...layouts){for(let i=0;i<5;i++)tick(...layouts);}
function stable(...layouts){settle(...layouts);const before=layouts.map(l=>l._runs);
 for(let i=0;i<10;i++)tick(...layouts);
 assert.deepEqual(layouts.map(l=>l._runs),before,'idle layouts must not repeat arrangement');}
const approx=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' != '+b);

// Original reported shape: event-menu -> plain Fill container -> left-menu.
{
 const event=ui(null,'event-menu',300,300), A=layout(event);
 const bridge=ui(event,'left-right-menu');object(bridge,SizeType.Fill,SizeType.Fill);
 const left=ui(bridge,'left-menu');object(left,SizeType.Component,SizeType.Layout);
 const B=layout(left), first=ui(left,'one',40,20), second=ui(left,'two',40,30);
 settle(A,B);
 assert.equal(B.GetParentLayoutOwner(),null);
 assert.ok(B._runs>0,'layout beneath plain parent must arrange');
 approx(left.getComponent(UITransform).height,60);
 approx(Math.abs(first.position.y-second.position.y),35);
 stable(A,B);
 const before=A._runs;B.gap=30;settle(A,B);
 approx(left.getComponent(UITransform).height,80);
 approx(Math.abs(first.position.y-second.position.y),55);
 assert.equal(A._runs,before,'dirty must stop at the plain parent');
 second.setActive(false);settle(A,B);approx(left.getComponent(UITransform).height,20);
 second.setActive(true);settle(A,B);approx(left.getComponent(UITransform).height,80);
 first.getComponent(UITransform).setContentSize(40,40);settle(A,B);
 approx(left.getComponent(UITransform).height,100);
 stable(A,B);
}
// Direct nested layout uses parent's allocation and does not arrange twice.
{
 const outer=ui(null,'outer',400,200),A=layout(outer),child=ui(outer,'nested');
 object(child,SizeType.Fill,SizeType.Fill);
 const B=layout(child),leaf=ui(child,'leaf',20,20);
 settle(A,B);
 assert.equal(B.GetParentLayoutOwner(),A);
 assert.equal(B._runs,1,'direct nested pass already consumed its initial configuration');
 approx(B._sizes.at(-1).x,400);approx(B._sizes.at(-1).y,200);
 let a=A._runs,b=B._runs;B.gap=25;tick(B,A);
 assert.equal(A._runs,a+1);assert.equal(B._runs,b+1);
 stable(A,B);
 // Explicit invalidation raised DURING arrange is not lost.
 a=A._runs;b=B._runs;B._invalidateOnce=true;A.MarkDirty();tick(A,B);
 assert.equal(B._dirty,true);assert.equal(A._dirty,true);tick(A,B);
 assert.equal(A._runs,a+2);assert.equal(B._runs,b+2);stable(A,B);
 const obj=child.getComponent(FlexalonObject);
 obj.skipLayout=true;settle(A,B);assert.equal(B.GetParentLayoutOwner(),null);
 b=B._runs;B.gap=26;tick(B);assert.equal(B._runs,b+1);
 obj.skipLayout=false;settle(A,B);assert.equal(B.GetParentLayoutOwner(),A);stable(A,B);
 const drag=child.addComponent(Drag);drag._dragging=true;settle(A,B);
 assert.equal(B.GetParentLayoutOwner(),null);
 drag._dragging=false;settle(A,B);assert.equal(B.GetParentLayoutOwner(),A);
 const curve=child.addComponent(Curve);curve.ignoreParentLayout=true;settle(A,B);
 assert.equal(B.GetParentLayoutOwner(),null);
 curve.ignoreParentLayout=false;settle(A,B);assert.equal(B.GetParentLayoutOwner(),A);
 A.autoUpdate=false;settle(A,B);assert.equal(B.IsArrangedByParentLayout(),false);
 b=B._runs;B.gap=27;tick(B);assert.equal(B._runs,b+1);
 A.ForceUpdate();assert.equal(B._runs,b+2,'manual parent still arranges eligible child');
 A.autoUpdate=true;settle(A,B);stable(A,B);
 A.enabled=false;A.onDisable();settle(A,B);assert.equal(B.GetParentLayoutOwner(),null);
 b=B._runs;B.gap=28;tick(B);assert.equal(B._runs,b+1);
 A.enabled=true;A.onEnable();settle(A,B);assert.equal(B.GetParentLayoutOwner(),A);
 // Switch owner on the same node; dirty must target the new last component.
 const C=layout(outer);settle(A,B,C);assert.equal(B.GetParentLayoutOwner(),C);
 a=A._runs;const c=C._runs;B.gap=29;tick(B,A,C);
 assert.equal(A._runs,a);assert.equal(C._runs,c+1);
 C.enabled=false;C.onDisable();settle(A,B);assert.equal(B.GetParentLayoutOwner(),A);
 const plain=ui(outer,'plain');plain.add(child);settle(A,B);
 assert.equal(B.GetParentLayoutOwner(),null);
 b=B._runs;B.gap=31;tick(B);assert.equal(B._runs,b+1);stable(A,B);
 // Inactive hierarchy must never arrange.
 child.setActive(false);b=B._runs;B.MarkDirty();B.ForceUpdate();assert.equal(B._runs,b);
 child.setActive(true);tick(B);assert.equal(B._runs,b+1);
}
// Scene manual refresh and optional Flexalon manager use the real traversal.
{
 sceneRoot=ui(null,'scene');
 const outer=ui(sceneRoot,'outer'), A=layout(outer), old=A, active=layout(outer);
 active.autoUpdate=false;
 const direct=ui(outer,'direct'), B=layout(direct);B.autoUpdate=false;
 const grand=ui(direct,'grand'), G=layout(grand);
 const plain=ui(outer,'plain'), below=ui(plain,'below'), C=layout(below);
 const excluded=ui(outer,'excluded');object(excluded).skipLayout=true;const D=layout(excluded);
 const deeper=ui(excluded,'deeper'), E2=layout(deeper);
 const inactive=ui(outer,'inactive'), I=layout(inactive);inactive.active=false;
 const scene=compile('src/scene.ts').methods;
 const manager=compile('assets/flexalon/Core/Flexalon.ts',{
  './FlexalonLayoutBase':base,'./FlexalonNode':{FlexalonNode:class{}}
 }).Flexalon;
 const layouts=[old,active,B,G,C,D,E2,I],expected=[0,1,1,1,1,1,1,0];
 const before=layouts.map(l=>l._runs);
 const result=scene.refreshLayouts();assert.equal(result.refreshed,3,'only independent roots count');
 assert.deepEqual(layouts.map((l,i)=>l._runs-before[i]),expected);
 const next=layouts.map(l=>l._runs);new manager().UpdateDirtyNodes();
 assert.deepEqual(layouts.map((l,i)=>l._runs-next[i]),expected);
 assert.equal(LayoutBase.GetActiveLayoutOwner(outer),active);
}
console.log('PASS: real FlexibleLayout nested ownership, intrinsic sizes, exclusions, transitions, dirty lifecycle, editor and manager refresh.');
