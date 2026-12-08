import { createSign, randomInt } from 'node:crypto'

type JsonMap = Record<string, any>
const ROOT = 'https://firestore.googleapis.com/v1'
let serviceTokenCache:{token:string;expiresAt:number}|null=null
function b64(value: string | Buffer) { return Buffer.from(value).toString('base64').replace(/=/g,'').replace(/\+/g,'-').replace(/\//g,'_') }
function encodeValue(value: any): JsonMap {
  if (value === null || value === undefined) return { nullValue: null }
  if (typeof value === 'string') return { stringValue:value }
  if (typeof value === 'boolean') return { booleanValue:value }
  if (typeof value === 'number') return Number.isInteger(value) ? { integerValue:String(value) } : { doubleValue:value }
  if (Array.isArray(value)) return { arrayValue:{ values:value.map(encodeValue) } }
  if (typeof value === 'object') return { mapValue:{ fields:encodeFields(value) } }
  throw new Error('Ongeldig quizgegeven.')
}
function encodeFields(value: JsonMap): JsonMap { return Object.fromEntries(Object.entries(value).map(([k,v])=>[k,encodeValue(v)])) }
function decodeValue(value: JsonMap): any {
  if ('stringValue' in value) return value.stringValue
  if ('integerValue' in value) return Number(value.integerValue)
  if ('doubleValue' in value) return Number(value.doubleValue)
  if ('booleanValue' in value) return value.booleanValue
  if ('nullValue' in value) return null
  if ('arrayValue' in value) return (value.arrayValue.values || []).map(decodeValue)
  if ('mapValue' in value) return decodeFields(value.mapValue.fields || {})
  return null
}
function decodeFields(fields: JsonMap): JsonMap { return Object.fromEntries(Object.entries(fields).map(([k,v])=>[k,decodeValue(v as JsonMap)])) }
function documentUrl(project: string, path: string) { return `${ROOT}/projects/${encodeURIComponent(project)}/databases/(default)/documents/${path}` }
function documentName(project: string, path: string) { return `projects/${project}/databases/(default)/documents/${path}` }
async function accessToken(account: JsonMap): Promise<string> {
  if(serviceTokenCache&&serviceTokenCache.expiresAt>Date.now()+60_000)return serviceTokenCache.token
  const now=Math.floor(Date.now()/1000), head=b64(JSON.stringify({alg:'RS256',typ:'JWT'})), claims=b64(JSON.stringify({iss:account.client_email,scope:'https://www.googleapis.com/auth/datastore',aud:'https://oauth2.googleapis.com/token',iat:now,exp:now+3600}))
  const unsigned=`${head}.${claims}`, signer=createSign('RSA-SHA256'); signer.update(unsigned); signer.end()
  const assertion=`${unsigned}.${b64(signer.sign(String(account.private_key).replace(/\\n/g,'\n')) )}`
  const response=await fetch('https://oauth2.googleapis.com/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({grant_type:'urn:ietf:params:oauth:grant-type:jwt-bearer',assertion}),signal:AbortSignal.timeout(10000)})
  if(!response.ok) throw new Error('Firebase servertoegang kon niet worden gestart.')
  const result=await response.json() as JsonMap
  if(!result.access_token) throw new Error('Firebase gaf geen servertoegangstoken terug.')
  serviceTokenCache={token:String(result.access_token),expiresAt:Date.now()+Number(result.expires_in||3600)*1000}
  return serviceTokenCache.token
}
async function readDoc(project:string,token:string,path:string):Promise<{data:JsonMap;updateTime?:string}|null>{
  const response=await fetch(documentUrl(project, path),{headers:{Authorization:`Bearer ${token}`},signal:AbortSignal.timeout(8000)})
  if(response.status===404)return null
  if(!response.ok)throw new Error(`Firestore lezen gaf HTTP ${response.status}.`)
  const raw=await response.json() as JsonMap
  return {data:decodeFields(raw.fields||{}),updateTime:raw.updateTime}
}
async function listQuestions(project:string,token:string,approvedOnly=true):Promise<Array<{id:string;data:JsonMap}>>{
  const response=await fetch(`${documentUrl(project,'questionBank')}?pageSize=1000`,{headers:{Authorization:`Bearer ${token}`},signal:AbortSignal.timeout(10000)})
  if(!response.ok)throw new Error('De goedgekeurde vragen konden niet worden geladen.')
  const body=await response.json() as JsonMap
  return (body.documents||[]).map((doc:JsonMap)=>({id:String(doc.name||'').split('/').pop(),data:decodeFields(doc.fields||{})})).filter((q:{id:string;data:JsonMap})=>(!approvedOnly||q.data.status==='approved')&&Array.isArray(q.data.options)&&q.data.options.length>=2&&typeof q.data.correctAnswer==='string')
}
async function commit(project:string,token:string,writes:JsonMap[]):Promise<void>{
  const response=await fetch(`${ROOT}/projects/${encodeURIComponent(project)}/databases/(default)/documents:commit`,{method:'POST',headers:{Authorization:`Bearer ${token}`,'Content-Type':'application/json'},body:JSON.stringify({writes}),signal:AbortSignal.timeout(10000)})
  if(!response.ok){const detail=await response.text(); if(response.status===409||response.status===400) throw new Error('Deze actie is al verwerkt. Vernieuw de quiz en probeer opnieuw.'); throw new Error(`Quiz opslaan mislukte (HTTP ${response.status}): ${detail.slice(0,200)}`)}
}
function localDate(){return new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Amsterdam',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())}
function isoWeek(dateText:string){const d=new Date(`${dateText}T12:00:00Z`); const day=(d.getUTCDay()+6)%7; d.setUTCDate(d.getUTCDate()-day+3); const first=new Date(Date.UTC(d.getUTCFullYear(),0,4)); const firstDay=(first.getUTCDay()+6)%7; first.setUTCDate(first.getUTCDate()-firstDay+3); const week=1+Math.round((d.getTime()-first.getTime())/(7*86400000)); return `${d.getUTCFullYear()}-W${String(week).padStart(2,'0')}`}

function shuffled<T>(items:T[]):T[]{
  const result=[...items]
  for(let i=result.length-1;i>0;i--){const j=randomInt(i+1);[result[i],result[j]]=[result[j],result[i]]}
  return result
}
async function getWeeklyQuestion(project:string,token:string,week:string,uid:string,profile:JsonMap):Promise<{id:string;data:JsonMap}|null>{
  const assignmentPath=`quizAssignments/${uid}_${week}`
  let assignment=await readDoc(project,token,assignmentPath)
  if(assignment?.data?.questionId&&assignment.data.questionData&&typeof assignment.data.questionData==='object')return {id:String(assignment.data.questionId),data:assignment.data.questionData as JsonMap}
  const approved=await listQuestions(project,token,true)
  const eligible=approved.filter(q=>['Permanent','Altijd','Algemeen','Editiehistorie',''].includes(String(q.data.editionScope||'Permanent')))
  if(!eligible.length)return null
  const recent=new Set(Array.isArray(profile.recentQuestionIds)?profile.recentQuestionIds.map(String):[])
  const unseen=eligible.filter(q=>!recent.has(q.id))
  const pool=shuffled(unseen.length?unseen:eligible)
  // Claim a question for this player and week. The create-only claim makes weekly
  // assignments unique across players while enough approved questions remain.
  for(const candidate of pool){
    const claimPath=`quizQuestionClaims/${week}_${candidate.id}`
    const questionData={...candidate.data,options:shuffled(Array.isArray(candidate.data.options)?candidate.data.options:[])}
    try{
      await commit(project,token,[
        {update:{name:documentName(project,assignmentPath),fields:encodeFields({uid,week,questionId:candidate.id,questionData,createdAt:Date.now()})},currentDocument:{exists:false}},
        {update:{name:documentName(project,claimPath),fields:encodeFields({uid,week,questionId:candidate.id,claimedAt:Date.now()})},currentDocument:{exists:false}},
      ])
      return {id:candidate.id,data:questionData}
    }catch{
      assignment=await readDoc(project,token,assignmentPath)
      if(assignment?.data?.questionId&&assignment.data.questionData&&typeof assignment.data.questionData==='object')return {id:String(assignment.data.questionId),data:assignment.data.questionData as JsonMap}
      // A claim already exists for another player; try the next random candidate.
    }
  }
  // If the pool is smaller than the player count, retain a usable quiz rather than
  // blocking everyone. Recent questions are still avoided per player where possible.
  const fallback=pool[0]||eligible[randomInt(eligible.length)]
  const questionData={...fallback.data,options:shuffled(Array.isArray(fallback.data.options)?fallback.data.options:[])}
  try{await commit(project,token,[{update:{name:documentName(project,assignmentPath),fields:encodeFields({uid,week,questionId:fallback.id,questionData,createdAt:Date.now(),reusedBecausePoolWasExhausted:true})},currentDocument:{exists:false}}])}catch{assignment=await readDoc(project,token,assignmentPath)}
  assignment=assignment||await readDoc(project,token,assignmentPath)
  return assignment?.data?.questionId&&assignment.data.questionData?{id:String(assignment.data.questionId),data:assignment.data.questionData as JsonMap}:null
}
function profileDefaults(data:JsonMap={}){return {points:Number(data.points||0),returnStreak:Number(data.returnStreak||0),correctStreak:Number(data.correctStreak||0),lastActiveDate:String(data.lastActiveDate||''),lastAnswerWeek:String(data.lastAnswerWeek||''),purchasedSlots:Number(data.purchasedSlots||0),weeklyCorrect:Number(data.weeklyCorrect||0),weeklyKey:String(data.weeklyKey||''),recentQuestionIds:Array.isArray(data.recentQuestionIds)?data.recentQuestionIds.map(String):[]}}
async function authenticate(req:any):Promise<{uid:string;project:string;serviceToken:string}>{
  const auth=String(req.headers?.authorization||''),match=auth.match(/^Bearer\s+(.+)$/i),uid=String(req.headers?.['x-user-id']||'').trim()
  const project=String(process.env.VITE_FIREBASE_PROJECT_ID||'').trim(),apiKey=String(process.env.VITE_FIREBASE_API_KEY||'').trim(),raw=String(process.env.FIREBASE_SERVICE_ACCOUNT_JSON||'')
  if(!match||!uid||!project||!apiKey||!raw)throw new Error('Quizserver is nog niet volledig ingesteld. Controleer Firebase-omgevingsvariabelen.')
  let account:JsonMap;try{account=JSON.parse(raw)}catch{throw new Error('Firebase serverconfiguratie is ongeldig.')}
  const [lookup,serviceToken]=await Promise.all([
    fetch(`https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({idToken:match[1]}),signal:AbortSignal.timeout(8000)}),
    accessToken(account),
  ])
  if(!lookup.ok)throw new Error('Je inlogsessie is verlopen. Log opnieuw in.')
  const identity=await lookup.json() as JsonMap
  if(identity.users?.[0]?.localId!==uid)throw new Error('Gebruikerscontrole mislukt.')
  return {uid,project,serviceToken}
}
export default async function handler(req:any,res:any){
  res.setHeader('Cache-Control','no-store')
  try{
    const {uid,project,serviceToken}=await authenticate(req)
    const today=localDate(),week=isoWeek(today),profilePath=`quizProfiles/${uid}`
    const [player,current,gameSettings]=await Promise.all([readDoc(project,serviceToken,`players/${uid}`),readDoc(project,serviceToken,profilePath),readDoc(project,serviceToken,'settings/game')])
    if(gameSettings?.data?.quizEnabled!==true)throw new Error('De Top 2000 Quiz is momenteel uitgeschakeld.')
    if(player?.data?.isBlocked===true)throw new Error('Dit account is geblokkeerd voor het spel.')
    const profile=profileDefaults(current?.data)
    const action=String(req.method==='GET'?req.query?.action||'challenge':req.body?.action||'')
    if(req.method==='GET'&&action==='challenge'){
      const [chosen,attempt]=await Promise.all([getWeeklyQuestion(project,serviceToken,week,uid,profile),readDoc(project,serviceToken,`quizAttempts/${uid}_${week}`)])
      if(!chosen)return res.status(200).json({profile,week,question:null,message:'Er zijn nog geen goedgekeurde algemene quizvragen beschikbaar.'})
      const {correctAnswer,...safe}=chosen.data
      return res.status(200).json({profile,week,question:{id:chosen.id,...safe},answered:Boolean(attempt),result:attempt?.data||null})
    }
    if(req.method!=='POST')return res.status(405).json({error:'Method not allowed'})
    if(action==='checkin'){
      if(profile.lastActiveDate===today)return res.status(200).json({profile,awarded:0})
      const yesterday=new Date(`${today}T12:00:00Z`);yesterday.setUTCDate(yesterday.getUTCDate()-1);const yesterdayKey=yesterday.toISOString().slice(0,10)
      const streak=profile.lastActiveDate===yesterdayKey?profile.returnStreak+1:1
      const awarded=Math.min(5+streak,15),next={...profile,points:profile.points+awarded,returnStreak:streak,lastActiveDate:today}
      const checkinPath=`quizCheckins/${uid}_${today}`
      const writes=[{update:{name:documentName(project,profilePath),fields:encodeFields(next)},currentDocument:current?.updateTime?{updateTime:current.updateTime}:{exists:false}},{update:{name:documentName(project,checkinPath),fields:encodeFields({uid,date:today,streak,awarded,createdAt:Date.now()})},currentDocument:{exists:false}}]
      await commit(project,serviceToken,writes)
      return res.status(200).json({profile:next,awarded})
    }
    if(action==='answer'){
      const questionId=String(req.body?.questionId||''),answer=String(req.body?.answer||'')
      if(!questionId||answer.length>300)return res.status(400).json({error:'Ongeldig antwoord.'})
      const attemptPath=`quizAttempts/${uid}_${week}`
      const [chosen,priorAttempt]=await Promise.all([getWeeklyQuestion(project,serviceToken,week,uid,profile),readDoc(project,serviceToken,attemptPath)])
      if(!chosen||chosen.id!==questionId)return res.status(400).json({error:'Deze weekvraag is niet meer geldig.'})
      if(priorAttempt)return res.status(409).json({error:'Je hebt deze weekvraag al beantwoord.'})
      const correct=answer===String(chosen.data.correctAnswer),streak=correct?profile.correctStreak+1:0
      const base=correct?10+Math.min(streak*2,20)+10:0
      const next={...profile,points:profile.points+base,correctStreak:streak,lastAnswerWeek:week,weeklyCorrect:correct?1:0,weeklyKey:week,recentQuestionIds:[...profile.recentQuestionIds.filter((id:string)=>id!==questionId),questionId].slice(-60)}
      const attempt={uid,week,questionId,answer,correct,correctAnswer:String(chosen.data.correctAnswer),explanation:String(chosen.data.explanation||''),pointsAwarded:base,answeredAt:Date.now()}
      const writes=[{update:{name:documentName(project,profilePath),fields:encodeFields(next)},currentDocument:current?.updateTime?{updateTime:current.updateTime}:{exists:false}},{update:{name:documentName(project,attemptPath),fields:encodeFields(attempt)},currentDocument:{exists:false}}]
      await commit(project,serviceToken,writes)
      return res.status(200).json({profile:next,correct,correctAnswer:attempt.correctAnswer,explanation:attempt.explanation,awarded:base})
    }
    if(action==='redeem'){
      const cost=100
      if(profile.points<cost)return res.status(400).json({error:`Je hebt ${cost} Quizpunten nodig.`})
      if(profile.purchasedSlots>=10)return res.status(400).json({error:'Je hebt het maximum van 10 extra portfolio-plekken bereikt.'})
      const next={...profile,points:profile.points-cost,purchasedSlots:profile.purchasedSlots+1}
      await commit(project,serviceToken,[{update:{name:documentName(project,profilePath),fields:encodeFields(next)},currentDocument:current?.updateTime?{updateTime:current.updateTime}:{exists:false}}])
      return res.status(200).json({profile:next,awarded:0})
    }
    return res.status(400).json({error:'Onbekende quizactie.'})
  }catch(error){const message=error instanceof Error?error.message:'Onbekende fout';return res.status(500).json({error:message})}
}
