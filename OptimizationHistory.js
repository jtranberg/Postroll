import { createElement as h, useState, useEffect } from "react";

const hours = [0, 24, 48, 72];
const metrics = ["Views", "Likes", "Shares", "Subscribers gained", "Engaged views",
  "Last 48h views", "Stayed to watch (%)", "Average viewed (%)",
  "Shorts feed (%)", "Browse (%)", "Search (%)"];
const percentage = i => metrics[i].endsWith("(%)");
const validTime = t => Number.isFinite(t) && Number.isFinite(new Date(t).getTime());
function validReading(r) {
  return r && validTime(r.time) && typeof r.note === "string" &&
    Array.isArray(r.values) && r.values.length === metrics.length &&
    r.values.some(v => v !== null) && r.values.every((v,i) => v === null ||
      (Number.isFinite(v) && v >= 0 && (percentage(i) ? i === 7 || v <= 100 : Number.isSafeInteger(v))));
}
export function validTests(rows) {
  return rows === undefined || (Array.isArray(rows) && rows.every(t =>
    t && typeof t.id === "string" && typeof t.change === "string" && t.change.trim() &&
    Array.isArray(t.points) && t.points.length === 4 && validReading(t.points[0]) &&
    t.points.slice(1).every(p => p === null || (validReading(p) && p.time >= t.points[0].time))) &&
    new Set(rows.map(t => t.id)).size === rows.length);
}
const label = i => i ? hours[i]+"h" : "Baseline";
const stamp = time => new Date(time).toLocaleString(undefined,{dateStyle:"medium",timeStyle:"short"});
function localTime(t) {
  return new Date(t-new Date(t).getTimezoneOffset()*60000).toISOString().slice(0,16);
}
function Reading({test,index,save,cancel}) {
  const old = test?.points[index];
  function submit(e) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const time = data.get("time") ? new Date(data.get("time")).getTime() : Date.now();
    const values = metrics.map((_,i) => data.get("m"+i) === "" ? null : Number(data.get("m"+i)));
    if (time > Date.now()) return alert("Choose an observation time up to now.");
    const item = {id:test?.id ?? crypto.randomUUID(),
      change:index ? test.change : data.get("change").trim(),
      points:test ? [...test.points] : [null,null,null,null]};
    item.points[index] = {time, values, note:data.get("note").trim()};
    if (!validTests([item])) return alert("Describe the change, enter at least one metric and check the baseline precedes all follow-ups.");
    save(item);
  }
  return h("form",{onSubmit:submit,className:"snapshot"},
    h("strong",null,label(index)+" · "+(index ? test.change : "Log a change")),
    !index && h("label",null,"What did you change?",h("textarea",{name:"change",required:true,
      defaultValue:test?.change,placeholder:"Title: Bennu’s New Floof → My Cat Is Slowly Turning Into a Lion"})),
    h("label",null,index ? "Observed at (local, blank for now)" : "Changed at (local, blank for now)",
      h("input",{type:"datetime-local",name:"time",defaultValue:old ? localTime(old.time) : ""})),
    h("p",null,"Enter since-published Studio figures unless marked 48h. Leave unknowns blank. Use the same period for traffic sources."),
    h("div",{className:"metrics"},metrics.map((m,i)=>h("label",{key:m},m,
      h("input",{type:"number",min:0,max:percentage(i)&&i!==7?100:undefined,
        step:percentage(i)?"any":1,name:"m"+i,defaultValue:old?.values[i]??""})))),
    h("label",null,"Observation notes",h("input",{name:"note",defaultValue:old?.note})),
    h("button",{className:"primary",type:"submit"},"Save "+label(index)),
    h("button",{type:"button",onClick:cancel},"Cancel"));
}
function compare(value,base,i,slot) {
  if(value==null) return "—";
  const diff=Number((value-base).toFixed(2));
  return value+(percentage(i)?"%":"")+(slot && base!=null ?
    " ("+(diff>0?"+":"")+diff+(percentage(i)?" pp":"")+")":"");
}
export default function OptimizationHistory({tests=[],patch}) {
  const [edit,setEdit]=useState(null);
  const [now,tick]=useState(Date.now);
  useEffect(()=>{const timer=setInterval(()=>tick(Date.now()),30000);return ()=>clearInterval(timer)},[]);
  function save(item) {
    patch({optimizations:[item,...tests.filter(t=>t.id!==item.id)].sort((a,b)=>b.points[0].time-a.points[0].time)});
    setEdit(null);
  }
  return h("section",{className:"box history",style:{minWidth:0,overflowWrap:"anywhere"}},
    h("h3",null,"Optimization history"),
    h("p",null,"Record a change and its starting numbers. Check back in 24, 48 and 72 hours. Metrics are entered manually."),
    !edit && h("button",{className:"primary",onClick:()=>setEdit({index:0})},"Log a change"),
    edit && !edit.test && h(Reading,{...edit,save,cancel:()=>setEdit(null)}),
    tests.map(test=>{
      const base=test.points[0];
      return h("section",{key:test.id,className:"snapshot"},
        h("strong",null,test.change),
        h("div",{className:"metrics"},hours.map((hour,index)=>{
          const r=test.points[index],due=base.time+hour*3600000;
          return h("div",{key:hour},h("strong",null,label(index)),h("br"),
            index>0 && h("small",null,(!r && now>=due?"Due now · ":"Target · ")+stamp(due)),
            r && h("p",null,"Recorded "+stamp(r.time)),r?.note && h("p",null,r.note),
            !edit && h("button",{onClick:()=>setEdit({test,index})},(r?"Edit ":"Record ")+label(index)));
        })),
        edit?.test===test && h(Reading,{...edit,save,cancel:()=>setEdit(null)}),
        h("p",null,"Changes from baseline in parentheses. pp = percentage points."),
        metrics.map((m,i)=>test.points.some(r=>r?.values[i]!=null) &&
          h("div",{key:m,style:{borderTop:"1px solid #ddd",padding:"8px 0"}},
            h("strong",null,m),
            h("div",{style:{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(110px,1fr))",gap:6}},
              test.points.map((r,j)=>h("span",{key:j},h("small",null,label(j)),h("br"),compare(r?.values[i],base.values[i],i,j)))))),
        !edit && h("button",{onClick:()=>{if(confirm("Delete this change and all its readings?"))
          patch({optimizations:tests.filter(t=>t.id!==test.id)})}},"Delete change"));
    }));
}
