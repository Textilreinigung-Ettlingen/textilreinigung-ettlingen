import Segment from './Segment'
export default function MediaSwitch({mode,onChange,label='Pflegefilm',className=''}){return <Segment className={'media-switch '+className} label="Darstellungsart" options={[{value:'3d',label:'3D-Ansicht'},{value:'care',label}]} value={mode} onChange={onChange}/> }
