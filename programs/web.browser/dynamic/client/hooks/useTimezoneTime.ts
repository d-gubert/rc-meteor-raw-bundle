function module(e,t,n){let r,i,a;n.export({useTimezoneTime:()=>l},!0),n.link("react",{useState(e){r=e},useEffect(e){i=e}},0),n.link("./useFormatTime",{useFormatTime(e){a=e}},1);let l=(e,t=1e3)=>{let[n,l]=r(()=>new Date),u=a();return i(()=>{if(void 0===e)return;let n=setInterval(()=>l(new Date),t);return()=>clearInterval(n)},[e,t]),u(new Date(n.getTime()+36e5*e+6e4*n.getTimezoneOffset()))}}

