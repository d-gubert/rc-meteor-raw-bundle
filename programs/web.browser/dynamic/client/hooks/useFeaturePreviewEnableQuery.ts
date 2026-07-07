function module(e,u,a){let l;a.export({useFeaturePreviewEnableQuery:()=>n},!0),a.link("react",{useMemo(e){l=e}},0);let r=(e,u,a)=>(e.enableQuery&&(e.enableQuery.value!==a.find(u=>u.name===e.enableQuery?.name)?.value?(e.disabled=!0,e.value=!1):e.disabled=!1),e),n=e=>l(()=>Object.entries(e.map(r).reduce((e,u)=>((e[u.group]=e[u.group]||[]).push(u),e),{})),[e])}

