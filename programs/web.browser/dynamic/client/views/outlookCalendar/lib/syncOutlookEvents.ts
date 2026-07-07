function module(t,o,e){let n;e.export({syncOutlookEvents:()=>r},!0),e.link("./NotOnDesktopError",{NotOnDesktopError(t){n=t}},0);let r=async()=>{let t=new Date,o=window.RocketChatDesktop;if(!o?.getOutlookEvents)throw new n;if("canceled"===(await o.getOutlookEvents(t)).status)throw Error("abort")}}

