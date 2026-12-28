import { useState } from 'react'
import Stage from '../stage/Stage'
export default function MaterialLab(){
 const [focus,setFocus]=useState(0)
 return <div className="filmstudio-home-wrap editorial-home" data-mode="studio">
  <Stage key={focus} scene="home" state={{focus}} eager/>
  <div className="editorial-film-controls">
    <div className="filmstudio-home-tabs" role="group" aria-label="Textilpflege auswählen">{['Anzug','Fleckenpflege','Brautkleid'].map((name,i)=><button type="button" key={name} aria-pressed={focus===i} onClick={()=>setFocus(i)}>{name}</button>)}</div>
  </div>
 </div>
}
