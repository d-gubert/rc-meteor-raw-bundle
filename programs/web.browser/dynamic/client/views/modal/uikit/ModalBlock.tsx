function module(e,t,n){let i,o,l,r,a,d,c,u,s,b,f,m,p,x,v,h,k,g,y,E,C,M,S,T;n.link("react/jsx-runtime",{jsx(e){i=e},jsxs(e){o=e}},0),n.link("@react-aria/focus",{FocusScope(e){l=e}},1),n.link("@rocket.chat/fuselage",{Modal(e){r=e},AnimatedVisibility(e){a=e},Button(e){d=e},Box(e){c=e},ModalHeader(e){u=e},ModalThumb(e){s=e},ModalTitle(e){b=e},ModalClose(e){f=e},ModalContent(e){m=e},ModalFooter(e){p=e},ModalFooterControllers(e){x=e}},2),n.link("@rocket.chat/fuselage-ui-kit",{UiKitComponent(e){v=e},UiKitModal(e){h=e},modalParser(e){k=e}},3),n.link("react",{useId(e){g=e},useCallback(e){y=e},useEffect(e){E=e},useMemo(e){C=e},useRef(e){M=e}},4),n.link("./getButtonStyle",{getButtonStyle(e){S=e}},5),n.link("../../../../app/utils/client/getURL",{getURL(e){T=e}},6);let j=`
	a[href]:not([tabindex="-1"]),
	area[href]:not([tabindex="-1"]),
	input:not([disabled]):not([tabindex="-1"]),
	select:not([disabled]):not([tabindex="-1"]),
	textarea:not([disabled]):not([tabindex="-1"]),
	button:not([disabled]):not([tabindex="-1"]),
	iframe,
	object,
	embed,
	[tabindex]:not([tabindex="-1"]),
	[contenteditable]`,A=`
	a[href]:not([tabindex="-1"]):invalid,
	area[href]:not([tabindex="-1"]):invalid,
	input:not([disabled]):not([tabindex="-1"]):invalid,
	select:not([disabled]):not([tabindex="-1"]):invalid,
	textarea:not([disabled]):not([tabindex="-1"]):invalid,
	button:not([disabled]):not([tabindex="-1"]):invalid,
	iframe:invalid,
	object:invalid,
	embed:invalid,
	[tabindex]:not([tabindex="-1"]):invalid,
	[contenteditable]:invalid`,B=new Map([["ENTER",13],["ESC",27],["TAB",9]]);n.exportDefault(({view:e,errors:t,onSubmit:n,onClose:D,onCancel:I})=>{let L=`modal_id_${g()}`,R=M(null);E(()=>{if(R.current)if(t&&Object.keys(t).length){let e=R.current.querySelector(A);e?.focus()}else{let e=R.current.querySelector(j);e?.focus()}},[t]);let q=C(()=>document.activeElement,[]);E(()=>()=>{if(q&&null!==q&&"focus"in q&&"function"==typeof q.focus)return q.focus()},[q]);let w=M(null),F=y(e=>{switch(e.keyCode){case B.get("ENTER"):if(e?.target?.nodeName!=="TEXTAREA")return void w.current?.submit();return;case B.get("ESC"):e.stopPropagation(),e.preventDefault(),D();return;case B.get("TAB"):if(!R.current)return;let t=Array.from(R.current.querySelectorAll(j)),[n]=t,i=t.pop();if(!R.current.contains(document.activeElement))return n.focus();if(e.shiftKey){n&&n!==document.activeElement||(i?.focus(),e.stopPropagation(),e.preventDefault());return}i&&i!==document.activeElement||(n.focus(),e.stopPropagation(),e.preventDefault())}},[D]);return E(()=>{let e=document.querySelector("#modal-root"),t=e.querySelector(".rcx-modal__content"),n=t=>{if(t.target===e)return t.preventDefault(),t.stopPropagation(),D(),!1},i=n=>{if(n.target===e&&t.contains(n.target))return F(n)};return document.addEventListener("keydown",i),e.addEventListener("click",n),()=>{document.removeEventListener("keydown",i),e.removeEventListener("click",n)}},[F,D]),i(a,{visibility:a.UNHIDING,children:i(l,{contain:!0,restoreFocus:!0,autoFocus:!0,children:o(r,{"aria-labelledby":`${L}-title`,open:!0,id:L,ref:R,children:[o(u,{children:[e.showIcon?i(s,{url:T(`/api/apps/${e.appId}/icon`)}):null,i(b,{id:`${L}-title`,children:k.renderTextObject(e.title,0)}),i(f,{tabIndex:-1,onClick:D})]}),i(m,{children:i(c,{ref:w,is:"form",method:"post",action:"#",onSubmit:n,children:i(v,{render:h,blocks:e.blocks})})}),i(p,{children:o(x,{children:[e.close&&i(d,{danger:"danger"===e.close.style,onClick:I,children:k.renderTextObject(e.close.text,0)}),e.submit&&i(d,{...S(e.submit),onClick:n,children:k.renderTextObject(e.submit.text,1)})]})})]})})})})}

