// Home page interactions: solution dial, tabs, loan journey and the two-minute check.
// No tracking; answers to the check stay in the browser.
(function(){
  // Hero dial + solution tiles, auto-cycling until the visitor picks one
  var nodes=[].slice.call(document.querySelectorAll('.node')),sols=[].slice.call(document.querySelectorAll('.sol')),tilesEl=document.querySelector('.sol-tiles'),hcur=0,hTimer=null;
  function pickSol(k){hcur=k;
    nodes.concat(sols).forEach(function(x){x.setAttribute('aria-pressed',String(+x.dataset.node===k))});
    document.querySelectorAll('.orbit .o-arc,.orbit .o-spoke').forEach(function(el){el.classList.toggle('on',+(el.dataset.arc||el.dataset.spoke)===k)});
    sols.forEach(function(s){var bar=s.querySelector('.sol-bar');bar.style.animation='none';void bar.offsetWidth;bar.style.animation='';});
  }
  function stopHero(){if(hTimer){clearInterval(hTimer);hTimer=null;}tilesEl.classList.add('stopped');}
  nodes.forEach(function(n){n.addEventListener('click',function(){stopHero();pickSol(+n.dataset.node);});});
  sols.forEach(function(n){n.addEventListener('click',function(){stopHero();pickSol(+n.dataset.node);var tab=document.querySelectorAll('#platform [role="tab"]')[+n.dataset.node];if(tab)tab.click();document.getElementById('platform').scrollIntoView({behavior:'smooth'});});});
  if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches){hTimer=setInterval(function(){pickSol((hcur+1)%3)},4500);}else{tilesEl.classList.add('stopped');}

  // Generic tabs (platform + who we serve)
  document.querySelectorAll('[role="tablist"].tabs').forEach(function(list){
    var tabs=[].slice.call(list.querySelectorAll('[role="tab"]'));
    function pick(t,focus){tabs.forEach(function(x){var on=x===t;x.setAttribute('aria-selected',on);x.tabIndex=on?0:-1;document.getElementById(x.getAttribute('aria-controls')).hidden=!on;});if(focus)t.focus();}
    tabs.forEach(function(t,i){
      t.addEventListener('click',function(){pick(t)});
      t.addEventListener('keydown',function(e){var k=e.key,j=k==='ArrowRight'?i+1:k==='ArrowLeft'?i-1:null;if(j===null)return;e.preventDefault();pick(tabs[(j+tabs.length)%tabs.length],true);});
    });
  });

  // Loan journey
  var stages=[
    ['Attract','Orange<b>LEAD</b>','From leads to leaps','Every enquiry is captured, whichever channel it comes from.',['Lead management','Portal, social and branch enquiries','DSA and partner leads']],
    ['Onboard','Orange<b>EMBARK</b> + Orange<b>CKYC</b>','Digital onboarding and centralised KYC','Customers are verified and onboarded digitally, in minutes.',['eKYC and CKYC','Aadhaar and PAN checks','100+ verification APIs']],
    ['Decide','Orange<b>LOS</b>','Configurable credit and business rules','Credit decisions follow your policy, every time.',['Bank statement analysis','Credit bureau checks','Underwriting and rule engines']],
    ['Disburse','Orange<b>LOS</b>','Sanction to payout','Approved loans move to disbursement without paper.',['Sanction','Documentation','Disbursement']],
    ['Manage','Orange<b>LMS</b>','Transforming the loan journey','Every loan is serviced in one place until closure.',['Loan management','Servicing','Customer requests']],
    ['Collect','Orange<b>LMS</b>','Collections that keep pace','Reminders and field teams work from the same live data.',['Reminders','Collections','Field collection']],
    ['Recover','Orange<b>LEGAL</b>','Recovery, reinvented','Overdue accounts move to tracked, compliant legal recovery.',['Legal recovery','Case tracking','Compliance']]
  ];
  var ol=document.querySelector('.steps'),bar=ol.querySelector('.bar'),cur=0,timer=null;
  stages.forEach(function(s,i){
    var li=document.createElement('li');li.className='step';
    li.innerHTML='<button role="tab" aria-selected="false" tabindex="-1"><span class="num">'+(i+1)+'</span><span class="name">'+s[0]+'</span></button>';
    li.firstChild.addEventListener('click',function(){stop();show(i)});
    li.firstChild.addEventListener('keydown',function(e){var j=e.key==='ArrowRight'?i+1:e.key==='ArrowLeft'?i-1:null;if(j===null)return;e.preventDefault();stop();show((j+7)%7);ol.querySelectorAll('button')[(j+7)%7].focus();});
    ol.appendChild(li);
  });
  var btns=ol.querySelectorAll('button');
  function show(i){cur=i;var s=stages[i];
    btns.forEach(function(b,k){b.setAttribute('aria-selected',k===i);b.tabIndex=k===i?0:-1;});
    bar.style.width=((i+1)/7*100)+'%';
    document.getElementById('sd-mod').innerHTML=s[1];document.getElementById('sd-line').textContent=s[0]+' · '+s[2];
    document.getElementById('sd-what').textContent=s[3];
    document.getElementById('sd-list').innerHTML=s[4].map(function(x){return '<li>'+x+'</li>'}).join('');
  }
  function stop(){if(timer){clearInterval(timer);timer=null;}}
  show(0);
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduce){var os=document.querySelector('.orbit svg');if(os&&os.pauseAnimations)os.pauseAnimations();}
  if(!reduce && 'IntersectionObserver' in window){
    new IntersectionObserver(function(es){es.forEach(function(e){
      if(e.isIntersecting && timer===null && cur<6){timer=setInterval(function(){if(cur>=6){stop();return;}show(cur+1);},3500);}
      if(!e.isIntersecting)stop();
    });},{threshold:.5}).observe(ol);
  }

  // Readiness check
  var recMap={approvals:'OrangeONE',lending:'OrangeCREDOS',kyc:'OrangeCKYC',collections:'OrangeLMS + OrangeLEGAL',reports:'OrangeBI',obligations:'OrangeONE'};
  var qs=document.querySelectorAll('.q');
  qs.forEach(function(q){q.querySelectorAll('button').forEach(function(b){b.addEventListener('click',function(){
    q.querySelectorAll('button').forEach(function(x){x.setAttribute('aria-pressed',x===b)});q.dataset.ans=b.dataset.v;score();
  });});});
  function score(){
    var answered=0,yes=0,gaps=[];
    qs.forEach(function(q){if(q.dataset.ans!==undefined){answered++;if(q.dataset.ans==='1')yes++;else if(gaps.indexOf(recMap[q.dataset.key])<0)gaps.push(recMap[q.dataset.key]);}});
    document.getElementById('r-meter').style.width=(yes/6*100)+'%';
    var t=document.getElementById('r-title'),p=document.getElementById('r-text'),r=document.getElementById('r-recs'),c=document.getElementById('r-cta');
    if(answered<6){t.textContent=answered+' of 6 answered';p.textContent='Keep going to see where OrangeSUITE would help first.';r.innerHTML='';c.hidden=true;return;}
    t.textContent=yes>=5?'Well connected: '+yes+' of 6':yes>=3?'Partly connected: '+yes+' of 6':'Early in the journey: '+yes+' of 6';
    p.textContent=gaps.length?'Your biggest opportunities are in these areas. Start here:':'You are ahead of most institutions. OrangeSUITE can bring it all into one 360° view.';
    r.innerHTML=gaps.map(function(g){return '<span class="pill o">'+g+'</span>'}).join('');
    c.hidden=false;
  }
})();
