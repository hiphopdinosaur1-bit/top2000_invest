import { useEffect, useRef, useState } from 'react'
import { addDoc, collection, deleteDoc, doc, getDoc, getDocs, limit, onSnapshot, orderBy, query, serverTimestamp, setDoc, startAfter, where, type DocumentData, type QueryDocumentSnapshot } from 'firebase/firestore'
import type { Firestore } from 'firebase/firestore'
import { AlertCircle, Bold, Italic, Link2, List, Send, Trash2, X } from 'lucide-react'

type ChatMessage = { id:string; uid:string; displayName:string; text:string; isImportant?:boolean; createdAt?:{toMillis?:()=>number}|null }
type TypingStatus = { uid:string; displayName:string; expiresAt:number }

export default function CommunityChat({ db, uid, displayName, isAdmin }: { db:Firestore|null; uid:string; displayName:string; isAdmin:boolean }) {
  const [open,setOpen] = useState(false)
  const [messages,setMessages] = useState<ChatMessage[]>([])
  const [latest,setLatest] = useState<ChatMessage|null>(null)
  const [latestImportant,setLatestImportant] = useState<ChatMessage|null>(null)
  const [lastReadImportantId,setLastReadImportantId] = useState('')
  const [chatReady,setChatReady] = useState(false)
  const [photos,setPhotos] = useState<Record<string,string|null>>({})
  const [typing,setTyping] = useState<TypingStatus[]>([])
  const [draft,setDraft] = useState('')
  const [importantDraft,setImportantDraft] = useState(false)
  const [sending,setSending] = useState(false)
  const [loading,setLoading] = useState(false)
  const [loadingOlder,setLoadingOlder] = useState(false)
  const [hasMore,setHasMore] = useState(false)
  const [error,setError] = useState('')
  const [newMessageCount,setNewMessageCount] = useState(0)
  const bottomRef = useRef<HTMLDivElement>(null)
  const draftRef = useRef<HTMLTextAreaElement>(null)
  const lastTypingWrite = useRef(0)
  const olderCursor = useRef<QueryDocumentSnapshot<DocumentData>|null>(null)
  const initialPageLoaded = useRef(false)
  const loadedPhotoIds = useRef(new Set<string>())
  const logRef = useRef<HTMLDivElement>(null)
  const shouldAutoScroll = useRef(true)
  const previousLatestId = useRef('')

  useEffect(()=>{
    if(!db || open) return
    const latestQuery=query(collection(db,'communityChatMessages'),orderBy('createdAt','desc'),limit(1))
    return onSnapshot(latestQuery,snap=>{
      const item=snap.docs[0]
      setLatest(item?({id:item.id,...item.data()} as ChatMessage):null)
    },e=>setError(e.message))
  },[db,open])

  // De belangrijkste mededeling en de persoonlijke leesstatus worden apart gevolgd.
  useEffect(()=>{
    if(!db || !uid) return
    // Filter only on isImportant. Combining where(isImportant) with orderBy(createdAt)
    // requires a composite Firestore index that may not exist in existing deployments.
    // Sort the matching announcements locally so the indicator also works without it.
    const importantQuery=query(collection(db,'communityChatMessages'),where('isImportant','==',true))
    const unsubImportant=onSnapshot(importantQuery,snap=>{
      const importantMessages=snap.docs.map(item=>({id:item.id,...item.data()} as ChatMessage))
      importantMessages.sort((a,b)=>(b.createdAt?.toMillis?.()??0)-(a.createdAt?.toMillis?.()??0))
      setLatestImportant(importantMessages[0]??null)
    },e=>setError(e.message))
    const unsubRead=onSnapshot(doc(db,'communityChatReadStatus',uid),snap=>{
      setLastReadImportantId(snap.exists()&&typeof snap.data().lastReadImportantId==='string'?snap.data().lastReadImportantId:'')
    },e=>setError(e.message))
    return ()=>{unsubImportant();unsubRead()}
  },[db,uid])

  // Een mededeling wordt pas als gelezen opgeslagen wanneer de chat open is
  // en de berichten in het chatvenster zijn geladen.
  useEffect(()=>{
    if(!db || !uid || !open || loading || !chatReady || !latestImportant?.id || latestImportant.id===lastReadImportantId || !messages.some(message=>message.id===latestImportant.id)) return
    void setDoc(doc(db,'communityChatReadStatus',uid),{lastReadImportantId:latestImportant.id,updatedAt:serverTimestamp()},{merge:true})
      .catch(e=>setError(e instanceof Error?e.message:'Leesstatus kon niet worden opgeslagen.'))
  },[db,uid,open,loading,chatReady,messages,latestImportant?.id,lastReadImportantId])

  useEffect(()=>{
    if(!db || !open) return
    setLoading(true)
    setChatReady(false)
    setMessages([])
    setHasMore(false)
    olderCursor.current=null
    initialPageLoaded.current=false
    const messagesQuery=query(collection(db,'communityChatMessages'),orderBy('createdAt','desc'),limit(50))
    const unsubMessages=onSnapshot(messagesQuery,snap=>{
      const next=snap.docs.map(d=>({id:d.id,...d.data()} as ChatMessage)).reverse()
      if(!initialPageLoaded.current){
        initialPageLoaded.current=true
        olderCursor.current=snap.docs[snap.docs.length-1]||null
        setHasMore(snap.size===50)
      }
      setMessages(previous=>{
        const nextIds=new Set(next.map(m=>m.id))
        const older=previous.filter(m=>!nextIds.has(m.id))
        return [...older,...next]
      })
      const newest=next[next.length-1]||null
      setLatest(newest)
      setLoading(false)
      setChatReady(true)
    },e=>{setError(e.message);setLoading(false)})
    const typingQuery=query(collection(db,'communityChatTyping'),where('expiresAt','>',Date.now()))
    const unsubTyping=onSnapshot(typingQuery,snap=>{
      const now=Date.now()
      setTyping(snap.docs.map(d=>({uid:d.id,...d.data()} as TypingStatus)).filter(x=>x.uid!==uid&&x.expiresAt>now))
    },()=>setTyping([]))
    return ()=>{
      unsubMessages();unsubTyping()
      void deleteDoc(doc(db,'communityChatTyping',uid)).catch(()=>undefined)
    }
  },[db,open,uid])

  const senderIds=[...new Set(messages.map(m=>m.uid).filter(Boolean))].sort().join('|')
  useEffect(()=>{
    if(!db || !open) return
    const ids=senderIds?senderIds.split('|'):[]
    for(const senderId of ids){
      if(loadedPhotoIds.current.has(senderId)) continue
      loadedPhotoIds.current.add(senderId)
      void getDoc(doc(db,'publicProfiles',senderId)).then(snap=>{
        const photo=snap.exists()&&typeof snap.data().photoData==='string'?snap.data().photoData as string:null
        setPhotos(previous=>({...previous,[senderId]:photo}))
      }).catch(()=>setPhotos(previous=>({...previous,[senderId]:null})))
    }
  },[db,open,senderIds])
  useEffect(()=>{
    if(!open || !latest?.id)return
    if(!previousLatestId.current){
      previousLatestId.current=latest.id
      if(shouldAutoScroll.current)bottomRef.current?.scrollIntoView({behavior:'auto',block:'end'})
      return
    }
    if(previousLatestId.current===latest.id)return
    previousLatestId.current=latest.id
    if(shouldAutoScroll.current){
      bottomRef.current?.scrollIntoView({behavior:'smooth',block:'end'})
      setNewMessageCount(0)
    }else{
      setNewMessageCount(count=>count+1)
    }
  },[latest?.id,open])

  useEffect(()=>{
    if(open && chatReady && shouldAutoScroll.current){
      bottomRef.current?.scrollIntoView({behavior:'auto',block:'end'})
      if(latest?.id)previousLatestId.current=latest.id
    }
  },[chatReady,open])

  function handleChatScroll(){
    const el=logRef.current
    if(!el)return
    const atBottom=el.scrollHeight-el.scrollTop-el.clientHeight<72
    shouldAutoScroll.current=atBottom
    if(atBottom)setNewMessageCount(0)
  }

  function jumpToLatest(){
    shouldAutoScroll.current=true
    setNewMessageCount(0)
    bottomRef.current?.scrollIntoView({behavior:'smooth',block:'end'})
  }


  async function loadOlderMessages(){
    if(!db||!olderCursor.current||loadingOlder||!hasMore)return
    setLoadingOlder(true);setError('')
    try{
      const olderQuery=query(collection(db,'communityChatMessages'),orderBy('createdAt','desc'),startAfter(olderCursor.current),limit(50))
      const snap=await getDocs(olderQuery)
      const older=snap.docs.map(d=>({id:d.id,...d.data()} as ChatMessage)).reverse()
      if(snap.docs.length) olderCursor.current=snap.docs[snap.docs.length-1]
      setHasMore(snap.size===50)
      if(older.length)setMessages(previous=>[...older,...previous.filter(m=>!older.some(x=>x.id===m.id))])
    }catch(e){setError(e instanceof Error?e.message:'Oudere berichten konden niet worden geladen.')}
    finally{setLoadingOlder(false)}
  }

  function openChat(){
    setChatReady(false)
    shouldAutoScroll.current=true
    previousLatestId.current=''
    setNewMessageCount(0)
    setOpen(true)
    setError('')
  }
  async function sendMessage(){
    const text=draft.trim()
    if(!db||!text||sending)return
    setSending(true);setError('')
    try{
      await addDoc(collection(db,'communityChatMessages'),{uid,displayName:displayName.slice(0,24),text:text.slice(0,500),isImportant:isAdmin&&importantDraft,createdAt:serverTimestamp()})
      setDraft('');setImportantDraft(false)
      shouldAutoScroll.current=true
      setNewMessageCount(0)
      await deleteDoc(doc(db,'communityChatTyping',uid)).catch(()=>undefined)
    }catch(e){setError(e instanceof Error?e.message:'Bericht verzenden is mislukt.')}
    finally{setSending(false)}
  }

  function formatDraft(prefix:string,suffix=prefix){
    const el=draftRef.current
    if(!el)return
    const start=el.selectionStart,end=el.selectionEnd
    const selected=draft.slice(start,end)
    const replacement=selected?`${prefix}${selected}${suffix}`:`${prefix}${suffix}`
    const next=draft.slice(0,start)+replacement+draft.slice(end)
    updateDraft(next)
    requestAnimationFrame(()=>{
      el.focus()
      const cursorStart=start+prefix.length
      const cursorEnd=selected?cursorStart+selected.length:cursorStart
      el.setSelectionRange(cursorStart,cursorEnd)
    })
  }

  function renderFormattedText(value:string){
    const urlPattern=/(https?:\/\/[^\s]+)/g
    const parts=value.split(urlPattern)
    return parts.map((part,index)=>{
      if(/^https?:\/\//i.test(part)){
        const clean=part.replace(/[),.!?]+$/,'')
        const trailing=part.slice(clean.length)
        return <span key={index}><a href={clean} target="_blank" rel="noopener noreferrer">{clean}</a>{trailing}</span>
      }
      return part.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g).map((token,j)=>{
        if(token.startsWith('**')&&token.endsWith('**'))return <strong key={`${index}-${j}`}>{token.slice(2,-2)}</strong>
        if(token.startsWith('*')&&token.endsWith('*'))return <em key={`${index}-${j}`}>{token.slice(1,-1)}</em>
        return <span key={`${index}-${j}`}>{token}</span>
      })
    })
  }

  function updateDraft(value:string){
    setDraft(value)
    if(!db)return
    if(!value.trim()){void deleteDoc(doc(db,'communityChatTyping',uid)).catch(()=>undefined);return}
    const now=Date.now()
    if(now-lastTypingWrite.current>=3000){
      lastTypingWrite.current=now
      void setDoc(doc(db,'communityChatTyping',uid),{displayName:displayName.slice(0,24),expiresAt:now+7000}).catch(()=>undefined)
    }
  }

  const important=Boolean(latestImportant?.id && latestImportant.id!==lastReadImportantId)
  return <>
    <button className={`community-chat-launcher ${important?'has-important':''} ${open?'is-open':''}`} onClick={open?()=>setOpen(false):openChat} aria-label={open?'Top 2000 Café sluiten':'Open Top 2000 Café'} aria-expanded={open}>
      <img src="/top2000-logo.png" alt=""/><span className="community-chat-launcher-copy"><strong>TOP 2000 CAFÉ</strong><small>Live communitychat</small></span><i className="community-chat-status-dot"/>
    </button>
    {open&&<section className="community-chat-popup" role="dialog" aria-label="Top 2000 Café groepschat">
      <header className="community-chat-header"><div className="community-chat-header-brand"><img src="/top2000-logo.png" alt=""/><span><strong>Top 2000 Café</strong><small>Gezamenlijke communitychat</small></span></div><button className="icon-button" onClick={()=>setOpen(false)} aria-label="Chat sluiten"><X size={18}/></button></header>
      <div className="community-chat-log" ref={logRef} onScroll={handleChatScroll}>{hasMore&&<button className="community-chat-load-older" onClick={()=>void loadOlderMessages()} disabled={loadingOlder}>{loadingOlder?'Oudere berichten laden…':'Laad oudere berichten'}</button>}{loading?<p className="muted">Berichten laden…</p>:messages.length?messages.map(m=><article key={m.id} className={`community-chat-message ${m.uid===uid?'own':''} ${m.isImportant?'is-important':''}`}>
        {photos[m.uid]?<img className="community-chat-avatar" src={photos[m.uid] as string} alt={`Profielfoto van ${m.displayName}`}/>:<span className="community-chat-avatar community-chat-avatar-fallback">{m.displayName.slice(0,1).toUpperCase()}</span>}
        <div className="community-chat-message-content"><div className="community-chat-message-meta"><strong>{m.displayName}</strong><small>{m.createdAt?.toMillis?new Date(m.createdAt.toMillis()).toLocaleString('nl-NL',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}):'Zojuist'}</small>{isAdmin&&<button className="text-action danger-text-action" title="Verwijder bericht" onClick={()=>void deleteDoc(doc(db!,'communityChatMessages',m.id)).catch(e=>setError(e.message))}><Trash2 size={12}/></button>}</div>{m.isImportant&&<span className="community-chat-important-label"><AlertCircle size={11}/> BELANGRIJKE MEDEDELING</span>}<p>{renderFormattedText(m.text)}</p></div>
      </article>):<div className="chart-empty">Welkom in het Top 2000 Café. Plaats het eerste bericht!</div>}<div ref={bottomRef}/>{newMessageCount>0&&<button type="button" className="community-chat-new-messages" onClick={jumpToLatest}>{newMessageCount===1?'Nieuw bericht ↓':`${newMessageCount} nieuwe berichten ↓`}</button>}</div>
      <div className="community-chat-typing">{typing.map(x=>x.displayName).join(', ')}{typing.length===1?' typt…':typing.length>1?' typen…':''}</div>
      {isAdmin&&<label className="community-chat-important-toggle"><input type="checkbox" checked={importantDraft} onChange={e=>setImportantDraft(e.target.checked)}/><span className={importantDraft?'active':''}/><strong>Belangrijke mededeling</strong></label>}
      <div className="community-chat-format-toolbar" aria-label="Tekstopmaak">
        <button type="button" title="Vet" aria-label="Vet" onClick={()=>formatDraft('**')}><Bold size={15}/></button>
        <button type="button" title="Cursief" aria-label="Cursief" onClick={()=>formatDraft('*')}><Italic size={15}/></button>
        <button type="button" title="Link" aria-label="Link" onClick={()=>formatDraft('https://','') }><Link2 size={15}/></button>
        <button type="button" title="Opsomming" aria-label="Opsomming" onClick={()=>formatDraft('• ','')}><List size={15}/></button>
        <small>Opmaak: **vet**, *cursief*, links en nieuwe regels</small>
      </div>
      <form className="community-chat-compose" onSubmit={e=>{e.preventDefault();void sendMessage()}}><textarea ref={draftRef} value={draft} onChange={e=>updateDraft(e.target.value)} maxLength={500} rows={2} placeholder="Schrijf een bericht…" aria-label="Chatbericht"/><button className="buy-button" disabled={!draft.trim()||sending} aria-label="Bericht versturen">{sending?'…':<Send size={16}/>}</button></form>
      <footer className="community-chat-footer">Iedereen in het spel kan dit gesprek lezen.</footer>
      {error&&<div className="notice error import-notice">{error}</div>}
    </section>}
  </>
}
