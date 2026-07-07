function module(e,r,t){let l,s;t.export({handleAPIError:()=>a},!0),t.link("../../../../app/utils/lib/i18n",{t(e){l=e}},0),t.link("../../../lib/toast",{dispatchToastMessage(e){s=e}},1);let a=e=>{let{error:r="",message:t=r}=e;if(["Could not reach the Marketplace"].includes(t))return s({type:"error",message:l(t)});s({type:"error",message:l(`Apps_Error_${r}`)})}}

