function module(s,e,t){let a,l,p;t.export({warnAppInstall:()=>i},!0),t.link("./appErroredStatuses",{appErroredStatuses(s){a=s}},0),t.link("../../../../app/utils/lib/i18n",{t(s){l=s}},1),t.link("../../../lib/toast",{dispatchToastMessage(s){p=s}},2);let i=(s,e)=>{a.includes(e)?p({type:"error",message:(l(`App_status_${e}`),s)}):p({type:"success",message:`${s} installed`})}}

