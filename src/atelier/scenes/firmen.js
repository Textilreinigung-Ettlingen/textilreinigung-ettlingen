import { displayScene } from '../editorial-v4.js'
export default displayScene({names:['business','hanging','folded','bag'],select:s=>s.industry==null?0:Number(s.industry)||0,wide:true})
