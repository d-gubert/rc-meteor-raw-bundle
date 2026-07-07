function module(e,s,n){let o;n.export({useCanEditCannedResponse:()=>t},!0),n.link("@rocket.chat/ui-contexts",{usePermission(e){o=e}},0);let t=e=>{let s=o("view-all-canned-responses"),n=o("save-canned-responses"),t=o("save-department-canned-responses");return n||t||s&&"global"!==e.scope||"user"===e.scope}}

