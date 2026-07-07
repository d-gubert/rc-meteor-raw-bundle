function module(o,t,e){let n,l,i,c;e.link("react/jsx-runtime",{jsx(o){n=o}},0),e.link("@rocket.chat/ui-contexts",{useRoomToolbox(o){l=o}},1),e.link("./EditRoomInfo",{default(o){i=o}},2),e.link("../../../contexts/RoomContext",{useRoom(o){c=o}},3),e.exportDefault(({onClickBack:o})=>{let t=c(),{closeTab:e}=l();return n(i,{onClickClose:e,onClickBack:o,room:t})})}

