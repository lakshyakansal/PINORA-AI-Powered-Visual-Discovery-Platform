import { useEffect, useMemo, useState } from 'react'
import { Search, Bell, Plus, Compass, Home, Bookmark, UserRound, SlidersHorizontal, Heart, MoreHorizontal, Sparkles, X, ImagePlus } from 'lucide-react'

const API = import.meta.env.VITE_API_URL || 'http://localhost:8080'
const demoPins = [
 {id:1,title:'Quiet architecture',category:'Architecture',imageUrl:'https://images.unsplash.com/photo-1511818966892-d7d671e672a2?w=900',username:'studioform',likes:248},
 {id:2,title:'Slow mornings',category:'Lifestyle',imageUrl:'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=900',username:'mila.design',likes:183},
 {id:3,title:'Mountain stillness',category:'Nature',imageUrl:'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=900',username:'northframes',likes:521},
 {id:4,title:'Warm minimal living',category:'Interior',imageUrl:'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=900',username:'roomnotes',likes:392},
 {id:5,title:'Color study no. 08',category:'Art',imageUrl:'https://images.unsplash.com/photo-1541701494587-cb58502866ab?w=900',username:'formandcolor',likes:94},
 {id:6,title:'Coastal escape',category:'Travel',imageUrl:'https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=900',username:'somewhere.slow',likes:310},
 {id:7,title:'Everyday objects',category:'Design',imageUrl:'https://images.unsplash.com/photo-1490312278390-ab64016e0aa9?w=900',username:'objectdaily',likes:128},
 {id:8,title:'Botanical details',category:'Nature',imageUrl:'https://images.unsplash.com/photo-149-environment?w=900',username:'greenhour',likes:76},
 {id:9,title:'A little perspective',category:'Photography',imageUrl:'https://images.unsplash.com/photo-1519608487953-e999c86e7455?w=900',username:'afterlight',likes:207},
]
type Pin = {id:number;title:string;category?:string;imageUrl:string;username?:string;likes?:number}
const categories=['For you','Architecture','Interior','Photography','Nature','Fashion','Art','Travel','Design','Food']
export default function App(){
 const [pins,setPins]=useState<Pin[]>(demoPins),[query,setQuery]=useState(''),[category,setCategory]=useState('For you')
 const [modal,setModal]=useState(false),[title,setTitle]=useState(''),[imageUrl,setImageUrl]=useState(''),[description,setDescription]=useState('')
 const [token,setToken]=useState(localStorage.getItem('pinora_token')||''),[email,setEmail]=useState(''),[password,setPassword]=useState('')
 const [notice,setNotice]=useState(''),[liked,setLiked]=useState<number[]>([]),[saved,setSaved]=useState<number[]>([])
 useEffect(()=>{fetch(`${API}/api/pins`).then(r=>r.ok?r.json():[]).then((data:Pin[])=>{if(data.length)setPins(data)}).catch(()=>{})},[])
 const visible=useMemo(()=>pins.filter(p=>(category==='For you'||(p.category||'').toLowerCase()===category.toLowerCase())&&(`${p.title} ${p.category||''} ${p.username||''}`).toLowerCase().includes(query.toLowerCase())),[pins,query,category])
 async function auth(mode:'login'|'register'){
  try{const res=await fetch(`${API}/api/auth/${mode}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(mode==='login'?{email,password}:{username:email.split('@')[0],email,password})});const d=await res.json();if(!res.ok)throw new Error(d.message||'Authentication failed');localStorage.setItem('pinora_token',d.token);setToken(d.token);setNotice('Welcome to Pinora!')}catch(e){setNotice(e instanceof Error?e.message:'Could not connect')}
 }
 async function createPin(){
  try{const res=await fetch(`${API}/api/pins`,{method:'POST',headers:{'Content-Type':'application/json','Authorization':`Bearer ${token}`},body:JSON.stringify({title,description,imageUrl,category:category==='For you'?'Photography':category,tags:[]})});if(!res.ok)throw new Error('Could not publish pin. Is the API running?');const pin=await res.json();setPins([pin,...pins]);setModal(false);setTitle('');setImageUrl('');setDescription('');setNotice('Your pin has been published')}catch(e){setNotice(e instanceof Error?e.message:'Upload failed')}
 }
 return <div className="app">
  <header className="topbar">
   <a className="brand" href="#"><span className="brand-mark">p</span><span>pinora</span></a>
   <nav className="main-nav"><button className="nav-active"><Home size={17}/> Home</button><button onClick={()=>setCategory('For you')}><Compass size={17}/> Explore</button></nav>
   <label className="search"><Search size={19}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search for ideas, inspiration, creators..."/><button aria-label="Search filters"><SlidersHorizontal size={17}/></button></label>
   <div className="actions"><button className="icon-btn" aria-label="Notifications"><Bell/></button><button className="create-btn" onClick={()=>setModal(true)}><Plus size={18}/> Create</button><div className="avatar">L</div></div>
  </header>
  <main>
   <section className="hero"><div><div className="eyebrow"><Sparkles size={14}/> YOUR DAILY DOSE OF INSPIRATION</div><h1>Find your next<br/><em>beautiful idea.</em></h1><p>A place to collect what moves you, discover what’s next, and share what you create.</p></div><div className="hero-art"><img src="https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=1000" alt="Sunlit creative studio"/><span>Curated for curious minds</span></div></section>
   <section className="category-row">{categories.map(c=><button key={c} className={category===c?'chip selected':'chip'} onClick={()=>setCategory(c)}>{c}</button>)}</section>
   <section className="feed-heading"><div><span className="eyebrow">THE DISCOVERY FEED</span><h2>{query?`Results for “${query}”`:category==='For you'?'Ideas worth saving':'Explore '+category}</h2></div><button className="sort-btn"><SlidersHorizontal size={15}/> Curated for you</button></section>
   <section className="masonry">{visible.map(pin=><article className="pin-card" key={pin.id}><div className="pin-image"><img src={pin.imageUrl} alt={pin.title} loading="lazy" onError={e=>{(e.currentTarget as HTMLImageElement).style.opacity='0.25'}}/><button className="save-btn" onClick={()=>setSaved(s=>s.includes(pin.id)?s.filter(x=>x!==pin.id):[...s,pin.id])}>{saved.includes(pin.id)?'Saved':'Save'}</button><button className="quick-like" onClick={()=>setLiked(s=>s.includes(pin.id)?s.filter(x=>x!==pin.id):[...s,pin.id])}><Heart size={17} fill={liked.includes(pin.id)?'currentColor':'none'}/></button></div><div className="pin-meta"><div><h3>{pin.title}</h3><p>{pin.username||'pinora creator'} · {pin.category||'Inspiration'}</p></div><button className="more-btn" aria-label="More"><MoreHorizontal size={19}/></button></div></article>)}</section>
   {visible.length===0&&<div className="empty"><Search size={28}/><h3>No inspiration found</h3><p>Try another search or explore a different category.</p></div>}
  </main>
  <footer><span className="brand small"><span className="brand-mark">p</span> pinora</span><span>Discover. Collect. Create.</span><span>Made for the curious © 2026</span></footer>
  {modal&&<div className="overlay" onClick={()=>setModal(false)}><div className="modal" onClick={e=>e.stopPropagation()}><div className="modal-head"><div><span className="eyebrow">SHARE YOUR INSPIRATION</span><h2>Create a pin</h2></div><button className="icon-btn" onClick={()=>setModal(false)}><X/></button></div><label>Image URL<input value={imageUrl} onChange={e=>setImageUrl(e.target.value)} placeholder="https://..." /></label><label>Pin title<input value={title} onChange={e=>setTitle(e.target.value)} placeholder="Give your pin a title"/></label><label>Description<textarea value={description} onChange={e=>setDescription(e.target.value)} placeholder="What makes this image special?"/></label><button className="publish-btn" disabled={!title||!imageUrl} onClick={createPin}><ImagePlus size={17}/> Publish pin</button><p className="modal-hint">Sign in first to publish. Image URL upload is enabled in this starter; S3 signed uploads are documented for production.</p></div></div>}
  {notice&&<button className="toast" onClick={()=>setNotice('')}>{notice} <X size={14}/></button>}
  {!token&&<div className="auth-strip"><span>Save your inspiration across devices.</span><input value={email} onChange={e=>setEmail(e.target.value)} placeholder="Email"/><input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Password (8+ chars)"/><button onClick={()=>auth('login')}>Log in</button><button className="signup" onClick={()=>auth('register')}>Join Pinora</button></div>}
 </div>
}
