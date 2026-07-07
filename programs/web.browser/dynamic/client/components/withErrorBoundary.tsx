function module(r,n,e){let o,t,a;function l(r,n=null){let e=function(e){return o(a,{fallback:o(t,{children:n}),children:o(r,{...e})})};return e.displayName=`withErrorBoundary(${r.displayName??r.name??"Component"})`,e}e.export({withErrorBoundary:()=>l}),e.link("react/jsx-runtime",{jsx(r){o=r},Fragment(r){t=r}},0),e.link("react-error-boundary",{ErrorBoundary(r){a=r}},1)}

