function module(e,t,r){r.export({getAgentDerivedFromUser:()=>n},!0);let n=(e,t)=>{if(!(e&&e.roles.includes("livechat-agent")))throw Error("User is not a livechat agent");return{agentId:e._id,username:e.username||"",_id:e._id,_updatedAt:new Date().toISOString(),departmentId:t,departmentEnabled:!0,count:0,order:0}}}

