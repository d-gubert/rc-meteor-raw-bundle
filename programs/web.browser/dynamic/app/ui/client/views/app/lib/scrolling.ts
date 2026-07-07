function module(t,e,n){function o(t,e=0){return t.scrollTop+e>=t.scrollHeight-t.clientHeight}n.export({isAtBottom:()=>o}),n.export({getBoundingClientRect:()=>i},!0);let i=t=>{let{top:e,bottom:n,left:o,right:i}=t.getBoundingClientRect(),{scrollTop:l,scrollHeight:r,clientHeight:c}=t;return{top:e,bottom:n,left:o,right:i,scrollTop:l,scrollHeight:r,clientHeight:c}}}

