import { useEffect, useRef, useState } from 'react'
import { addDoc, collection, deleteDoc, doc, limit, onSnapshot, orderBy, query, serverTimestamp, setDoc } from 'firebase/firestore'
import type { Firestore } from 'firebase/firestore'
import { AlertCircle, MessageCircle, Send, Trash2 } from 'lucide-react'

type ChatMessage = { id:string; uid:string; displayName:string; text:string; isImportant?:boolean; createdAt?:{toMillis?:()=>number}|null }
type TypingStatus = { uid:string; displayName:string; expiresAt:number }

export default function PrivateTestChat({ db, uid, displayName, isAdmin }: { db:Firestore|null; uid:string; displayName:string; isAdmin:boolean }) {
  const [messages,setMessages] = useState<ChatMessage[]>([])
  const [profilePhotos,setProfilePhotos] = useState<Record<string,string|null>>({})
  const [typing,setTyping] = useState<TypingStatus[]>([])
  const [draft,setDraft] = useState('')
  const [importantDraft,setImportantDraft] = useState(false)
  const [loading,setLoading] = useState(true)
  const [sending,setSending] = useState(false)
  const [error,setError] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)
  const lastTypingWrite = useRef(0)
  const photoListeners = useRef(new Map<string,()=>void>())
  const messageRef = db ? collection(db,'privateTestChatMessages') : null

  useEffect(() => {
    if (!db) { setLoading(false); return }
    const messagesQuery = query(collection(db,'privateTestChatMessages'),orderBy('createdAt','desc'),limit(50))
    const unsubMessages = onSnapshot(messagesQuery,snap => {
      setMessages(snap.docs.map(d=>({id:d.id,...d.data()} as ChatMessage)).reverse())
      setLoading(false)
    },e=>{setError(e.message);setLoading(false)})
    const unsubTyping = onSnapshot(collection(db,'privateTestChatTyping'),snap => {
      const now=Date.now()
      setTyping(snap.docs.map(d=>({uid:d.id,...d.data()} as TypingStatus)).filter(x=>x.uid!==uid&&x.expiresAt>now))
    },()=>setTyping([]))
    return ()=>{unsubMessages();unsubTyping();void deleteDoc(doc(db,'privateTestChatTyping',uid)).catch(()=>undefined)}
  },[db,uid])

  const senderIds = [...new Set(messages.map(message=>message.uid).filter(Boolean))].sort().join('|')

  // Load each sender's existing public profile once; do not copy image data into every chat message.
  useEffect(()=>{
    if(!db) return
    const ids=new Set(senderIds?senderIds.split('|'):[])
    for(const [senderId,unsubscribe] of photoListeners.current) {
      if(!ids.has(senderId)) { unsubscribe(); photoListeners.current.delete(senderId) }
    }
    for(const senderId of ids) {
      if(photoListeners.current.has(senderId)) continue
      const unsubscribe=onSnapshot(doc(db,'publicProfiles',senderId),snap=>{
        const photoData=snap.exists()&&typeof snap.data().photoData==='string'?snap.data().photoData as string:null
        setProfilePhotos(previous=>({...previous,[senderId]:photoData}))
      },()=>setProfilePhotos(previous=>({...previous,[senderId]:null})))
      photoListeners.current.set(senderId,unsubscribe)
    }
  },[db,senderIds])

  useEffect(()=>()=>{
    photoListeners.current.forEach(unsubscribe=>unsubscribe())
    photoListeners.current.clear()
  },[db])

  useEffect(()=>{bottomRef.current?.scrollIntoView({behavior:'smooth',block:'end'})},[messages.length])

  async function sendMessage() {
    const text=draft.trim()
    if(!messageRef||!text||sending)return
    setSending(true);setError('')
    try {
      await addDoc(messageRef,{uid,displayName:displayName.slice(0,24),text:text.slice(0,500),isImportant:isAdmin&&importantDraft,createdAt:serverTimestamp()})
      setDraft('')
      setImportantDraft(false)
      await deleteDoc(doc(db!,'privateTestChatTyping',uid)).catch(()=>undefined)
    } catch(e) { setError(e instanceof Error?e.message:'Bericht verzenden is mislukt.') }
    finally { setSending(false) }
  }

  function updateDraft(value:string) {
    setDraft(value)
    if(!db)return
    if(!value.trim()) { void deleteDoc(doc(db,'privateTestChatTyping',uid)).catch(()=>undefined); return }
    const now=Date.now()
    if(now-lastTypingWrite.current>=3000) {
      lastTypingWrite.current=now
      void setDoc(doc(db,'privateTestChatTyping',uid),{displayName:displayName.slice(0,24),expiresAt:now+7000}).catch(()=>undefined)
    }
  }

  return <section className="panel private-test-chat">
    <div className="panel-heading"><div><div className="eyebrow"><MessageCircle size={14}/> AFGESCHERMDE TESTOMGEVING</div><h2>Top 2000 Café · testchat</h2><p className="muted">Alleen zichtbaar voor beheer en accounts die als testaccount zijn gemarkeerd. Deze berichten worden nooit automatisch openbaar.</p></div><span className="neutral-tag">PRIVÉTEST</span></div>
    <div className="private-chat-log">{loading?<p className="muted">Berichten laden…</p>:messages.length?messages.map(m=><article className={`private-chat-message ${m.uid===uid?'own':''} ${m.isImportant?'is-important':''}`} key={m.id}><div className="private-chat-author">{profilePhotos[m.uid]?<img className="private-chat-avatar" src={profilePhotos[m.uid] as string} alt={`Profielfoto van ${m.displayName}`}/>:<span className="private-chat-avatar private-chat-avatar-fallback">{m.displayName.slice(0,1).toUpperCase()}</span>}<div className="private-chat-author-details"><div className="private-chat-meta"><strong>{m.displayName}</strong><small>{m.createdAt?.toMillis?new Date(m.createdAt.toMillis()).toLocaleString('nl-NL'):'Zojuist'}</small>{isAdmin&&<button className="text-action danger-text-action" title="Verwijder bericht" onClick={()=>void deleteDoc(doc(db!,'privateTestChatMessages',m.id)).catch(e=>setError(e.message))}><Trash2 size={13}/></button>}</div>{m.isImportant&&<span className="private-chat-important-label"><AlertCircle size={12}/> BELANGRIJKE MEDEDELING</span>}<p>{m.text}</p></div></div></article>):<div className="chart-empty">Nog geen testberichten. Plaats het eerste bericht.</div>}<div ref={bottomRef}/></div>
    <div className="private-chat-typing">{typing.map(x=>x.displayName).join(', ')}{typing.length===1?' typt…':typing.length>1?' typen…':''}</div>
    {isAdmin&&<label className="private-chat-important-toggle"><input type="checkbox" checked={importantDraft} onChange={e=>setImportantDraft(e.target.checked)}/><span className={importantDraft?'is-active':''}/><strong>Belangrijke melding</strong><small>Markeer dit bericht voor de latere livechat-melding</small></label>}<form className="private-chat-compose" onSubmit={e=>{e.preventDefault();void sendMessage()}}><input value={draft} onChange={e=>updateDraft(e.target.value)} maxLength={500} placeholder="Typ een testbericht…" aria-label="Testbericht"/><button className="buy-button" disabled={!draft.trim()||sending} aria-label="Verstuur bericht">{sending?'…':<Send size={16}/>}</button></form>
    <small className="muted">Maximaal 500 tekens per bericht · laatste 50 berichten live geladen</small>
    {error&&<div className="notice error import-notice">{error}</div>}
  </section>
}
