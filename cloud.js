async function islandCall(action,data){
 const res=await fetch('https://tozytvuruateuyljumjb.supabase.co/rest/v1/rpc/island_20261222',{method:'POST',headers:{apikey:'sb_publishable_rau4EBvVOTvv8MPhbgDr5Q_qA3rcu_a','Content-Type':'application/json'},body:JSON.stringify({payload:{...data,action}}),signal:AbortSignal.timeout(9000)})
 if(!res.ok)throw Error('連線未就緒')
 const result=await res.json()
 if(result?.error)throw Error(result.error)
 return result
}