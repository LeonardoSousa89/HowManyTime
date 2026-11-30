import type {Metadata,Viewport} from 'next';
import type {ReactNode} from 'react';
import {createMetadata} from '../infrastructure/seo';
import './globals.css';
export const metadata:Metadata=createMetadata('pt');
export const viewport:Viewport={themeColor:'#193c32',width:'device-width',initialScale:1};
export default function RootLayout({children}:{children:ReactNode}){return <html lang="pt-BR"><body>{children}</body></html>;}
