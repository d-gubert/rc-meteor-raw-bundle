function module(e,t,o){let l,n;o.export({useTimezoneNameList:()=>i},!0),o.link("@rocket.chat/tools",{getTimezoneNames(e){l=e}},0),o.link("react",{useMemo(e){n=e}},1);let i=()=>n(()=>{let e=l();return e.includes("UTC")?e:["UTC",...e]},[])}

