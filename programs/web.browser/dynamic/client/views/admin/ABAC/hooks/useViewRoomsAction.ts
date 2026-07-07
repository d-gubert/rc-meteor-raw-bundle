function module(e,t,a){let o,r;a.export({useViewRoomsAction:()=>c},!0),a.link("@rocket.chat/fuselage-hooks",{useStableCallback(e){o=e}},0),a.link("@rocket.chat/ui-contexts",{useRouter(e){r=e}},1);let c=()=>{let e=r();return o(t=>e.navigate({name:"admin-ABAC",params:{tab:"rooms",context:"",id:""},search:{searchTerm:t,type:"attribute"}},{replace:!0}))}}

