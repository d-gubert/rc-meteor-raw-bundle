function module(e,t,l){l.export({getRoomGroup:()=>o},!0);let i={l:"live",d:"direct",p:"group",c:"channel"},o=e=>e.teamMain?"team":"d"===e.t&&(e.uids?.length??0)>2?"direct_multiple":i[e.t]}

