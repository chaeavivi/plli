import { seatSections } from './seat-layout';
// Keep the existing stored key "silver" so previously registered fifth-color stars remain compatible.
export const colors = [
 {id:'blue',name:'블루',hex:'#2689e8',heart:'/hearts/blue.png'},
 {id:'purple',name:'퍼플',hex:'#8c59c8',heart:'/hearts/purple.png'},
 {id:'pink',name:'핑크',hex:'#e9408c',heart:'/hearts/pink.png'},
 {id:'red',name:'레드',hex:'#ef424a',heart:'/hearts/red.png'},
 {id:'silver',name:'블랙',hex:'#303438',heart:'/hearts/black.png'}
];
export type EventInfo = {id:string; name:string; date:string; time:string; soundcheck:string; boothOpen?:string; soundcheckEntry?:string; doors?:string; boothClose?:string};
export type Config = {title:string; subtitle:string; venue:string; notice:string; visibility:'group'|'all'; sections:string[]; events:EventInfo[]; concertPreset?:string};
export const defaultConfig:Config = {...{"title": "우리의 별 지도", "subtitle": "2026 PLAVE World Tour [KEEP IT MANIC] Encore", "venue": "고척스카이돔", "notice": "정확한 좌석 번호 대신 구역과 열만 남겨 주세요. 운영 시간은 당일 현장 상황에 따라 변경될 수 있어요.", "visibility": "group", "concertPreset": "encore-2027-v1", "events": [{"id": "first", "name": "첫 번째 공연", "date": "2027-01-22", "time": "19:00", "soundcheck": "15:40", "boothOpen": "12:00", "soundcheckEntry": "14:40", "doors": "16:00", "boothClose": "19:30"}, {"id": "encore-20270123", "name": "두 번째 공연", "date": "2027-01-23", "time": "18:00", "soundcheck": "14:40", "boothOpen": "11:00", "soundcheckEntry": "13:40", "doors": "15:00", "boothClose": "18:30"}, {"id": "encore-20270124", "name": "세 번째 공연", "date": "2027-01-24", "time": "17:00", "soundcheck": "13:40", "boothOpen": "10:00", "soundcheckEntry": "12:40", "doors": "14:00", "boothClose": "17:30"}]},sections:seatSections};
export type Star = {id:string;eventId:string;nickname:string;color:string;section:string;row:string;attendance:string;arrival:string;note:string;mine:boolean;group?:string;hidden?:number;updatedAt?:string};
export type Board = {config:Config;entries:Star[];signedIn:boolean;admin:boolean;invited:boolean;group?:string|null};
// Each invitation group has its own map address, so one person can join both groups and keep a separate nickname in each.
export const groups = [{key:'W',slug:'wonplli',name:'원플리'},{key:'K',slug:'kkamdol',name:'깜돌'}] as const;
export const groupBySlug=(slug:string|null|undefined)=>groups.find(g=>g.slug===slug)||null;
export const groupByKey=(key:string|null|undefined)=>groups.find(g=>g.key===key)||null;
