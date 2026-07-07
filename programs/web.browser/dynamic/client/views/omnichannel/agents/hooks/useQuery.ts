function module(e,o,s){let t,u;s.export({useQuery:()=>a},!0),s.link("@rocket.chat/fuselage-hooks",{useDebouncedValue(e){t=e}},0),s.link("react",{useMemo(e){u=e}},1);let n=e=>"asc"===e?1:-1,a=({text:e,itemsPerPage:o,current:s},[a,c])=>t(u(()=>({text:e,sort:JSON.stringify({[a]:n(c),usernames:"name"===a?n(c):void 0}),...o&&{count:o},...s&&{offset:s}}),[e,o,s,a,c]),500)}

