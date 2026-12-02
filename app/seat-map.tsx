'use client';
import { useEffect, useRef, useState } from 'react';
import { Accessibility, Minus, Plus, RotateCcw, MapPin } from 'lucide-react';
import { seatZones, sectionGroups } from '@/lib/seat-layout';
import type { Star } from '@/lib/shared';

export default function SeatMap({sections,stars,selected,onSelect}:{sections:string[];stars:Star[];selected:string;onSelect:(id:string)=>void}) {
 const [zoom,setZoom]=useState(1);
 const scrollRef=useRef<HTMLDivElement>(null);
 useEffect(()=>{const el=scrollRef.current;if(!el)return;const zone=seatZones.find(z=>z.id===selected);const width=el.scrollWidth;el.scrollTo({left:zone?width*(zone.x-15)/585-el.clientWidth/2:(width-el.clientWidth)/2,top:zone?width*(zone.y-72)/585-el.clientHeight/2:0,behavior:'instant'});},[zoom,selected]);
 const counts=new Map<string,number>();
 for(const star of stars)if(star.attendance!=='absent')counts.set(star.section,(counts.get(star.section)||0)+1);
 const enabled=new Set(sections);
 const extra=sections.filter(s=>!seatZones.some(z=>z.id===s));
 const choose=(id:string)=>onSelect(selected===id?'':id);
 return <div className="venue-map">
  <div className="venue-map-controls"><label><MapPin size={16}/><span className="sr-only">지도에서 구역 찾기</span><select aria-label="지도에서 구역 찾기" value={selected} onChange={e=>onSelect(e.target.value)}><option value="">전체 구역 보기</option>{sectionGroups.map(g=><optgroup label={g.label} key={g.label}>{g.sections.filter(s=>enabled.has(s)).map(s=><option key={s} value={s}>{s} 구역{counts.get(s)?` · ${counts.get(s)}명`:''}</option>)}</optgroup>)}{extra.length>0&&<optgroup label="추가 구역">{extra.map(s=><option key={s}>{s}</option>)}</optgroup>}</select></label><div className="map-zoom"><button aria-label="좌석도 축소" disabled={zoom<=1} onClick={()=>setZoom(z=>Math.max(1,z-.25))}><Minus size={16}/></button><span>{Math.round(zoom*100)}%</span><button aria-label="좌석도 확대" disabled={zoom>=2} onClick={()=>setZoom(z=>Math.min(2,z+.25))}><Plus size={16}/></button><button aria-label="좌석도 배율 초기화" onClick={()=>setZoom(1)}><RotateCcw size={15}/></button></div></div>
  <div className="venue-map-scroll" ref={scrollRef} tabIndex={0} aria-label="고척스카이돔 좌석도. 작은 화면에서는 좌우로 움직여 볼 수 있어요."><div className="venue-map-canvas" style={{width:`${zoom*100}%`,minWidth:720*zoom}}><svg viewBox="15 72 585 585" className="venue-map-svg" role="group" aria-label="제공된 좌석표를 바탕으로 그린 공연장 구역 지도">
   <path className="venue-stage" d="M115 126L241 92H372L497 126L483 146L390 121L355 137H258L222 121L129 146Z"/><text className="venue-stage-label" x="306" y="116">STAGE</text>
   <path className="venue-floor-outline" d="M37 180L228 420Q239 433 306 446Q373 433 384 420L575 180"/>
   <text className="venue-level-label" x="59" y="157">FLOOR</text><text className="venue-level-label" x="552" y="157">FLOOR</text>
   <path className="venue-console" d="M269 324H343V389H269Z"/><text className="venue-console-label" x="306" y="359">CONSOLE</text>
   <path className="venue-aisle" d="M226 431L244 451L276 464L306 467L336 464L368 451L386 431"/>
   <path className="venue-aisle outer" d="M118 419L174 494L213 524H399L438 494L494 419"/>
   {seatZones.map(z=>{const count=counts.get(z.id)||0;const active=enabled.has(z.id);return <g key={z.id} role="button" tabIndex={active?0:-1} aria-disabled={!active} aria-pressed={selected===z.id} aria-label={`${z.id} 구역${z.kind==='vip'?' VIP석':''}, ${count}명${active?'':' (현재 미사용)'}`} className={`venue-zone ${z.kind} ${selected===z.id?'selected':''} ${count?'has-stars':''} ${active?'':'disabled'}`} onClick={()=>active&&choose(z.id)} onKeyDown={e=>{if(active&&(e.key==='Enter'||e.key===' ')){e.preventDefault();choose(z.id);}}}><title>{`${z.id} · ${count}명${z.kind==='vip'?' · VIP석':''}`}</title><polygon points={z.points}/><text x={z.x} y={z.y} className={z.id.startsWith('F')?'floor-label':''}>{z.id}</text>{count>0&&<circle className="zone-presence" cx={z.x+((z.id.startsWith('F')&&z.id!=='F8'&&z.id!=='F14')?18:0)} cy={z.y-9} r="3"/>}</g>})}
   <g className="accessible-markings" aria-label="T01·T07 옆 일반 휠체어석, T02·T06 옆 VIP 휠체어석"><path className="accessible-general" d="M156 395L191 440M456 395L421 440"/><path className="accessible-vip" d="M200 450L223 475M412 450L389 475"/>{[[156,395],[456,395],[200,450],[412,450]].map(([x,y],i)=><g key={i}><circle cx={x} cy={y} r="7" fill={i<2?'#e79332':'#d344b5'}/><Accessibility x={x-5} y={y-5} width={10} height={10} color="white"/></g>)}</g>
  </svg></div></div>
  <div className="venue-map-legend"><span><i className="legend-vip"/>VIP석</span><span><i className="legend-general"/>일반석</span><span><i className="legend-wheel-vip"/>휠체어석(VIP)</span><span><i className="legend-wheel-general"/>휠체어석(일반)</span><span><i className="legend-stars"/>친구가 있는 구역</span></div>
  {selected&&<div className="map-selection" role="status"><strong>{selected} 구역</strong><span>{counts.get(selected)||0}명의 별이 있어요</span><button onClick={()=>onSelect('')}>선택 해제</button></div>}
  {extra.length>0&&<div className="extra-zones">{extra.map(s=><button key={s} aria-pressed={selected===s} onClick={()=>choose(s)}>{s} · {counts.get(s)||0}명</button>)}</div>}
  <p className="venue-map-note">구역을 누르면 아래에서 친구들을 확인할 수 있어요. 작은 구역은 확대하거나 구역 목록에서 선택해 주세요.</p>
  <details className="seat-reference"><summary>원본 좌석 안내 보기</summary><img src="/seating-reference.png" alt="공연 측 좌석 안내 원본. 무대 앞 F1부터 F16, T구역과 100·200·300·400번대 좌석 및 휠체어석 위치." width={617} height={711}/></details>
 </div>;
}
