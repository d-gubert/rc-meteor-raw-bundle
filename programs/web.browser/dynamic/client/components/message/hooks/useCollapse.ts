function module(e,t,l){let o,a,s;l.export({useCollapse:()=>u},!0),l.link("@rocket.chat/fuselage-hooks",{useToggle(e){o=e}},0),l.link("@rocket.chat/ui-contexts",{useAttachmentIsCollapsedByDefault(e){a=e}},1),l.link("react",{useCallback(e){s=e}},2);let u=e=>{let t=a(),[l,u]=o(t||e);return[l,s(()=>u(),[u])]}}

