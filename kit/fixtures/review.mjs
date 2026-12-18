// Deliberately flawed practice input. A finish is valid only for the pending id.
export function reduce(state,event){
 if(event.type==='start')return {pending:event.id}
 if(event.type==='finish')return {value:event.value}
 return state
}
