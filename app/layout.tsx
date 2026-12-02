import type {Metadata} from 'next';
import './globals.css';
import './ice-theme.css';
import './seat-map.css';
import './auth.css';
export const metadata:Metadata={title:'OUR STAR MAP · 우리의 별 지도',description:'공연을 기다리는 마음들이 모여 하나의 별 지도가 돼요. 초대 링크로 함께해 주세요.',robots:{index:false,follow:false},referrer:'no-referrer',icons:{icon:'/favicon.svg'}};
export default function RootLayout({children}:Readonly<{children:React.ReactNode}>){return <html lang="ko"><body>{children}</body></html>}
