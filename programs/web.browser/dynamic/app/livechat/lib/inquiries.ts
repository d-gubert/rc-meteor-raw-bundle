function module(t,e,i){let r;i.export({getOmniChatSortQuery:()=>a},!0),i.link("@rocket.chat/core-typings",{OmnichannelSortingMechanismSettingType(t){r=t}},0);let a=(t=r.Timestamp)=>{switch(t){case r.Priority:return{priorityWeight:1,ts:1,_updatedAt:-1};case r.SLAs:return{estimatedWaitingTimeQueue:1,ts:1,_updatedAt:-1};case r.Timestamp:default:return{ts:1,_updatedAt:-1}}}}

