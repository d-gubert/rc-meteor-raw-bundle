function module(e,t,i){i.export({useSplitRoomActions:()=>s},!0);let s=(e,t)=>{let i=t?.size||2;if(e.items.length<=i)return{buttons:e};let s={items:e.items.slice(0,i)},n=e.items.slice(i),l=n.findIndex(e=>e.variant),m=n.splice(l);return{buttons:s,menu:[{items:n},{items:m}]}}}

