function module(e,t,a){let o,d,r;a.export({useAuditForm:()=>i},!0),a.link("react-hook-form",{useForm(e){o=e}},0),a.link("../utils/dateRange",{createEndOfToday(e){d=e},createStartOfToday(e){r=e}},1);let i=()=>o({defaultValues:{msg:"",dateRange:{start:r(),end:d()},rid:void 0,users:[],visitor:void 0,agent:void 0}})}

