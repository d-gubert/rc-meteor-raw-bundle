function module(t,e,i){let u;i.export({updateSubscription:()=>d},!0),i.link("../../stores",{Subscriptions(t){u=t}},0);let d=(t,e,i)=>{let d=u.state.find(i=>i.rid===t&&i.u._id===e);return u.state.update(i=>i.rid===t&&i.u._id===e,t=>({...t,...i})),d}}

