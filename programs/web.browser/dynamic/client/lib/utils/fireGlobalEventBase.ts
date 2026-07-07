function module(e,t,n){n.export({fireGlobalEventBase:()=>a},!0);let a=(e,t)=>(window.dispatchEvent(new CustomEvent(e,{detail:t})),(n,a)=>{n&&parent.postMessage({eventName:e,data:t},a)})}

