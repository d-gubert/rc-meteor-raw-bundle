function module(e,o,t){let u,c;function n({text:e,itemsPerPage:o,current:t},[r,s],l,i="local"){return u(c(()=>({text:e,type:l,workspace:i,sort:JSON.stringify({[r]:"asc"===s?1:-1}),...o&&{count:o},...t&&{offset:t}}),[o,t,r,s,l,i,e]),500)}t.export({useDirectoryQuery:()=>n}),t.link("@rocket.chat/fuselage-hooks",{useDebouncedValue(e){u=e}},0),t.link("react",{useMemo(e){c=e}},1)}

