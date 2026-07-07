function module(t,e,r){let n;r.export({formatPeriodRange:()=>o},!0),r.link("../../../../components/dashboards/periods",{getPeriodRange(t){n=t}},0);let a=t=>{let e=String(t.getDate()).padStart(2,"0"),r=String(t.getMonth()+1).padStart(2,"0"),n=t.getFullYear();return`${n}-${r}-${e}`},o=t=>{let{start:e,end:r}=n(t);return{start:a(e),end:a(r)}}}

