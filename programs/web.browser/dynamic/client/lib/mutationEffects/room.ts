function module(t,e,o){let i;o.export({toggleFavoriteRoom:()=>l},!0),o.link("../../stores",{Subscriptions(t){i=t}},0);let l=(t,e,o)=>{o&&i.state.update(e=>e.rid===t&&e.u._id===o,t=>({...t,f:e}))}}

