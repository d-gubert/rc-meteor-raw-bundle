function module(e,c,l){let d;l.export({useCategoryToggle:()=>t},!0),l.link("react",{useCallback(e){d=e}},0);let t=e=>d(c=>e(e=>{let l=e.flatMap(e=>e.items),d=l.filter(({id:e})=>"all"!==e),t=l.find(({id:e})=>"all"===e),a=l.find(({id:e})=>e===c.id);return"all"===c.id&&d.forEach(e=>{e.checked=!c.checked}),a&&(a.checked=!a.checked),t&&d.some(e=>!1===e.checked)&&(t.checked=!1),[...e]}),[e])}

