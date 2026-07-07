function module(r,e,t){let o,l;t.export({useFieldError:()=>a},!0),t.link("react-hook-form",{get(r){o=r},useFormState(r){l=r}},0);let a=({control:r,name:e})=>{let t=Array.isArray(e)?e:[e],{errors:a}=l({control:r,name:e});return t.map(r=>o(a,r))}}

