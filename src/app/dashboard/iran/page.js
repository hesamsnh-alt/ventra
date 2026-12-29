"use client";
import {useEffect,useRef,useState} from 'react';
import dynamic from 'next/dynamic';
import {Building2,Menu,X,LayoutDashboard,FolderKanban,Ruler,FileText,CalendarDays,Upload,CircleDollarSign} from 'lucide-react';
import '../Dashboard.css';
import './iran.css';
const Studio=dynamic(()=>import('../../plan-studio/IranStudio'),{ssr:false,loading:()=> <p>در حال باز کردن نقشه…</p>});
const tabs=[
 ['home','داشبورد',LayoutDashboard],['new','پروژه جدید',FolderKanban],['manage','مدیریت پروژه و گزارش‌ها',FolderKanban],
 ['studio','طراحی دوبعدی و سه‌بعدی',Ruler],['rates','بانک قیمت و استعلام',CircleDollarSign],
 ['boq','متره و برآورد',Ruler],['finance','اسناد مالی و هزینه ساخت',FileText],['calendar','تقویم و مدارک',CalendarDays],['backup','پشتیبان پروژه‌ها',Upload]
];
export default function IranDashboard(){
 const frame=useRef(null);
 const [tab,setTab]=useState('home'),[open,menu]=useState(false),[info,update]=useState(null),[started,start]=useState(false);
 const send=body=>frame.current?.contentWindow?.postMessage({channel:'ventra-ir',...body},location.origin);
 useEffect(()=>{
  function receive(e){
   if(e.origin!==location.origin||e.source!==frame.current?.contentWindow||e.data?.channel!=='ventra-ir')return;
   update(e.data);
   if(e.data.created)setTab('home');
  }
  window.addEventListener('message',receive);
  send({action:'sync'});
  return ()=>window.removeEventListener('message',receive);
 },[]);
 function go(action,extra={}){
  menu(false);
  if(action==='studio')start(true);
  if(action!=='backup')setTab(action);
  if(action!=='studio')send({action,...extra});
 }
 function transfer(raw,name){
  if(!info?.id)return alert('از داشبورد پروژه‌ای را انتخاب کنید و سپس به طراحی برگردید.');
  if(!raw||raw.length>4000000)return alert('حجم نقشه برای انتقال مستقیم مناسب نیست.');
  go('boq',{raw,name,id:info.id});
 }
 const studio=tab==='studio';
 return <div dir="rtl" lang="fa" className="ir-dashboard">
 {started&&<div style={{display:studio?'block':'none'}}><Studio back={()=>go('home')} transfer={transfer}/></div>}
 <main className="vt-db-page" style={{display:studio?'none':'flex'}}>
 <button aria-label="بستن" className={'vt-db-overlay '+(open?'is-visible':'')} onClick={()=>menu(false)}/>
 <aside className={'vt-db-sidebar '+(open?'is-open':'')}>
 <div className="vt-db-sidebar__top"><div className="vt-db-brand"><span className="vt-db-brand__icon"><Building2/></span>Ventra | ایران</div><button className="vt-db-sidebar__close" onClick={()=>menu(false)}><X/></button></div>
 <nav className="vt-db-nav">{tabs.map(([id,title,Icon])=><button key={id} className={'vt-db-nav__item '+(tab===id?'is-active':'')} onClick={()=>go(id)}><Icon size={18}/>{title}</button>)}
 <a className="vt-db-nav__item" target="_blank" rel="noopener" href="/iran/guide.html">راهنمای ایران</a></nav>
 </aside>
 <div className="vt-db-main">
 <header className="vt-db-header"><button aria-label="منو" className="vt-db-menu-button" onClick={()=>menu(true)}><Menu/></button><strong>ونترا · ایران</strong><a href="/dashboard">🇦🇪 امارات</a></header>
 <div className="vt-db-body">
 {tab==='home'&&<section className="vt-db-hero"><div className="vt-db-hero__content"><span className="vt-db-hero__badge">ایران · ذخیره روی این دستگاه</span>
 <h1>پروژه‌های من</h1><p>{info?info.count+' پروژه · '+info.rates:'در حال باز کردن بانک ایران…'}</p>
 <div className="vt-db-hero__buttons"><button className="vt-db-primary-button" onClick={()=>go('new')}>+ پروژه جدید</button><button className="vt-db-secondary-button" onClick={()=>go('studio')}>طراحی ۲D و ۳D</button></div></div></section>}
 <div className="ir-tabs">{tabs.slice(0,8).map(([id,title])=><button key={id} aria-pressed={tab===id} onClick={()=>go(id)}>{title}</button>)}</div>
 <iframe ref={frame} onLoad={()=>send({action:tab})} title="فضای پروژه ایران" src="/iran/index.html?workspace=1"/>
 </div></div></main></div>
}
