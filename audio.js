export function soundscape(ac){
  const buffer=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate)
  const data=buffer.getChannelData(0)
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
  const air=ac.createBufferSource()
  air.buffer=buffer
  air.loop=true
  const filter=ac.createBiquadFilter()
  const breeze=ac.createGain()
  air.connect(filter).connect(breeze).connect(ac.destination)
  breeze.gain.value=.04
  air.start()
  function note(hz,end,duration,level,delay=0,pan=0){
    const at=ac.currentTime+delay
    const v=ac.createGain()
    const p=ac.createStereoPanner()
    p.pan.value=pan
    const o=ac.createOscillator()
    o.frequency.setValueAtTime(hz,at)
    o.frequency.exponentialRampToValueAtTime(end,at+duration)
    v.gain.setValueAtTime(.0001,at)
    v.gain.linearRampToValueAtTime(level,at+.009)
    v.gain.exponentialRampToValueAtTime(.0001,at+duration)
    o.connect(v).connect(p).connect(ac.destination)
    o.start(at)
    o.stop(at+duration)
  }
  function knock(pan){
    for(const d of [0,.12,.36,.47]) note(186,48,.18,.13,d,pan)
  }
  function cue(k){
    if(k==='fire'){
      const burst=ac.createBufferSource()
      burst.buffer=buffer
      const gain=ac.createGain()
      gain.gain.value=.24
      gain.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+.38)
      burst.connect(gain).connect(ac.destination)
      burst.start()
      burst.stop(ac.currentTime+.4)
      note(430,26,.55,.24)
      note(105,40,.65,.055,.29,-.7)
      note(85,50,.5,.03,.58,.6)
    }
    else if(k==='cycle'){note(920,210,.09,.07);note(560,190,.08,.07,.1)}
    else if(k==='load')note(1420,660,.09,.04)
    else if(k==='click')note(620,95,.045,.06)
    else if(k==='visit') knock(-.65)
    else if(k==='raid') knock(.35)
    else note(440,330,.09,.04)
  }
  let next=0
  let step=0
  function frame(stage,moving){
    const now=ac.currentTime
    if(moving && now>=step){
      step=now+.23
      note(115,47,.13,.055)
    }
    if(now<next)return
    const danger=['raid','aim'].includes(stage)
    next=now+(danger ? .83 : 2.1)
    filter.frequency.setTargetAtTime(530+300*Math.sin(now),now,.45)
    if(danger){
      note(82,40,.24,.16)
      note(68,41,.22,.10,.21)
    }else if(['listen','dusk','watch'].includes(stage)){
      for(let i=0;i<6;i++)note(3540,3890,.08,.009,i*.105,-.6)
    }else{
      note(1740,2450,.23,.018,0,.5)
      note(2100,1460,.19,.018,.19,.5)
    }
  }
  return {cue,frame,knock,silence:on=>breeze.gain.setTargetAtTime(on?0:.04,ac.currentTime,.08)}
}
