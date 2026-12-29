// A portable score snapshot. Merging by maximum makes repeat imports safe.
const fields=['best','coins','runs'];
export const codeFor=stats=>'RR1-'+fields.map(k=>stats[k].toString(36).toUpperCase()).join('-');
export function importProgress(input,stats){
 const data=input.trim().toUpperCase();
 if(!/^RR1(?:-[0-9A-Z]{1,7}){3}$/.test(data))return false;
 const next=data.split('-').slice(1).map(n=>parseInt(n,36));
 if(next.some(n=>!Number.isSafeInteger(n)||n>1000000000))return false;
 fields.forEach((k,i)=>stats[k]=Math.max(stats[k],next[i]));
 return true;
}
export function transferControl(parent,stats,apply){
 const section=document.createElement('details');
 section.className='transfer';
 section.innerHTML='<summary>Transfer scores</summary><div class="savebox"><label for="my-score">Code for your other device</label><div><input id="my-score" readonly spellcheck="false"><button class="copy-save">Copy</button></div><label for="saved-score">Code from another device</label><div><input id="saved-score" autocapitalize="characters" autocomplete="off" maxlength="32" placeholder="Paste code"><button class="use-save">Apply</button></div><small role="status">Keeps the higher best distance, coin total and run count.</small></div>';
 const $=q=>section.querySelector(q),output=$('#my-score'),msg=$('small');
 output.value=codeFor(stats);
 $('.copy-save').onclick=async()=>{
  try{await navigator.clipboard.writeText(output.value);msg.textContent='Score code copied.'}
  catch{output.focus();output.select();msg.textContent='Copy the selected code to use it on your other device.'}
 };
 $('.use-save').onclick=()=>{
   if(!importProgress($('#saved-score').value,stats)){msg.textContent='Check the entire code and try again.';return}
   apply();output.value=codeFor(stats);$('#saved-score').value='';msg.textContent='Records updated. Your unlocked runners are ready.';
 };
 parent.appendChild(section);
}
