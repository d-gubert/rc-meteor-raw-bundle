function module(e,t,s){let o;s.export({useIsSelfHosted:()=>l},!0),s.link("../views/hooks/useStatistics",{useStatistics(e){o=e}},0);let l=()=>{let{data:e,isLoading:t}=o();return{isSelfHosted:e?.deploy?.platform!=="rocket-cloud",isLoading:t}}}

