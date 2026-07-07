function module(t,a,e){let n;e.export({limitQuoteChain:()=>c},!0),e.link("@rocket.chat/core-typings",{isQuoteAttachment(t){n=t}},0);let c=(t,a=2)=>Array.isArray(t.attachments)&&0!==t.attachments.length?{...t,attachments:h(t.attachments,a)}:t,h=(t,a,e=1)=>a<2||e>=a?t.filter(t=>!n(t)):t.map(t=>n(t)?t.attachments?{...t,attachments:h(t.attachments,a,e+1)}:t:t)}

