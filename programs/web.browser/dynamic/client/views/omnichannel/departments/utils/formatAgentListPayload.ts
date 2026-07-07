function module(e,o,t){t.export({formatAgentListPayload:()=>r},!0);let r=(e,o)=>{let t=[],r=[];for(let r of o){let o=r._id?e.find(e=>e._id===r._id):void 0;o&&r.count===o.count&&r.order===o.order||t.push({agentId:r.agentId,username:r.username,count:r.count,order:r.order})}for(let t of e)o.some(e=>t._id===e._id)||r.push({agentId:t.agentId,username:t.username});return{upsert:t,remove:r}}}

