// Simple English sentences for Mulisa Studio. One line per instruction.
export function simple(source) {
 const lines=source.split(/\r?\n/),code=[],steps=[],names=new Set();
 function add(text,why){code.push(text);steps.push((index+1)+'. '+why)}
 let index=0;
 for(const raw of lines){
  const line=raw.trim().replace(/\.$/,'').trim();
  function fail(msg){throw Error('Line '+(index+1)+' — '+msg)}
  function id(x){
   x=x.toLowerCase();
   if(!/^[a-z][a-z0-9]*$/.test(x)||/^(is|the|a|and|if|to|it|times|for|in|of|class|def|say|true|false|none|yes|no|else|return|while|as|or|not|with|from|import|try|except|pass|del|global|assert|break|continue|finally|lambda|yield|raise|async|await|nonlocal)$/.test(x))fail('Use a short name like price or apples.');
   return x;
  }
  function val(x){
   if(/^-?(0|[1-9]\d*)(\.\d+)?$/.test(x))return x;
   const k=id(x);
   if(!names.has(k))fail('Give '+k+' a value first. Try “Let '+k+' be 3.”');
   return k;
  }
  function quote(x){
   x=x.replace(/^"(.*)"$/,'$1');
   if(!x||/["{}\\]/.test(x))fail('Use plain words without quotation marks, braces or backslashes.');
   return '"'+x+'"';
  }
  let m;
  if(!line||/^note:/i.test(line))code.push('');
  else if(m=/^(?:let|remember) (\w+) (?:be|as|is|equal) (\S+)$/i.exec(line)){
   const k=id(m[1]),v=val(m[2]);names.add(k);add('set '+k+' to '+v,'Keep '+v+' under the name '+k+'.');
  }else if(m=/^ask for (\w+)$/i.exec(line)){
   const k=id(m[1]);names.add(k);add('ask for a whole number "'+k+'?" and save it as '+k,'Read one whole number from Input and call it '+k+'.');
  }else if(m=/^(?:show|print) (?:the )?(?:message|words) (.+)$/i.exec(line)){
   add('say '+quote(m[1]),'Display the words exactly as written.');
  }else if(m=/^(?:show|print|calculate) (\S+) (plus|minus|times|divided by) (\S+)$/i.exec(line)){
   const a=val(m[1]),op=m[2].toLowerCase(),b=val(m[3]);
   if(op==='divided by'&&Number(b)===0)fail('Choose a number other than zero to divide by.');
   add('say '+a+' '+op+' '+b,({times:'Multiply '+a+' by '+b,plus:'Add '+a+' and '+b,minus:'Subtract '+b+' from '+a,'divided by':'Divide '+a+' by '+b})[op]+' and show the result.');
  }else if(m=/^(?:show|print) (\S+)$/i.exec(line)){
   const n=val(m[1]);add('say '+n,'Display the value of '+n+'.');
  }else if(m=/^add (\S+) to (\w+)$/i.exec(line)){
   const n=val(m[2]),v=val(m[1]);add('add '+v+' to '+n,'Increase '+n+' by '+v+'. Keep the new value.');
  }else if(m=/^show (.+) (\d+) times$/i.exec(line)){
   const count=Number(m[2]);if(count<1||count>100)fail('Choose between 1 and 100 repeats.');
   add('count roundnumber from 1 to '+count+':\n  say '+quote(m[1]),'Display the message '+count+' times.');
  }else if(m=/^if (\w+) is (at least |less than |more than )?(\S+?),? (?:then )?show (.+)$/i.exec(line)){
   const n=val(m[1]),op=(m[2]||'').toLowerCase(),v=val(m[3]);
   add('if '+n+' is '+op+v+':\n  say '+quote(m[4]),'Display the message only when '+n+' is '+op+v+'.');
  }else fail('Try “Show message Hello” or “Show 2 plus 3”. Open a starter on the left for more examples.');
  index++;
 }
 if(!steps.length)throw Error('Write a sentence first. Try “Show message Hello”.');
 return {code:code.join('\n'),steps:steps.join('\n')};
}