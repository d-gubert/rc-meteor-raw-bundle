function module(t,e,i){i.export({getLocalePercentage:()=>m},!0);let m=(t,e,i,m=2)=>new Intl.NumberFormat(t,{style:"percent",minimumFractionDigits:m,maximumFractionDigits:m}).format(i/e)}

