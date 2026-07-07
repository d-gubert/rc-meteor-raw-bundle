function module(e,o,l){let s,u;l.export({useUserHasRoomRole:()=>t},!0),l.link("react",{useCallback(e){s=e}},0),l.link("../../../hooks/useRoomRolesQuery",{useRoomRolesQuery(e){u=e}},1);let t=(e,o,l)=>u(o,{select:s(o=>o.some(o=>o.u._id===e&&o.roles.includes(l)),[l,e])}).data??!1}

