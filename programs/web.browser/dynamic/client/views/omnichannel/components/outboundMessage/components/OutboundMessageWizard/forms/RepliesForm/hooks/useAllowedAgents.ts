function module(e,t,r){let n,l;r.export({useAllowedAgents:()=>u},!0),r.link("react",{useMemo(e){n=e}},0),r.link("../utils/getAgentDerivedFromUser",{getAgentDerivedFromUser(e){l=e}},1);let u=({user:e,departmentId:t,queryAgents:r,canAssignSelfOnlyAgent:u,canAssignAnyAgent:i})=>n(()=>{if(!t||!u&&!i)return[];if(i&&r?.length)return r;try{return[l(e,t)]}catch{return[]}},[i,u,e,t,r])}

