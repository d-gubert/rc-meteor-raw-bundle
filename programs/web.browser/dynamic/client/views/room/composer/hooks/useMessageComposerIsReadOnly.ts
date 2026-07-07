function module(o,e,r){let s,t,n,i;r.export({useMessageComposerIsReadOnly:()=>l},!0),r.link("@rocket.chat/ui-contexts",{usePermission(o){s=o},useUser(o){t=o}},0),r.link("react",{useMemo(o){n=o}},1),r.link("../../../../lib/rooms/roomCoordinator",{roomCoordinator(o){i=o}},2);let l=o=>{let e=t(),r=s("post-readonly",o._id);return n(()=>i.readOnly(o,e),[o,e,r])}}

