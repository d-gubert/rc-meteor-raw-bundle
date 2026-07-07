function module(t,e,a){let n,o,r;a.export({getMomentChartLabelsAndData:()=>l},!0),a.link("date-fns",{startOfDay(t){n=t},addHours(t){o=t},format(t){r=t}},0);let l=(t=Date.now())=>{let e=[],a=[],l=new Date(t),s=n(t);for(;s<l;){let t=o(s,1);e.push(`${r(s,"ha")}-${r(t,"ha")}`),a.push(0),s=t}return[e,a]}}

