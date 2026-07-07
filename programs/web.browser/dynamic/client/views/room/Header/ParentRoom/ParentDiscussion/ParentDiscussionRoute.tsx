function module(t,i,e){let r,n,s,o;e.link("react/jsx-runtime",{jsx(t){r=t}},0),e.link("@rocket.chat/ui-contexts",{useUserSubscription(t){n=t}},1),e.link("./ParentDiscussion",{default(t){s=t}},2),e.link("./ParentDiscussionWithData",{default(t){o=t}},3),e.exportDefault(({room:t})=>{let{prid:i}=t;if(!i)throw Error("Parent room ID is missing");let e=n(i);return e?r(s,{room:e}):r(o,{rid:i})})}

