function module(t,e,r){let n,u;r.export({useChartContext:()=>o},!0),r.link("react",{useEffect(t){n=t},useState(t){u=t}},0);let o=({canvas:t,init:e,t:r})=>{let[o,i]=u();return n(()=>{let n,u=!1;return(async()=>{if(t.current){if(n=await e(t.current,void 0,r),u)return n?.destroy();i(n)}})(),()=>{u=!0,n?.destroy(),i(void 0)}},[t,e,r]),o}}

