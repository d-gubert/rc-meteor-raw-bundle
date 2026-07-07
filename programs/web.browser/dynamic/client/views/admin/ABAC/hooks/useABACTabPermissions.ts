function module(a,t,s){let o;s.export({ABAC_TAB_ORDER:()=>e,useABACTabPermissions:()=>i},!0),s.link("@rocket.chat/ui-contexts",{usePermission(a){o=a}},0);let e=["settings","room-attributes","rooms","logs"],i=()=>({settings:o("manage-abac-admin-settings"),"room-attributes":o("manage-abac-admin-room-attributes"),rooms:o("manage-abac-admin-rooms"),logs:o("view-abac-admin-audit")})}

