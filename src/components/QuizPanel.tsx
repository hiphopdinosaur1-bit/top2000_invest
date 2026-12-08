import { useEffect, useRef, useState } from 'react'
import { auth } from '../lib/firebase'
import { Flame, Sparkles, X } from 'lucide-react'

type Profile={points:number;returnStreak:number;correctStreak:number;purchasedSlots:number}
type Challenge={id:string;intro?:string;question:string;options:string[];category?:string;difficulty?:string;explanation?:string;sourceTitle?:string;sourceUrl?:string}
type Props={uid:string;initialAward?:number;initialProfile?:Partial<Profile>|null;onClose:()=>void}
const empty:Profile={points:0,returnStreak:0,correctStreak:0,purchasedSlots:0}
export default function QuizPanel({uid,initialAward=0,initialProfile=null,onClose}:Props){
  const initialProfileRef=useRef<Partial<Profile>|null>(initialProfile)
  const [profile,setProfile]=useState<Profile>(empty),[question,setQuestion]=useState<Challenge|null>(null),[week,setWeek]=useState(''),[answered,setAnswered]=useState(false),[selected,setSelected]=useState(''),[result,setResult]=useState<{correct:boolean;correctAnswer:string;explanation:string;awarded:number}|null>(null),[loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState('')
  async function request(action:string,body:Record<string,unknown>={}){
    const user=auth?.currentUser;if(!user||user.uid!==uid)throw new Error('Je sessie is verlopen. Log opnieuw in.')
    const token=await user.getIdToken()
    const response=await fetch('/api/quiz',{method:action==='challenge'?'GET':'POST',headers:{Authorization:`Bearer ${token}`,'x-user-id':uid,'Content-Type':'application/json'},...(action==='challenge'?{}:{body:JSON.stringify({action,...body})})})
    const payload=await response.json().catch(()=>({})) as any
    if(!response.ok)throw new Error(String(payload.error||'De quizactie is mislukt.'))
    return payload
  }
  async function load(){setLoading(true);setError('');try{const data=await request('challenge');setProfile({...empty,...data.profile,...(initialProfileRef.current||{})});setQuestion(data.question);setWeek(data.week||'');setAnswered(Boolean(data.answered));if(data.result)setResult({correct:Boolean(data.result.correct),correctAnswer:String(data.result.correctAnswer||''),explanation:String(data.result.explanation||''),awarded:Number(data.result.pointsAwarded||0)})}catch(e){setError(e instanceof Error?e.message:'Quiz laden mislukt.')}finally{setLoading(false)}}
  useEffect(()=>{initialProfileRef.current=initialProfile;if(initialProfile)setProfile(current=>({...current,...initialProfile}))},[initialProfile])
  useEffect(()=>{void load()},[uid])
  useEffect(()=>{if(initialAward>0)setNotice(`Terugkomststreak: +${initialAward} Quizpunten.`)},[initialAward])
  async function answer(){if(!question||!selected||busy||answered)return;setBusy(true);setError('');try{const data=await request('answer',{questionId:question.id,answer:selected});setProfile({...empty,...data.profile});setResult({correct:Boolean(data.correct),correctAnswer:String(data.correctAnswer||''),explanation:String(data.explanation||''),awarded:Number(data.awarded||0)});setAnswered(true)}catch(e){setError(e instanceof Error?e.message:'Antwoord opslaan mislukt.')}finally{setBusy(false)}}
  async function redeem(){if(busy)return;setBusy(true);setError('');try{const data=await request('redeem');setProfile({...empty,...data.profile});setNotice('Een extra portfolio-plek vrijgespeeld.')}catch(e){setError(e instanceof Error?e.message:'Inwisselen mislukt.')}finally{setBusy(false)}}
  return <div className="quiz-overlay" role="dialog" aria-modal="true" aria-label="Top 2000 Quiz"><button className="quiz-backdrop" onClick={onClose} aria-label="Quiz sluiten"/><section className="quiz-panel"><header className="quiz-panel-head"><div><span className="eyebrow"><Sparkles size={13}/> TOP 2000 QUIZ · {week}</span><h2>Jouw wekelijkse uitdaging</h2></div><button className="icon-button" onClick={onClose} aria-label="Sluiten"><X size={19}/></button></header>
    <div className="quiz-stats"><div><strong>{profile.points}</strong><small>Quizpunten</small></div><div><strong><Flame size={15}/> {profile.returnStreak}</strong><small>Terugkomststreak</small></div><div><strong>{profile.correctStreak}</strong><small>Goede antwoorden</small></div><div><strong>{25+profile.purchasedSlots}</strong><small>Portfolio-plekken</small></div></div>
    {notice&&<div className="notice success">{notice}</div>}{error&&<div className="notice error">{error}</div>}
    {loading?<div className="chart-empty">Quiz laden…</div>:question?<article className="quiz-question"><div className="question-meta">{question.category||'Muziek'} · {question.difficulty||'Wekelijks'}</div>{question.intro&&<p className="quiz-story-intro">{question.intro}</p>}<h3>{question.question}</h3><div className="quiz-options">{question.options.map(option=><button key={option} disabled={answered||busy} className={selected===option?'selected':''} onClick={()=>setSelected(option)}>{option}</button>)}</div>{result&&<div className={`quiz-answer-result ${result.correct?'correct':'incorrect'}`}><strong>{result.correct?'Goed antwoord!':'Helaas, niet goed.'} {result.awarded?`+${result.awarded} Quizpunten`:''}</strong><p>Juiste antwoord: {result.correctAnswer}</p>{result.explanation&&<small>{result.explanation}</small>}{question.sourceUrl&&<a href={question.sourceUrl} target="_blank" rel="noreferrer">Bron: {question.sourceTitle||'Bekijk bron'}</a>}</div>}{!answered&&<button className="buy-button quiz-submit" disabled={!selected||busy} onClick={()=>void answer()}>{busy?'Controleren…':'Antwoord controleren'}</button>}{answered&&<div className="notice import-notice">Je hebt de weekvraag voor deze week afgerond.</div>}</article>:<div className="chart-empty">Er zijn nog geen goedgekeurde vragen beschikbaar. Kom later terug.</div>}
    <div className="quiz-redeem"><div><strong>Extra portfolio-plek</strong><small>100 Quizpunten · maximaal 10 extra plekken</small></div><button className="buy-button" disabled={busy||profile.points<100||profile.purchasedSlots>=10} onClick={()=>void redeem()}>{profile.purchasedSlots>=10?'Maximum bereikt': 'Inwisselen'}</button></div>
    <p className="chart-disclaimer">Je Quizpunten en vrijgespeelde plekken blijven behouden bij een nieuwe Top 2000-editie. Je gewone saldo en je quizvoortgang zijn gescheiden.</p>
  </section></div>
}
