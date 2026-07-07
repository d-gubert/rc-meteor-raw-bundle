function module(e,t,i){let l,o,s;i.export({useCodeHighlight:()=>n},!0),i.link("@rocket.chat/ui-contexts",{useSetting(e){l=e}},0),i.link("react",{useEffect(e){o=e}},1),i.link("../../../../app/markdown/lib/hljs",{register(e){s=e}},2);let n=()=>{let e=l("Message_Code_highlight");o(()=>{"string"==typeof e&&e.split(",").forEach(e=>{let t=e.trim();t&&s(t)})},[e])}}

