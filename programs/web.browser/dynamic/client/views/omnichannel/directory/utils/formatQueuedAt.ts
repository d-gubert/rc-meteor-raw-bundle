function module(e,t,n){let l;n.export({formatQueuedAt:()=>a},!0),n.link("date-fns",{formatDistance(e){l=e}},0);let a=e=>{let{servedBy:t,closedAt:n,open:a,queuedAt:u,ts:f}=e||{},d=u||f;return t?.ts!=null&&null!=d?l(new Date(t.ts),new Date(d),{addSuffix:!1}):a&&null!=d?l(new Date,new Date(d),{addSuffix:!1}):null!=n&&null!=d?l(new Date(n),new Date(d),{addSuffix:!1}):""}}

