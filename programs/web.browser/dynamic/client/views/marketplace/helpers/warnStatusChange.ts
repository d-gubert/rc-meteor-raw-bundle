function module(t,s,e){let a,p,i;e.export({warnStatusChange:()=>r},!0),e.link("./appErroredStatuses",{appErroredStatuses(t){a=t}},0),e.link("../../../../app/utils/lib/i18n",{t(t){p=t}},1),e.link("../../../lib/toast",{dispatchToastMessage(t){i=t}},2);let r=(t,s)=>{a.includes(s)?i({type:"error",message:(p(`App_status_${s}`),t)}):i({type:"info",message:(p(`App_status_${s}`),t)})}}

