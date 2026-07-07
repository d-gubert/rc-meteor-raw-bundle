function module(e,t,d){let r,s;d.export({toggleStarredMessage:()=>a},!0),d.link("../../stores",{Messages(e){r=e}},0),d.link("../user",{getUserId(e){s=e}},1);let a=(e,t)=>{let d=s();t?r.state.update(t=>t._id===e._id,e=>({...e,starred:[...e.starred??[],{_id:d}]})):r.state.update(t=>t._id===e._id,e=>({...e,starred:(e.starred??[]).filter(e=>e._id!==d)}))}}

