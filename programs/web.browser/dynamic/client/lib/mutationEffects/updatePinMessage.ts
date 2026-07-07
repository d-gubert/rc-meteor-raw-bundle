function module(e,s,t){let i,n;t.export({updatePinMessage:()=>o},!0),t.link("../../stores",{Messages(e){i=e}},0),t.link("../errors/PinMessagesNotAllowed",{PinMessagesNotAllowed(e){n=e}},1);let o=(e,s)=>{if(!i.state.get(e._id))throw new n("Error pinning message",{method:"pinMessage"});i.state.update(s=>s._id===e._id&&s.rid===e.rid,e=>({...e,...s}))}}

