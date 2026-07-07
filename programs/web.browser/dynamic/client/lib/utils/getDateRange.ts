function module(t,e,n){let a,r;n.export({getDateRange:()=>l},!0),n.link("date-fns",{startOfDay(t){a=t},endOfDay(t){r=t}},0);let l=()=>{let t=new Date;return{start:a(t).toISOString(),end:r(t).toISOString()}}}

