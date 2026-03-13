"use client";

import { useState, use } from "react";

type Props = {
  params: Promise<{ question: string }>;
};

type Evidence = {
  text: string;
  sourceType: string;
  weight: number;
  objectivity: string;
};

type Argument = {
  text: string;
  evidence?: Evidence;
  editing?: boolean;
  open?: boolean;

  newEvidence: string;
  newSourceType: string;
  newWeight: number | null;
  newObjectivity: string;
};

type Option = {
  name: string;
  pros: Argument[];
  cons: Argument[];
  newPro: string;
  newCon: string;
};

export default function DecisionPage({ params }: Props) {
  const { question } = use(params);

  const [options, setOptions] = useState<Option[]>([]);
  const [newOption, setNewOption] = useState("");

  function addOption() {
    if (!newOption.trim()) return;

    setOptions([
      ...options,
      {
        name: newOption,
        pros: [],
        cons: [],
        newPro: "",
        newCon: "",
      },
    ]);

    setNewOption("");
  }

  function addPro(optionIndex: number) {
    const updated = [...options];
    const text = updated[optionIndex].newPro.trim();
    if (!text) return;

    updated[optionIndex].pros.push({
      text,
      editing: true,
      open: true,
      newEvidence: "",
      newSourceType: "",
      newWeight: null,
      newObjectivity: "",
    });

    updated[optionIndex].newPro = "";
    setOptions(updated);
  }

  function addCon(optionIndex: number) {
    const updated = [...options];
    const text = updated[optionIndex].newCon.trim();
    if (!text) return;

    updated[optionIndex].cons.push({
      text,
      editing: true,
      open: true,
      newEvidence: "",
      newSourceType: "",
      newWeight: null,
      newObjectivity: "",
    });

    updated[optionIndex].newCon = "";
    setOptions(updated);
  }

  function toggleOpen(optionIndex:number,index:number,type:"pro"|"con"){
    const updated=[...options]

    const arg =
      type==="pro"
        ?updated[optionIndex].pros[index]
        :updated[optionIndex].cons[index]

    arg.open=!arg.open
    setOptions(updated)
  }

  function deleteArgument(optionIndex:number,index:number,type:"pro"|"con"){
    const updated=[...options]

    if(type==="pro"){
      updated[optionIndex].pros.splice(index,1)
    }else{
      updated[optionIndex].cons.splice(index,1)
    }

    setOptions(updated)
  }

  function editArgument(optionIndex:number,index:number,type:"pro"|"con"){
    const updated=[...options]

    const arg =
      type==="pro"
        ?updated[optionIndex].pros[index]
        :updated[optionIndex].cons[index]

    arg.editing=true
    arg.open=true

    if(arg.evidence){
      arg.newEvidence=arg.evidence.text
      arg.newSourceType=arg.evidence.sourceType
      arg.newWeight=arg.evidence.weight
      arg.newObjectivity=arg.evidence.objectivity
    }

    setOptions(updated)
  }

  function saveArgument(optionIndex:number,index:number,type:"pro"|"con"){
    const updated=[...options]

    const arg =
      type==="pro"
        ?updated[optionIndex].pros[index]
        :updated[optionIndex].cons[index]

    arg.evidence={
      text:arg.newEvidence||"",
      sourceType:arg.newSourceType||"none",
      weight:arg.newWeight??0,
      objectivity:arg.newObjectivity||"subjective"
    }

    arg.editing=false
    setOptions(updated)
  }

  function getSourceFactor(type:string){
    if(type==="primary") return 1
    if(type==="secondary") return 0.8
    if(type==="anecdotal") return 0.5
    return 0.25
  }

  function getObjectivityFactor(type:string){
    if(type==="objective") return 1
    return 0.7
  }

  function getEvidencePresenceFactor(text:string){
    if(text && text.trim()!=="") return 1
    return 0.6
  }

  function calculateArgumentScore(arg:Argument){
    if(!arg.evidence) return 0

    const weight=arg.evidence.weight
    const sourceFactor=getSourceFactor(arg.evidence.sourceType)
    const objectivityFactor=getObjectivityFactor(arg.evidence.objectivity)
    const evidencePresence=getEvidencePresenceFactor(arg.evidence.text)

    return weight*sourceFactor*objectivityFactor*evidencePresence
  }

  function calculateScore(option:Option){

    let score=0

    option.pros.forEach(p=>{
      score+=calculateArgumentScore(p)
    })

    option.cons.forEach(c=>{
      score-=calculateArgumentScore(c)
    })

    return Math.round(score*10)/10
  }

  function renderContribution(option:Option){

    const contributions:any[]=[]

    option.pros.forEach(p=>{
      const val=calculateArgumentScore(p)
      if(val!==0) contributions.push({text:p.text,value:val})
    })

    option.cons.forEach(c=>{
      const val=calculateArgumentScore(c)
      if(val!==0) contributions.push({text:c.text,value:-val})
    })

    contributions.sort((a,b)=>Math.abs(b.value)-Math.abs(a.value))

    return contributions
  }

  function renderArgument(arg:Argument,optionIndex:number,index:number,type:"pro"|"con"){

    return(

      <div key={index} style={{marginTop:16}}>

        <div
          style={{cursor:"pointer"}}
          onClick={()=>toggleOpen(optionIndex,index,type)}
        >

          {arg.open?"▼":"▶"} <strong>{arg.text}</strong>

          <span
            style={{marginLeft:10,color:"#888"}}
            onClick={(e)=>{e.stopPropagation();editArgument(optionIndex,index,type)}}
          >
            [edit]
          </span>

          <span
            style={{marginLeft:6,color:"#888"}}
            onClick={(e)=>{e.stopPropagation();deleteArgument(optionIndex,index,type)}}
          >
            [delete]
          </span>

          {arg.editing &&(
            <span
              style={{marginLeft:6,color:"#888"}}
              onClick={(e)=>{e.stopPropagation();saveArgument(optionIndex,index,type)}}
            >
              [save]
            </span>
          )}

        </div>

        {arg.open && !arg.editing && arg.evidence &&(

          <div style={{color:"#cfcfcf",marginTop:6}}>
            <div>Evidence: {arg.evidence.text || "None"}</div>
            <div>Source Type: {arg.evidence.sourceType}</div>
            <div>Weight: {arg.evidence.weight}/10</div>
            <div>Objectivity: {arg.evidence.objectivity}</div>
          </div>

        )}

        {arg.open && arg.editing &&(

          <div style={{marginTop:8}}>

            <div>
              Evidence
              <input
                value={arg.newEvidence}
                onChange={(e)=>{
                  const updated=[...options]
                  const target=type==="pro"
                    ?updated[optionIndex].pros[index]
                    :updated[optionIndex].cons[index]

                  target.newEvidence=e.target.value
                  setOptions(updated)
                }}
                style={{
                  width:"100%",
                  background:"#1f1f1f",
                  color:"white",
                  border:"none",
                  padding:6
                }}
              />
            </div>

            <div style={{marginTop:8}}>
              Source Type
              <select
                value={arg.newSourceType}
                onChange={(e)=>{
                  const updated=[...options]
                  const target=type==="pro"
                    ?updated[optionIndex].pros[index]
                    :updated[optionIndex].cons[index]

                  target.newSourceType=e.target.value
                  setOptions(updated)
                }}
                style={{
                  width:"100%",
                  background:"#1f1f1f",
                  color:"white",
                  border:"none",
                  padding:6
                }}
              >
                <option value="">Select</option>
                <option value="none">None</option>
                <option value="primary">Primary</option>
                <option value="secondary">Secondary</option>
                <option value="anecdotal">Anecdotal</option>
              </select>
            </div>

            <div style={{marginTop:8}}>
              Weight
              <select
                value={arg.newWeight ?? ""}
                onChange={(e)=>{
                  const updated=[...options]
                  const target=type==="pro"
                    ?updated[optionIndex].pros[index]
                    :updated[optionIndex].cons[index]

                  target.newWeight=Number(e.target.value)
                  setOptions(updated)
                }}
                style={{
                  background:"#1f1f1f",
                  color:"white",
                  border:"none",
                  padding:6
                }}
              >
                <option value="">?</option>
                {[1,2,3,4,5,6,7,8,9,10].map(n=>(
                  <option key={n} value={n}>{n}</option>
                ))}
              </select> /10
            </div>

            <div style={{marginTop:8}}>
              Objectivity

              <div style={{marginTop:6}}>

                <button
                  style={{
                    background:arg.newObjectivity==="objective"?"#8f8f8f":"#1f1f1f",
                    color:arg.newObjectivity==="objective"?"black":"white",
                    border:"none",
                    marginRight:10,
                    padding:"6px 14px",
                    borderRadius:20
                  }}
                  onClick={()=>{
                    const updated=[...options]
                    const target=type==="pro"
                      ?updated[optionIndex].pros[index]
                      :updated[optionIndex].cons[index]

                    target.newObjectivity="objective"
                    setOptions(updated)
                  }}
                >
                  Objective
                </button>

                <button
                  style={{
                    background:arg.newObjectivity==="subjective"?"#8f8f8f":"#1f1f1f",
                    color:arg.newObjectivity==="subjective"?"black":"white",
                    border:"none",
                    padding:"6px 14px",
                    borderRadius:20
                  }}
                  onClick={()=>{
                    const updated=[...options]
                    const target=type==="pro"
                      ?updated[optionIndex].pros[index]
                      :updated[optionIndex].cons[index]

                    target.newObjectivity="subjective"
                    setOptions(updated)
                  }}
                >
                  Subjective
                </button>

              </div>

            </div>

          </div>

        )}

      </div>

    )

  }

  return(

    <main
      style={{
        padding:40,
        fontFamily:"Inter, system-ui, -apple-system, Arial, sans-serif",
        background:"#0f0f0f",
        color:"#ffffff",
        minHeight:"100vh",
        textShadow:"none",
        WebkitFontSmoothing:"antialiased",
        MozOsxFontSmoothing:"grayscale"
      }}
    >

      <h1>Indecision Buster</h1>

      <h2 style={{color:"#bdbdbd"}}>
        {question.replaceAll("-"," ")}
      </h2>

      <h3 style={{marginTop:30}}>Options</h3>

      <div style={{display:"flex",gap:10}}>

        <input
          placeholder="Option name"
          value={newOption}
          onChange={(e)=>setNewOption(e.target.value)}
          style={{
            background:"#1f1f1f",
            color:"white",
            border:"none",
            padding:"8px 10px"
          }}
        />

        <button
          onClick={addOption}
          style={{
            background:"#1f1f1f",
            border:"none",
            color:"white",
            padding:"8px 14px"
          }}
        >
          Save
        </button>

      </div>

      {options.map((option,optionIndex)=>(

        <div key={optionIndex} style={{
          marginTop:40,
          background:"#1f1f1f",
          padding:25
        }}>

          <h2 style={{fontSize:26}}>{option.name}</h2>

          <div style={{display:"flex",gap:20}}>

            <div style={{flex:1,background:"#2a2a2a",padding:15}}>
              <h4>Pros</h4>

              <div style={{display:"flex",gap:8}}>
                <input
                  placeholder="New pro"
                  value={option.newPro}
                  onChange={(e)=>{
                    const updated=[...options]
                    updated[optionIndex].newPro=e.target.value
                    setOptions(updated)
                  }}
                  style={{
                    flex:1,
                    background:"#1f1f1f",
                    color:"white",
                    border:"none",
                    padding:8
                  }}
                />

                <button
                  onClick={()=>addPro(optionIndex)}
                  style={{
                    background:"#1f1f1f",
                    border:"none",
                    color:"white",
                    padding:"6px 10px"
                  }}
                >
                  Save
                </button>

              </div>

              {option.pros.map((pro,i)=>renderArgument(pro,optionIndex,i,"pro"))}

            </div>

            <div style={{flex:1,background:"#2a2a2a",padding:15}}>
              <h4>Cons</h4>

              <div style={{display:"flex",gap:8}}>
                <input
                  placeholder="New con"
                  value={option.newCon}
                  onChange={(e)=>{
                    const updated=[...options]
                    updated[optionIndex].newCon=e.target.value
                    setOptions(updated)
                  }}
                  style={{
                    flex:1,
                    background:"#1f1f1f",
                    color:"white",
                    border:"none",
                    padding:8
                  }}
                />

                <button
                  onClick={()=>addCon(optionIndex)}
                  style={{
                    background:"#1f1f1f",
                    border:"none",
                    color:"white",
                    padding:"6px 10px"
                  }}
                >
                  Save
                </button>

              </div>

              {option.cons.map((con,i)=>renderArgument(con,optionIndex,i,"con"))}

            </div>

          </div>

        </div>

      ))}

      {options.length>0 &&(

        <div style={{marginTop:70}}>

          <h2>Decision Visualization</h2>

          <div style={{display:"flex",gap:60}}>

            <div style={{flex:1}}>

              {options.map((option,i)=>{

                const score=calculateScore(option)
                const contributions=renderContribution(option)

                return(

                  <div key={i} style={{marginTop:30}}>

                    <h3>{option.name} — Score: {score}</h3>

                    {contributions.map((c,index)=>(
                      <div key={index} style={{
                        color:c.value>0?"#5cb85c":"#d9534f"
                      }}>
                        {c.value>0?"+":""}{c.value.toFixed(1)} {c.text}
                      </div>
                    ))}

                  </div>

                )

              })}

            </div>

            <div style={{flex:1}}>

              {options.map((option,i)=>{

                const score=calculateScore(option)
                const width=Math.abs(score)*40

                return(

                  <div key={i} style={{
                    display:"flex",
                    alignItems:"center",
                    marginTop:25
                  }}>

                    <div style={{
                      width:300,
                      display:"flex",
                      justifyContent:"flex-end"
                    }}>
                      {score<0 &&(
                        <div style={{
                          height:28,
                          width:width,
                          background:"#d9534f"
                        }}/>
                      )}
                    </div>

                    <div style={{
                      width:3,
                      height:30,
                      background:"#888"
                    }}/>

                    <div style={{width:300}}>
                      {score>0 &&(
                        <div style={{
                          height:28,
                          width:width,
                          background:"#5cb85c"
                        }}/>
                      )}
                    </div>

                    <div style={{marginLeft:14,fontSize:16}}>
                      {option.name}
                    </div>

                  </div>

                )

              })}

            </div>

          </div>

        </div>

      )}

    </main>

  )
}