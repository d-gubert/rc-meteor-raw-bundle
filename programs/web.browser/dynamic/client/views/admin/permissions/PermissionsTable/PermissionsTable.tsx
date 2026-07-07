function module(e,i,t){let r,n,o,l,s,a,c,d,h,u,k,f,m,g,b,x;t.link("react/jsx-runtime",{jsx(e){r=e},jsxs(e){n=e},Fragment(e){o=e}},0),t.link("@rocket.chat/css-in-js",{css(e){l=e}},1),t.link("@rocket.chat/fuselage",{Pagination(e){s=e},Palette(e){a=e}},2),t.link("@rocket.chat/ui-client",{GenericTable(e){c=e},GenericTableHeader(e){d=e},GenericTableHeaderCell(e){h=e},GenericTableBody(e){u=e}},3),t.link("@rocket.chat/ui-contexts",{useMethod(e){k=e}},4),t.link("react-i18next",{useTranslation(e){f=e}},5),t.link("./PermissionRow",{default(e){m=e}},6),t.link("./PermissionsTableFilter",{default(e){g=e}},7),t.link("./RoleHeader",{default(e){b=e}},8),t.link("../../../../components/GenericNoResults",{default(e){x=e}},9),t.exportDefault(({roleList:e,permissions:i,setFilter:t,total:p,paginationData:P})=>{let{t:v}=f(),T=k("authorization:addPermissionToRole"),y=k("authorization:removeRoleFromPermission"),{current:G,itemsPerPage:R,setCurrent:j,setItemsPerPage:z,...$}=P,w=l`
		// Makes the first column of the table sticky
		tr > th {
			&:first-child {
				position: sticky;
				left: 0;
				background-color: ${a.surface["surface-light"]};
				z-index: 12;
			}
		}
		tr > td {
			&:first-child {
				position: sticky;
				left: 0;
				box-shadow: -1px 0 0 ${a.stroke["stroke-light"]} inset;
				background-color: ${a.surface["surface-light"]};
				z-index: 11;
			}
		}

		tr:hover {
			td {
				&:first-child {
					background-color: ${a.surface["surface-hover"]};
				}
			}
			td > :nth-child(2) {
				visibility: visible;
				opacity: 1;
			}
		}
	`;return n(o,{children:[r(g,{onChange:t}),i?.length===0&&r(x,{}),i?.length>0&&n(o,{children:[n(c,{className:[w],fixed:!1,children:[n(d,{children:[r(h,{width:"x120",children:v("Name")}),e?.map(({_id:e,name:i,description:t})=>r(b,{_id:e,name:i,description:t},e))]}),r(u,{children:i.map(i=>r(m,{permission:i,roleList:e,onGrant:T,onRemove:y},i._id))})]}),r(s,{divider:!0,current:G,itemsPerPage:R,count:p,onSetItemsPerPage:z,onSetCurrent:j,...$})]})]})})}

